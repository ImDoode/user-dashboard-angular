import { DestroyRef, computed, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, ParamMap, Router } from '@angular/router';
import {
  EMPTY,
  Observable,
  auditTime,
  catchError,
  combineLatest,
  distinctUntilChanged,
  filter,
  fromEvent,
  map,
  of,
  switchMap,
  tap
} from 'rxjs';

import { UserListItem } from '../../../../core/models/user.models';
import { UsersService } from '../../../../core/services/users.service';
import { UsersFilters } from '../../components/users-filters/users-filters.model';
import {
  FILTER_ERROR_MESSAGES,
  USERS_FILTER_CONFIG,
  USERS_FILTER_FIELDS,
  USERS_PAGE_CONSTANTS
} from '../../constants/users.constants';
import {
  areFiltersEqual,
  buildActiveFilters,
  intersectUsersByIds,
  normalizeFilterValue,
  normalizeQueryParam
} from '../../utils/filter.utils';

interface UsersPageState {
  users: UserListItem[];
  total: number;
  nextSkip: number;
  shouldTryLoadMore: boolean;
}

@Injectable()
export class UsersPageFacade {
  private readonly usersService = inject(UsersService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private nextSkip = 0;

  readonly itemSize = USERS_PAGE_CONSTANTS.ITEM_SIZE_PX;
  readonly users = signal<UserListItem[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly loadingMore = signal(false);
  readonly loadMoreErrorMessage = signal<string | null>(null);
  readonly total = signal(0);
  readonly openedUserId = signal<number | null>(null);
  readonly activeFilters = signal<UsersFilters | null>(null);
  readonly isDetailsOpen = computed(() => this.openedUserId() !== null);
  readonly hasActiveFilters = computed(() => this.activeFilters() !== null);

  constructor() {
    this.setupScrollListener();
    this.setupOpenedUserListener();
    this.setupFiltersFromUrl();
  }

  closeDetails(): void {
    this.router.navigate(['/dashboard/users'], { queryParamsHandling: 'preserve' });
  }

  applyFilters(filters: UsersFilters | null): void {
    this.updateFiltersInUrl(filters);
  }

  resetFilters(): void {
    this.updateFiltersInUrl(null);
  }

  closeDetailsOnEscape(): void {
    if (!this.isDetailsOpen()) {
      return;
    }

    this.closeDetails();
  }

  private setupScrollListener(): void {
    if (typeof window === 'undefined') {
      return;
    }

    fromEvent(window, 'scroll')
      .pipe(auditTime(100), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.tryLoadNextPage();
      });
  }

  private setupOpenedUserListener(): void {
    this.updateOpenedUserId();

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.updateOpenedUserId();
      });
  }

  private updateOpenedUserId(): void {
    const idParam = this.route.firstChild?.snapshot.paramMap.get('id');
    const userId = Number(idParam);

    this.openedUserId.set(Number.isFinite(userId) ? userId : null);
  }

  private setupFiltersFromUrl(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .pipe(
        map((params) => this.getFiltersFromQueryParams(params)),
        distinctUntilChanged((first, second) => areFiltersEqual(first, second)),
        tap((filters) => {
          this.activeFilters.set(filters);
          this.loading.set(true);
          this.loadingMore.set(false);
          this.errorMessage.set(null);
          this.loadMoreErrorMessage.set(null);
        }),
        switchMap((filters) =>
          this.loadUsersForFilters(filters).pipe(
            catchError(() => {
              this.errorMessage.set(
                filters
                  ? FILTER_ERROR_MESSAGES.LOAD_USERS_FILTERED
                  : FILTER_ERROR_MESSAGES.LOAD_USERS
              );
              this.loading.set(false);

              return EMPTY;
            })
          )
        )
      )
      .subscribe((result) => {
        this.users.set(result.users);
        this.total.set(result.total);
        this.nextSkip = result.nextSkip;
        this.loading.set(false);

        if (result.shouldTryLoadMore) {
          queueMicrotask(() => {
            this.tryLoadNextPage();
          });
        }
      });
  }

  private tryLoadNextPage(): void {
    if (this.hasActiveFilters()) {
      return;
    }

    if (!this.isNearPageBottom()) {
      return;
    }

    this.loadNextPage();
  }

  private isNearPageBottom(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }

    const documentHeight = document.documentElement.scrollHeight;
    const viewportBottom = window.scrollY + window.innerHeight;

    return viewportBottom >= documentHeight - USERS_PAGE_CONSTANTS.LOAD_MORE_THRESHOLD_PX;
  }

  private loadNextPage(): void {
    if (this.hasActiveFilters()) {
      return;
    }

    if (this.loading() || this.loadingMore() || this.users().length >= this.total()) {
      return;
    }

    this.loadingMore.set(true);
    this.loadMoreErrorMessage.set(null);

    this.usersService
      .getUsers(USERS_PAGE_CONSTANTS.PAGE_SIZE, this.nextSkip)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.users.update((currentUsers) => [...currentUsers, ...response.users]);
          this.total.set(response.total);
          this.nextSkip = response.skip + response.limit;
          this.loadingMore.set(false);
          setTimeout(() => {
            this.tryLoadNextPage();
          }, 0);
        },
        error: () => {
          this.loadMoreErrorMessage.set(FILTER_ERROR_MESSAGES.LOAD_MORE);
          this.loadingMore.set(false);
        }
      });
  }

  private loadFilteredUsers(filters: UsersFilters): Observable<UserListItem[]> {
    const requests = USERS_FILTER_FIELDS.reduce<{ key: string; request: Observable<UserListItem[]> }[]>(
      (accumulator, filterField) => {
        const filterValue = normalizeFilterValue(filters[filterField]);
        const config = USERS_FILTER_CONFIG[filterField];

        if (!filterValue) {
          return accumulator;
        }

        const request =
          config.requestMode === 'search'
            ? this.usersService.searchAllUsers(filterValue)
            : this.usersService.filterAllUsers(config.apiKey, filterValue);

        accumulator.push({
          key: config.apiKey,
          request
        });

        return accumulator;
      },
      []
    );

    if (requests.length === 0) {
      return this.usersService.getAllUsersList();
    }

    const observables: Observable<UserListItem[]>[] = requests.map((request) =>
      request.request.pipe(
        catchError(() => {
          console.error(`Failed to fetch filter: ${request.key}`);
          return of([] as UserListItem[]);
        })
      )
    );

    return combineLatest(observables).pipe(
      map((resultSets) => intersectUsersByIds(resultSets.filter((set) => set.length > 0)))
    );
  }

  private loadUsersForFilters(filters: UsersFilters | null): Observable<UsersPageState> {
    if (!filters) {
      return this.usersService.getUsers(USERS_PAGE_CONSTANTS.PAGE_SIZE, 0).pipe(
        map((response) => ({
          users: response.users,
          total: response.total,
          nextSkip: response.skip + response.limit,
          shouldTryLoadMore: true
        }))
      );
    }

    return this.loadFilteredUsers(filters).pipe(
      map((users) => ({
        users,
        total: users.length,
        nextSkip: users.length,
        shouldTryLoadMore: false
      }))
    );
  }

  private updateFiltersInUrl(filters: UsersFilters | null): void {
    const queryParams: Record<string, string | null> = {};

    for (const filterField of USERS_FILTER_FIELDS) {
      queryParams[filterField] = normalizeFilterValue(filters?.[filterField]) || null;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  private getFiltersFromQueryParams(params: ParamMap): UsersFilters | null {
    const queryValues: Partial<Record<keyof UsersFilters, string>> = {};

    for (const filterField of USERS_FILTER_FIELDS) {
      queryValues[filterField] = normalizeQueryParam(params.get(filterField));
    }

    return buildActiveFilters(queryValues);
  }
}
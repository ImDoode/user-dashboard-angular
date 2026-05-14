import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { auditTime, filter, fromEvent } from 'rxjs';

import { User } from '../../../../core/models/user.models';
import { UsersService } from '../../../../core/services/users.service';

const PAGE_SIZE = 14;
const LOAD_MORE_THRESHOLD_PX = 240;
const ITEM_SIZE_PX = 110;

@Component({
  selector: 'app-users-page',
  imports: [ScrollingModule, RouterLink, RouterOutlet],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
  host: {
    '(document:keydown.escape)': 'onEscapeKeydown()'
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UsersPageComponent {
  private readonly usersService = inject(UsersService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private nextSkip = 0;

  readonly itemSize = ITEM_SIZE_PX;
  readonly users = signal<User[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly loadingMore = signal(false);
  readonly loadMoreErrorMessage = signal<string | null>(null);
  readonly total = signal(0);
  readonly openedUserId = signal<number | null>(null);
  readonly isDetailsOpen = computed(() => this.openedUserId() !== null);

  constructor() {
    this.setupScrollListener();
    this.setupOpenedUserListener();
    this.loadInitialUsers();
  }

  trackByUserId(_: number, user: User): number {
    return user.id;
  }

  closeDetails(): void {
    this.router.navigate(['/dashboard/users']);
  }

  onEscapeKeydown(): void {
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

  private loadInitialUsers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.loadMoreErrorMessage.set(null);

    this.usersService
      .getUsers(PAGE_SIZE, 0)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.users.set(response.users);
          this.total.set(response.total);
          this.nextSkip = response.skip + response.limit;
          this.loading.set(false);
          queueMicrotask(() => {
            this.tryLoadNextPage();
          });
        },
        error: () => {
          this.errorMessage.set('Не удалось загрузить список пользователей.');
          this.loading.set(false);
        }
      });
  }

  private tryLoadNextPage(): void {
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

    return viewportBottom >= documentHeight - LOAD_MORE_THRESHOLD_PX;
  }

  private loadNextPage(): void {
    if (this.loading() || this.loadingMore() || this.users().length >= this.total()) {
      return;
    }

    this.loadingMore.set(true);
    this.loadMoreErrorMessage.set(null);

    this.usersService
      .getUsers(PAGE_SIZE, this.nextSkip)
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
          this.loadMoreErrorMessage.set('Не удалось догрузить список пользователей.');
          this.loadingMore.set(false);
        }
      });
  }
}

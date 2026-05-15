import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { EMPTY, Observable, catchError, expand, map, reduce, shareReplay, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  UserDetails,
  UserListItem,
  USER_DETAILS_SELECT_FIELDS,
  USER_LIST_SELECT_FIELDS,
  UsersResponse
} from '../models/user.models';
import { USERS_SERVICE_CONSTANTS } from '../../features/users/constants/users.constants';

interface CachedUsersListEntry {
  value$: Observable<UserListItem[]>;
  expiresAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly usersListCache = new Map<string, CachedUsersListEntry>();
  private readonly baseUrl = `${environment.api.baseUrl}${environment.api.endpoints.users.list}`;
  private readonly searchUrl = `${environment.api.baseUrl}${environment.api.endpoints.users.search}`;
  private readonly filterUrl = `${environment.api.baseUrl}${environment.api.endpoints.users.filter}`;
  private readonly usersSelectFields = USER_LIST_SELECT_FIELDS.join(',');
  private readonly userDetailsSelectFields = USER_DETAILS_SELECT_FIELDS.join(',');

  getUsers(limit: number, skip: number): Observable<UsersResponse<UserListItem>> {
    return this.http.get<UsersResponse<UserListItem>>(this.baseUrl, {
      params: {
        limit,
        skip,
        select: this.usersSelectFields
      }
    });
  }

  searchUsers(query: string, limit: number, skip: number): Observable<UsersResponse<UserListItem>> {
    return this.http.get<UsersResponse<UserListItem>>(this.searchUrl, {
      params: {
        q: query,
        limit,
        skip,
        select: this.usersSelectFields
      }
    });
  }

  filterUsers(key: string, value: string, limit: number, skip: number): Observable<UsersResponse<UserListItem>> {
    return this.http.get<UsersResponse<UserListItem>>(this.filterUrl, {
      params: {
        key,
        value,
        limit,
        skip,
        select: this.usersSelectFields
      }
    });
  }

  getAllUsersList(): Observable<UserListItem[]> {
    return this.getCachedUsersList('all-users', () =>
      this.collectAllPages((limit, skip) => this.getUsers(limit, skip))
    );
  }

  searchAllUsers(query: string): Observable<UserListItem[]> {
    const normalizedQuery = query.trim();

    return this.getCachedUsersList(`search:${normalizedQuery}`, () =>
      this.collectAllPages((limit, skip) => this.searchUsers(normalizedQuery, limit, skip))
    );
  }

  filterAllUsers(key: string, value: string): Observable<UserListItem[]> {
    const normalizedValue = value.trim();

    return this.getCachedUsersList(`filter:${key}:${normalizedValue}`, () =>
      this.collectAllPages((limit, skip) => this.filterUsers(key, normalizedValue, limit, skip))
    );
  }

  getUserById(id: number): Observable<UserDetails> {
    return this.http.get<UserDetails>(`${this.baseUrl}/${id}`, {
      params: {
        select: this.userDetailsSelectFields
      }
    });
  }

  private collectAllPages(
    requestPage: (limit: number, skip: number) => Observable<UsersResponse<UserListItem>>
  ): Observable<UserListItem[]> {
    return requestPage(USERS_SERVICE_CONSTANTS.PAGE_SIZE, 0).pipe(
      expand((response) => {
        const nextSkip = response.skip + response.limit;

        if (nextSkip >= response.total) {
          return EMPTY;
        }

        return requestPage(USERS_SERVICE_CONSTANTS.PAGE_SIZE, nextSkip);
      }),
      map((response) => response.users),
      reduce((allUsers, usersPage) => [...allUsers, ...usersPage], [] as UserListItem[])
    );
  }

  private getCachedUsersList(
    cacheKey: string,
    requestFactory: () => Observable<UserListItem[]>
  ): Observable<UserListItem[]> {
    const now = Date.now();
    const cachedEntry = this.usersListCache.get(cacheKey);

    if (cachedEntry && cachedEntry.expiresAt > now) {
      return cachedEntry.value$;
    }

    this.usersListCache.delete(cacheKey);

    const value$ = requestFactory().pipe(
      shareReplay(1),
      catchError((error) => {
        this.usersListCache.delete(cacheKey);

        return throwError(() => error);
      })
    );

    this.usersListCache.set(cacheKey, {
      value$,
      expiresAt: now + USERS_SERVICE_CONSTANTS.CACHE_TTL_MS
    });

    return value$;
  }
}

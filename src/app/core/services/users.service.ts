import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { UsersResponse } from '../models/user.models';

const USERS_URL = 'https://dummyjson.com/users';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly http = inject(HttpClient);

  getUsers(limit: number, skip: number): Observable<UsersResponse> {
    return this.http.get<UsersResponse>(USERS_URL, {
      params: {
        limit,
        skip
      }
    });
  }
}

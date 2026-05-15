import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthSession, LoginRequest } from '../models/auth.models';

const SESSION_STORAGE_KEY = 'dashboard_session';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly session = signal<AuthSession | null>(this.loadSession());

  readonly currentSession = computed(() => this.session());
  readonly isAuthenticated = computed(() => {
    const authSession = this.session();
    return Boolean(authSession?.accessToken || authSession?.token);
  });

  login(request: LoginRequest): Observable<AuthSession> {
    const loginUrl = `${environment.api.baseUrl}${environment.api.endpoints.auth.login}`;
    return this.http.post<AuthSession>(loginUrl, request).pipe(
      tap((session) => {
        this.session.set(session);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      })
    );
  }

  logout(): void {
    this.session.set(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  getAccessToken(): string | null {
    const authSession = this.session();
    return authSession?.accessToken ?? authSession?.token ?? null;
  }

  private loadSession(): AuthSession | null {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }
}

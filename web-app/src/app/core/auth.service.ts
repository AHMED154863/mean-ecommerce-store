import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthResult, User } from '../models/models';

const TOKEN_KEY = 'nova.token';
const USER_KEY = 'nova.user';

function readStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/api`;

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly user = signal<User | null>(readStoredUser());
  readonly isLoggedIn = computed(() => this.token() !== null);
  readonly isAdmin = computed(() => this.user()?.isAdmin === true);

  register(name: string, email: string, password: string) {
    return this.http.post<AuthResult & { message: string }>(`${this.baseUrl}/register`, {
      name,
      email,
      password,
    });
  }

  login(email: string, password: string) {
    return this.http.post<AuthResult>(`${this.baseUrl}/login`, { email, password });
  }

  saveSession({ token, user }: AuthResult) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.token.set(token);
    this.user.set(user);
  }

  /** Confirms the stored token is still valid and refreshes the cached profile. */
  refreshProfile() {
    if (!this.token()) return;
    this.http.get<User>(`${this.baseUrl}/me`).subscribe({
      next: (user) => {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.user.set(user);
      },
      error: () => this.logout(),
    });
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.token.set(null);
    this.user.set(null);
  }

  logoutAndRedirect() {
    this.logout();
    void this.router.navigate(['/login']);
  }
}

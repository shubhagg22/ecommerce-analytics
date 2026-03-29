import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'access_token';
  private refreshKey = 'refresh_token';

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post<{ access: string; refresh: string }>(
      `${environment.apiUrl}/api/token/`,
      { email, password }
    ).pipe(
      tap(tokens => {
        localStorage.setItem(this.tokenKey, tokens.access);
        localStorage.setItem(this.refreshKey, tokens.refresh);
      })
    );
  }

  refreshToken() {
    const refresh = localStorage.getItem(this.refreshKey);
    return this.http.post<{ access: string }>(
      `${environment.apiUrl}/api/token/refresh/`,
      { refresh }
    ).pipe(tap(r => localStorage.setItem(this.tokenKey, r.access)));
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
interface AuthResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  role: 'patient' | 'doctor' | 'admin' | 'receptionist' | 'nurse';
  user: {
    _id: string;
    name: string;
    email: string;
    role: 'patient' | 'doctor' | 'admin' | 'receptionist' | 'nurse';
  };
}
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor() {}
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'http://localhost:3001/api/auth';
  register(data: { name: string; email: string; password: string }) {
    return this.http.post<{ success: boolean; message: string; user: AuthResponse['user'] }>(
      `${this.apiUrl}/register`,
      data,
    );
  }

  login(data: { email: string; password: string }) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((res) => {
        const role = String(res.role || res.user.role).trim().toLowerCase();
        localStorage.setItem('accessToken', res.token);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem(
          'currentUser',
          JSON.stringify({ ...res.user, role }),
        );
      }),
    );
  }

  storeTokens(res: Pick<AuthResponse, 'token' | 'refreshToken' | 'role' | 'user'>) {
    const role = String(res.role || res.user.role).trim().toLowerCase();
    localStorage.setItem('accessToken', res.token);
    localStorage.setItem('refreshToken', res.refreshToken);
    localStorage.setItem('currentUser', JSON.stringify({ ...res.user, role }));
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('accessToken');
  }

  getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  getDashboardUrl(): string {
    const user = this.getCurrentUser();

    switch (user?.role) {
      case 'admin':
        return '/admin';

      case 'doctor':
        return '/doctor';

      case 'patient':
        return '/patient';
      case 'receptionist':
        return '/receptionist';
      case 'nurse':
        return '/nurse';

      default:
        return '/login';
    }
  }

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }
}

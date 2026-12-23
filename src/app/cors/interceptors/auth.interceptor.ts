import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, Observable, shareReplay, switchMap, throwError } from 'rxjs';

interface RefreshResponse {
  token: string;
  refreshToken: string;
  role: string;
  user: { _id: string; name: string; email: string; role: string };
}

let refreshInFlight: Observable<RefreshResponse> | null = null;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const backend = inject(HttpBackend);
  const rawHttp = new HttpClient(backend);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      const refreshToken = localStorage.getItem('refreshToken');
      if (error.status !== 401 || error.error?.code !== 'TOKEN_EXPIRED' || !refreshToken) {
        return throwError(() => error);
      }

      if (!refreshInFlight) {
        refreshInFlight = rawHttp.post<RefreshResponse>('http://localhost:3001/api/auth/refresh', { refreshToken }).pipe(
          shareReplay({ bufferSize: 1, refCount: false }),
          finalize(() => { refreshInFlight = null; }),
        );
      }

      return refreshInFlight.pipe(
        switchMap((tokens) => {
          localStorage.setItem('accessToken', tokens.token);
          localStorage.setItem('refreshToken', tokens.refreshToken);
          localStorage.setItem('currentUser', JSON.stringify({ ...tokens.user, role: tokens.role }));
          return next(request.clone({
            setHeaders: { Authorization: `Bearer ${tokens.token}` },
          }));
        }),
        catchError((refreshError) => {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('currentUser');
          if (router.url !== '/login') {
            void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
          }
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};

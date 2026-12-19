import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  if (req.url.includes('/api/v1/auth/')) {
    return next(req);
  }

  const token = authService.getToken();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // ✅ 401 only — token expired or missing
      // 403 = valid token but wrong role, don't logout
      // Only when we sent a token (= session expired). Logging out without one would reload
      // the login page, which could loop if something on that page calls the API.
      if (error.status === 401 && token) {
        authService.logout();
      }
      return throwError(() => error);
    })
  );
};
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();
  const currentUser = authService.getCurrentUser();

  if (token) {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };

    if (currentUser?.id) {
      headers['X-User-Id'] = currentUser.id.toString();
    }

    const clonedRequest = req.clone({
      setHeaders: headers,
    });

    return next(clonedRequest).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          authService.logout();
          router.navigate(['/login']);
          return throwError(() => new Error('Session expired. Please login again.'));
        }

        if (error.status === 403) {
          return throwError(() => new Error('Access forbidden. You do not have permission.'));
        }

        if (error.status === 0) {
          return throwError(() => new Error('Network error. Please check your connection.'));
        }

        return throwError(() => error);
      })
    );
  }

  return next(req);
};

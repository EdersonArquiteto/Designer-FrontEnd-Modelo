import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError, switchMap } from 'rxjs';
import { AuthResponse } from '../models/auth.model';
import { AuthService } from '../services/auth';
import { ErrorNormalizerService } from '../services/error-normalizer';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const errorNormalizer = inject(ErrorNormalizerService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Se for 401, tentamos o Refresh Token
      if (error.status === 401) {
        return authService.refreshToken().pipe(
          switchMap((response: AuthResponse) => {
            // Se o refresh deu certo, clonamos a req original com o novo token
            const newReq = req.clone({
              setHeaders: { Authorization: `Bearer ${response.accessToken}` }
            });
            return next(newReq);
          }),
          catchError((refreshErr) => {
            authService.logout(); // Se o refresh falhar, desloga de vez
            return throwError(() => refreshErr);
          })
        );
      }

      // Para todos os outros erros, normalizamos antes de enviar para o componente
      const normalized = errorNormalizer.normalize(error);
      return throwError(() => normalized);
    })
  );
};
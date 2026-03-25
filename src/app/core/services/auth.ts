import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/auth.model';
import { Router } from '@angular/router';

import { PrimeiroAcessoRequestModel } from '../models/primeiro-acesso';
import { RecuperaSenhaRequest } from '../models/recupera-senha';
import { ActivateRequest } from '../models/activate-request';
import { EsqueciSenhaRequest } from '../models/esqueci-senha';

/** Resposta bruta do backend Auth (login). */
interface LoginBackendResponse {
  access_token?: { accessToken?: string; refreshToken?: string };
  token_type?: string;
  expires_in?: string;
}

function parseExpiresIn(value: string | undefined): number {
  if (!value) return 0;
  const n = parseInt(value, 10);
  return isNaN(n) ? 0 : n;
}

/** Decodifica o payload do JWT (sem validar assinatura). Claims: role, unique_name, email, nameid. */
function decodeJwtPayload(accessToken: string): Record<string, unknown> | null {
  try {
    const parts = accessToken.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = typeof atob !== 'undefined' ? atob(base64) : Buffer.from(base64, 'base64').toString('utf8');
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}



@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private router = inject(Router);
  private http = inject(HttpClient); 
  private readonly API = `${environment.apiUrl}/auth`;
  private readonly AUTH_API = environment.authApiUrl;
  /** Base da API Identity (ex.: http://localhost:5104/api). Cadastro de usuário é POST /Users. */
  private get apiBase(): string {
    return this.AUTH_API.replace(/\/Auth\/?$/, '');
  }

  // Verifica se o token existe (somente no browser)
  isAuthenticated(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    return !!localStorage.getItem('accessToken');
  }

  /** Lê o token do storage e devolve claims + tokens para reidratar o AuthStore (ex.: após F5). */
  getStoredAuth(): (AuthResponse & { name?: string; role?: string }) | null {
    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
    if (!accessToken) return null;
    const payload = decodeJwtPayload(accessToken);
    const role = (payload?.['role'] as string)?.toUpperCase?.();
    const name = (payload?.['unique_name'] as string) ?? (payload?.['email'] as string);
    return {
      accessToken,
      refreshToken: refreshToken ?? '',
      expiresIn: 0,
      name: name ?? undefined,
      role: role ?? undefined,
    };
  }

  saveTokens(auth: AuthResponse) {
    localStorage.setItem('accessToken', auth.accessToken);
    localStorage.setItem('refreshToken', auth.refreshToken);
  }
  refreshToken(): Observable<AuthResponse> {
    // TODO: enviar refresh token (ex: do sessionStorage) no body ou header
    return this.http.post<AuthResponse>(`${this.API}/refresh`, {});
  }
  logout(): Observable<unknown> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const clearStorage = () => {
      if (typeof window !== 'undefined') localStorage.clear();
    };
    if (!token) {
      clearStorage();
      return of(undefined);
    }
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return this.http
      .post<void>(`${this.AUTH_API}/logout`, {}, { headers })
      .pipe(tap({ next: clearStorage, error: clearStorage }));
  }

  login(credentials: { email: string; password: string }): Observable<AuthResponse & { name?: string; role?: string }> {
    return this.http
      .post<LoginBackendResponse>(`${this.AUTH_API}/login`, credentials)
      .pipe(
        map((res) => {
          const t = res?.access_token;
          const accessToken = t?.accessToken ?? '';
          const payload = accessToken ? decodeJwtPayload(accessToken) : null;
          const role = (payload?.['role'] as string)?.toUpperCase?.() ?? undefined;
          const name = (payload?.['unique_name'] as string) ?? (payload?.['email'] as string) ?? undefined;
          return {
            accessToken,
            refreshToken: t?.refreshToken ?? '',
            expiresIn: parseExpiresIn(res?.expires_in),
            name,
            role,
          };
        })
      );
  }

  /** Backend: POST /api/Users com CreateUserRequestDTO (name, email, password). */
  firstAccess(model: PrimeiroAcessoRequestModel): Observable<any> {
    const body = { name: model.name, email: model.email, password: model.password };
    return this.http.post<any>(`${this.apiBase}/Users`, body);
  }

  /** Backend: POST /api/Auth/forgot-password com { email }. */
  esqueciSenha(model: EsqueciSenhaRequest): Observable<any> {
    return this.http.post<any>(`${this.AUTH_API}/forgot-password`, { email: model.email });
  }

  recuperaSenha(model: RecuperaSenhaRequest): Observable<any> {
    return this.http.post<any>(`${this.AUTH_API}/reset-password`, {
      email: model.email,
      token: model.token,
      newPassword: model.newPassword,
    });
  }
  
  activate(model: ActivateRequest): Observable<any> {
    return this.http.post<any>(`${this.AUTH_API}/activate`, model);
  }
  
  resendActivation(email: string): Observable<any> {
    return this.http.post<any>(`${this.AUTH_API}/resend-activation`, { email });
  }
}

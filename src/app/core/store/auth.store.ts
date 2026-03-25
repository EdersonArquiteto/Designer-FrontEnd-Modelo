import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth';
import { AuthResponse } from '../models/auth.model';

// 1. Definimos a "forma" do nosso estado
// Usuário autenticado = resposta do login + campos opcionais de perfil
export interface AuthState {
  user: (AuthResponse & { name?: string; role?: string; photo?: string }) | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isLoading: false,
  error: null,
};

// 2. Criamos a Store
export const AuthStore = signalStore(
  { providedIn: 'root' }, // Disponível em todo o app
  withState(initialState),
  withMethods((store, authService = inject(AuthService)) => ({
    async login(credentials: any) {
      patchState(store, { isLoading: true });
      try {
        const auth = await firstValueFrom(authService.login(credentials));
        authService.saveTokens(auth);
        patchState(store, { user: auth, isLoading: false, error: null });
      } catch (e) {
        patchState(store, { error: 'Falha no login', isLoading: false });
      }
    },
    /** Restaura user a partir do token no localStorage (ex.: após F5). */
    rehydrate() {
      if (store.user()) return;
      const auth = authService.getStoredAuth();
      if (auth) patchState(store, { user: auth });
    },
    logout() {
      patchState(store, initialState);
      authService.logout().subscribe({
        error: () => patchState(store, initialState),
      });
    }
  }))
);
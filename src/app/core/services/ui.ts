import { Injectable, signal, computed, effect } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UiService {
  // 1. Estado Privado (O "Single Source of Truth")
  private _darkMode = signal<boolean>(
    localStorage.getItem('theme') === 'dark'
  );
  
  private _user = signal<{ name: string; role: string } | null>(null);

  // 2. Exposição Pública (Somente leitura para segurança)
  darkMode = this._darkMode.asReadonly();
  user = this._user.asReadonly();
  
  // 3. Computed: Derivando estado (ex: saudação)
  greeting = computed(() => 
    this._user() ? `Olá, ${this._user()?.name}` : 'Bem-vindo!'
  );

  constructor() {
    // 4. Efeito colateral: Salva no disco sempre que o tema mudar
    effect(() => {
      localStorage.setItem('theme', this._darkMode() ? 'dark' : 'light');
    });
  }

  // 5. Métodos para alterar o estado
  toggleTheme() {
    this._darkMode.update(v => !v);
  }

  setUser(user: { name: string; role: string }) {
    this._user.set(user);
  }
}



import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { UiService } from '../../services/ui';
import { AuthStore } from '../../store/auth.store';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected uiService = inject(UiService);
  protected authStore = inject(AuthStore);
  private router = inject(Router);

  logoUrl = environment.assets.logo;

  // Menu lateral sempre aberto em layout desktop; apenas alternamos entre
  // estados \"expandido\" e \"recolhido\".
  isCollapsed = signal(false);

  constructor() {
    this.authStore.rehydrate();
    effect(() => {
      const dark = this.uiService.darkMode();
      const doc = typeof document !== 'undefined' ? document.documentElement : null;
      if (doc) {
        if (dark) doc.classList.add('dark-theme');
        else doc.classList.remove('dark-theme');
      }
    });
  }

  toggleSidebar(): void {
    this.isCollapsed.update((v) => !v);
  }

  toggleTheme(): void {
    this.uiService.toggleTheme();
  }

  logout(): void {
    this.authStore.logout();
     this.router.navigate(['/auth/login']);
  }

  openProfile(): void {
    // Futuro: navegar para página de perfil ou abrir diálogo
  }
}

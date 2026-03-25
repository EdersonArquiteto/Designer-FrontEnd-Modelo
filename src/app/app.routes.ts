import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { Shell } from './core/components/shell/shell';
import { UserRole } from './core/models/user.model';

export const routes: Routes = [
  // Rotas públicas de autenticação (fora do Shell)
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login),
  },
  {
    path: 'auth/esqueci-senha',
    loadComponent: () => import('./features/auth/esqueci-senha/esqueci-senha').then(m => m.EsqueciSenha),
  },
  {
    path: 'auth/primeiro-acesso',
    loadComponent: () => import('./features/auth/primeiro-acesso/primeiro-acesso').then(m => m.PrimeiroAcesso),
  },

  // Rotas protegidas (dentro do Shell/Menu)
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
      },
      {
        path: 'users',
        title: 'Gestão de Usuários',
        loadComponent: () => import('./features/users/pages/user-list/user-list').then(m => m.UserList),
        data: { roles: [UserRole.Admin] },
      },
      {
        path: '',
        redirectTo: 'auth/login',
        pathMatch: 'full',
      },
    ],
  },

  // Rota de fallback (404 ou redirecionamento)
  { path: '**', redirectTo: 'auth/login' }
];
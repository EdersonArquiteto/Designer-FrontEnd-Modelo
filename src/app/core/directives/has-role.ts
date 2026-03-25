import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect } from '@angular/core';
import { AuthStore } from '../store/auth.store';
import { UserRole } from '../models/user.model';

@Directive({
  selector: '[hasRole]',
  standalone: true
})
export class HasRole {
  private authStore = inject(AuthStore);
  private templateRef = inject(TemplateRef<any>);
  private viewContainer = inject(ViewContainerRef);

  @Input('hasRole') allowedRoles: string[] = [];

  constructor() {
    effect(() => {
      // 1. Pegamos a role do usuário logado (ex: 'ADMIN')
      const userRole = this.authStore.user()?.role;
      
      this.viewContainer.clear();

      // 2. Comparação case-insensitive (token pode vir "Admin", enum é "ADMIN")
      const normalized = (userRole ?? '').toUpperCase();
      if (normalized && this.allowedRoles.some((r) => (r ?? '').toUpperCase() === normalized)) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
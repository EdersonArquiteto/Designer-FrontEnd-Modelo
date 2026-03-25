import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subject, debounceTime, takeUntil } from 'rxjs';

import { Card } from '../../../../shared/components/card/card';
import { Button } from '../../../../shared/components/button/button';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { Select } from '../../../../shared/components/select/select';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { PageEvent } from '@angular/material/paginator';

import { MatDialog } from '@angular/material/dialog';
import { UserForm } from '../user-form/user-form';
import { Notification } from '../../../../core/services/notification';

import { UsersStore } from '../../store/users.store';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { UserModel, UserRole } from '../../../../core/models/user.model';
import { lastValueFrom } from 'rxjs';
import { HasRole } from '../../../../core/directives/has-role';
import { SelectOption } from '../../../../shared/components/select/select';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    Card,
    Button,
    DataTable,
    Avatar,
    Select,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    HasRole,
  ],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList implements OnInit, OnDestroy {
  private dialog = inject(MatDialog);
  private notification = inject(Notification);
  private destroy$ = new Subject<void>();
  private search$ = new Subject<string>();

  readonly usersStore = inject(UsersStore);
  protected readonly UserRole = UserRole;

  readonly displayedColumns = ['name', 'email', 'actions'];

  filterForm = new FormGroup({
    role: new FormControl<string | null>(null),
  });

  roleOptions: SelectOption[] = [
    { label: 'Todos os perfis', value: null },
    { label: 'Administrador', value: UserRole.Admin },
    { label: 'Gerente', value: UserRole.Manager },
    { label: 'Colaborador', value: UserRole.Employee },
  ];

  ngOnInit() {
    this.usersStore.loadAll();

    this.search$
      .pipe(debounceTime(400), takeUntil(this.destroy$))
      .subscribe((search) => {
        this.usersStore.loadAll({
          page: 1,
          search,
          role: this.filterForm.get('role')?.value ?? null,
        });
      });

    this.filterForm
      .get('role')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((role) => {
        this.usersStore.loadAll({
          page: 1,
          search: this.usersStore.search(),
          role,
        });
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onPage(event: PageEvent) {
    this.usersStore.loadAll({
      page: event.pageIndex + 1,
      pageSize: event.pageSize,
    });
  }

  onSearch(value: string) {
    this.search$.next(value);
  }
      // Método unificado para Criar ou Editar
  openUserForm(user?: UserModel) {
    const dialogRef = this.dialog.open(UserForm, {
      width: '500px',
      data: user || null, // Passamos o usuário se for edição
      disableClose: true  // Evita fechar ao clicar fora
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.saveUser(result);
      }
    });
  }

  private async saveUser(userData: Partial<UserModel>) {
    await this.usersStore.saveUser(userData);
    this.notification.success(
      userData.id ? 'Usuário atualizado!' : 'Usuário criado com sucesso!'
    );
  }

  // Atalho para o botão de editar na tabela
  editUser(user: UserModel) {
    this.openUserForm(user);
  }

  async confirmDelete(user: UserModel) {
  // 1. Abre o dialog e espera o usuário clicar em Confirmar ou Cancelar
  const dialogRef = this.dialog.open(ConfirmDialog, {
    width: '400px',
    data: {
      title: 'Excluir Usuário',
      message: `Tem certeza que deseja excluir ${user.name}? Esta ação não pode ser desfeita.`,
      confirmText: 'Excluir',
      color: 'warn' // O botão de confirmação será vermelho
    }
  });

  // 2. Transforma o Observable do fechamento em Promise para usar async/await
  const result = await lastValueFrom(dialogRef.afterClosed());

  // 3. Se o resultado for TRUE (clicou em confirmar)
  if (result) {
    try {
      await this.usersStore.deleteUser(user.id);
      this.notification.success('Usuário removido com sucesso.');
    } catch (error) {
      this.notification.error('Erro ao tentar remover usuário.');
    }
  }
}

}

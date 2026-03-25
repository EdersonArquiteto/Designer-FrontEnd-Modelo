import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { UserModel, UserRole } from '../../../../core/models/user.model';
import { Input } from '../../../../shared/components/input/input';
import { Select } from '../../../../shared/components/select/select';
import { Button } from '../../../../shared/components/button/button';


@Component({
  selector: 'app-user-form',
  standalone:true,
  imports: [
    MatDialogModule, 
    ReactiveFormsModule, 
    Input, 
    Select, 
    Button
  ],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<UserForm>);
  
  // Recebemos os dados do usuário se for edição
  protected data: UserModel | null = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  
  // Opções para o nosso app-select
  roles = [
    { label: 'Administrador', value: UserRole.Admin },
    { label: 'Gerente', value: UserRole.Manager },
    { label: 'Colaborador', value: UserRole.Employee },
  ];

  ngOnInit() {
    this.buildForm();
  }

  private buildForm() {
    this.form = this.fb.group({
      id: [this.data?.id || null],
      name: [this.data?.name || '', [Validators.required]],
      email: [this.data?.email || '', [Validators.required, Validators.email]],
      role: [this.data?.role || UserRole.Employee, [Validators.required]]
    });
  }

  save() {
    if (this.form.valid) {
      // Retornamos os dados para quem abriu o dialog (o UserList)
      this.dialogRef.close(this.form.value);
    }
  }
}

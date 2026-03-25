import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule, MatError } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AuthStore } from '../../../core/store/auth.store';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatError,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private router = inject(Router);
  private authStore = inject(AuthStore);

  logoUrl = environment.assets.logo;
  illustrationUrl = environment.assets.illustration;
  websiteUrl = environment.company.websiteUrl;

  form = new FormGroup({
    Login: new FormControl('', [Validators.required, Validators.email]),
    Senha: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(15),
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[@!#$%])[A-Za-z\d@!#$%]{8,15}$/),
    ]),
  });

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.value;
    const credentials = {
      email: value.Login ?? '',
      password: value.Senha ?? '',
    };

    try {
      await this.authStore.login(credentials);
      this.router.navigate(['/dashboard']); // ou rota que você quiser após login
    } catch (e) {
      // aqui você pode exibir mensagem de erro (Material SnackBar, SweetAlert, etc.)
      console.error(e);
    }
  }
}


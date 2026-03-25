import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
  MatFormFieldModule,
  MatFormField,
  MatError,
  MatLabel,
  MatSuffix,
} from '@angular/material/form-field';
import { MatInputModule, MatInput } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth';
import { RecuperaSenhaRequest } from '../../../core/models/recupera-senha';
import { EsqueciSenhaRequest } from '../../../core/models/esqueci-senha';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-esqueci-senha',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    RouterModule,
    MatFormFieldModule,
    MatFormField,
    MatLabel,
    MatError,
    MatSuffix,
    MatInputModule,
    MatInput,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  templateUrl: './esqueci-senha.html',
  styleUrl: './esqueci-senha.scss',
})
export class EsqueciSenha {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

 logoUrl = environment.assets.logo;
  illustrationUrl = environment.assets.illustration;
  websiteUrl = environment.company.websiteUrl;

  form = new FormGroup({
    Login: new FormControl('', [Validators.required, Validators.email]),
  });

  codigoForm: FormGroup = new FormGroup({});
  exibeConfirmacao = false;
  /** Email do passo 1; enviado no reset-password (backend exige email + token + newPassword). */
  emailRecuperacao = '';
  mostrarNovaSenha = false;
  mostrarConfirmarSenha = false;
  loading = false;

  montaFormConfirmacao(): void {
    const controls: Record<string, FormControl> = {};
    for (let i = 0; i < 6; i++) {
      controls[i] = new FormControl('', [
        Validators.required,
        Validators.pattern(/^\d$/),
      ]);
    }
    this.codigoForm = this.fb.group({
      ...controls,
      NovaSenha: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(15),
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*[@!#$%])[A-Za-z\d@!#$%]{8,15}$/
        ),
      ]),
      ConfirmarSenha: new FormControl('', [Validators.required]),
    }, { validators: this.senhasIguais });
  }

  senhasIguais(group: AbstractControl): { senhasDiferentes: true } | null {
    const senha = group.get('NovaSenha')?.value;
    const confirmar = group.get('ConfirmarSenha')?.value;
    return senha === confirmar ? null : { senhasDiferentes: true };
  }

  get codigoControls(): string[] {
    return Object.keys(this.codigoForm.controls).filter(
      (key) => !isNaN(Number(key))
    );
  }

  get senhaInvalida(): boolean {
    const control = this.codigoForm.get('NovaSenha');
    return !!(control?.touched && control?.invalid);
  }

  get senhaDiferente(): boolean {
    return (
      !!this.codigoForm.errors?.['senhasDiferentes'] &&
      !!this.codigoForm.get('ConfirmarSenha')?.touched
    );
  }

  onDigitInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    if (value && value.length === 1 && index < 5) {
      const inputs = document.querySelectorAll<HTMLInputElement>(
        '.codigo-inputs input'
      );
      inputs[index + 1]?.focus();
    }
  }

  codigoInvalido(): boolean {
    for (let i = 0; i < 6; i++) {
      const control = this.codigoForm.get(i.toString());
      if (!control || (control.touched && control.invalid)) return true;
    }
    return false;
  }

  toggleNovaSenha(): void {
    this.mostrarNovaSenha = !this.mostrarNovaSenha;
  }

  toggleConfirmarSenha(): void {
    this.mostrarConfirmarSenha = !this.mostrarConfirmarSenha;
  }

  recuperacaoSubmit(): void {
    if (!this.codigoForm.valid) return;

    const codigo = this.codigoControls
      .sort((a, b) => Number(a) - Number(b))
      .map((key) => this.codigoForm.get(key)?.value)
      .join('');

    const payload: RecuperaSenhaRequest = {
      email: this.emailRecuperacao,
      token: codigo,
      newPassword: this.codigoForm.value.NovaSenha as string,
    };

    this.authService.recuperaSenha(payload).subscribe({
      next: (data: { message?: string }) => {
        this.snackBar.open(data?.message ?? 'Senha redefinida com sucesso.', 'Fechar', {
          duration: 5000,
        });
        this.codigoForm.reset();
        this.router.navigate(['/auth/login']);
      },
      error: (e: { status?: number; error?: { message?: string } }) => {
        let msg = 'Ocorreu um erro ao redefinir a senha.';
        if (e.status === 400) {
          msg =
            e.error?.message ??
            'Código inválido ou expirado. Solicite uma nova recuperação.';
        } else if (e.status === 404) {
          msg = e.error?.message ?? 'Código de recuperação inválido.';
        } else if (e.error?.message) {
          msg = e.error.message;
        }
        this.snackBar.open(msg, 'Fechar', { duration: 6000 });
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const value = this.form.value;
    const payload: EsqueciSenhaRequest = {
      email: value.Login ?? '',
    };

    this.authService.esqueciSenha(payload).subscribe({
      next: (data: { message?: string }) => {
        this.loading = false;
        this.emailRecuperacao = value.Login ?? '';
        this.snackBar.open(data?.message ?? 'Código enviado para seu e-mail.', 'Fechar', {
          duration: 5000,
        });
        this.montaFormConfirmacao();
        this.exibeConfirmacao = true;
      },
      error: (e: { status?: number; error?: { message?: string; errors?: string[] } }) => {
        this.loading = false;
        let msg = 'Ocorreu um erro ao processar sua solicitação.';
        if (e.status === 404) {
          msg = e.error?.message ?? 'Usuário não encontrado com os dados fornecidos.';
        } else if (e.status === 400) {
          msg = e.error?.message ?? 'Erro de validação nos dados de recuperação.';
          if (e.error?.errors?.length) {
            msg = e.error.errors.join(' ');
          }
        } else if (e.error?.message) {
          msg = e.error.message;
        }
        this.snackBar.open(msg, 'Fechar', { duration: 6000 });
      },
    });
  }
}

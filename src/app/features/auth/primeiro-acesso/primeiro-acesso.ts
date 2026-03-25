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
import { MatFormFieldModule, MatError } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth';
import { PrimeiroAcessoRequestModel } from '../../../core/models/primeiro-acesso';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-primeiro-acesso',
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
    MatSnackBarModule,
  ],
  templateUrl: './primeiro-acesso.html',
  styleUrl: './primeiro-acesso.scss',
})
export class PrimeiroAcesso {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  logoUrl = environment.assets.logo;
  illustrationUrl = environment.assets.illustration;
  websiteUrl = environment.company.websiteUrl;

  codigoForm: FormGroup = new FormGroup({});
  exibeConfirmacao = false;
  mostrarSenha = false;
  mostrarSenhaConfirmacao = false;
  emailUsuario = '';
  loading = false;

  form = new FormGroup(
    {
      Name: new FormControl('', [Validators.required]),
      Email: new FormControl('', [Validators.required, Validators.email]),
      Senha: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(15),
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*[@!#$%])[A-Za-z\d@!#$%]{8,15}$/
        ),
      ]),
      SenhaConfirmacao: new FormControl('', [Validators.required]),
    },
    { validators: this.senhasIguais }
  );

  montaFormConfirmacao(): void {
    const controls: Record<string, FormControl> = {};
    for (let i = 0; i < 6; i++) {
      controls[i] = new FormControl('', [
        Validators.required,
        Validators.pattern(/^\d$/),
      ]);
    }
    this.codigoForm = this.fb.group(controls);
  }

  senhasIguais(group: AbstractControl): { senhasDiferentes: true } | null {
    const senha = group.get('Senha')?.value;
    const confirmar = group.get('SenhaConfirmacao')?.value;
    return senha === confirmar ? null : { senhasDiferentes: true };
  }

  get codigoControls(): string[] {
    return Object.keys(this.codigoForm?.controls || {});
  }

  get senhasDiferentes(): boolean {
    return (
      !!this.form.errors?.['senhasDiferentes'] &&
      !!this.form.get('SenhaConfirmacao')?.touched
    );
  }

  toggleSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  toggleSenhaConfirmacao(): void {
    this.mostrarSenhaConfirmacao = !this.mostrarSenhaConfirmacao;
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

  submit(): void {
    this.form.markAllAsTouched();

    if (!this.form.valid) {
      let msg = 'Preencha todos os campos corretamente.';
      const name = this.form.get('Name');
      const email = this.form.get('Email');
      const senha = this.form.get('Senha');
      const senhaConf = this.form.get('SenhaConfirmacao');

      if (name?.hasError('required')) msg = 'O campo Nome é obrigatório.';
      else if (email?.hasError('required')) msg = 'O campo Email é obrigatório.';
      else if (email?.hasError('email')) msg = 'Informe um email válido.';
      else if (senha?.hasError('required')) msg = 'O campo Senha é obrigatório.';
      else if (senha?.hasError('minlength'))
        msg = 'A senha deve ter no mínimo 8 caracteres.';
      else if (senha?.hasError('maxlength'))
        msg = 'A senha deve ter no máximo 15 caracteres.';
      else if (senha?.hasError('pattern'))
        msg =
          'A senha deve conter 1 maiúscula, 1 minúscula e 1 caractere especial (@!#$%).';
      else if (senhaConf?.hasError('required'))
        msg = 'O campo Confirme a senha é obrigatório.';
      else if (this.form.errors?.['senhasDiferentes']) msg = 'As senhas não coincidem.';

      this.snackBar.open(msg, 'Fechar', { duration: 5000 });
      return;
    }

    this.loading = true;
    const value = this.form.value;
    const item: PrimeiroAcessoRequestModel = {
      name: (value.Name ?? '').trim(),
      email: (value.Email ?? '').trim(),
      password: value.Senha ?? '',
    };

    this.authService.firstAccess(item).subscribe({
      next: (data: { message?: string }) => {
        this.loading = false;
        this.emailUsuario = value.Email ?? '';
        this.snackBar.open(
          data?.message ?? 'Código enviado para seu e-mail.',
          'Fechar',
          { duration: 5000 }
        );
        this.montaFormConfirmacao();
        this.exibeConfirmacao = true;
      },
      error: (e: {
        status?: number;
        error?: { message?: string; errors?: string[] };
      }) => {
        this.loading = false;
        let msg = 'Ocorreu um erro ao realizar o cadastro.';
        if (e.status === 409) {
          msg = e.error?.message ?? 'E-mail já cadastrado.';
        } else if (e.status === 400) {
          msg = e.error?.message ?? 'Erro de validação nos dados de cadastro.';
          if (e.error?.errors?.length) msg = e.error.errors.join(' ');
        } else if (e.error?.message) {
          msg = e.error.message;
        }
        this.snackBar.open(msg, 'Fechar', { duration: 6000 });
      },
    });
  }

  validacaoSubmit(): void {
    if (!this.codigoForm.valid) return;

    const codigo = Object.keys(this.codigoForm.controls)
      .filter((k) => !isNaN(Number(k)))
      .sort((a, b) => Number(a) - Number(b))
      .map((k) => this.codigoForm.get(k)?.value)
      .join('');

    this.authService
      .activate({ code: codigo, email: this.emailUsuario })
      .subscribe({
        next: (data: { message?: string }) => {
          this.snackBar.open(
            data?.message ?? 'Conta ativada com sucesso.',
            'Fechar',
            { duration: 4000 }
          );
          this.router.navigate(['/auth/login']);
        },
        error: (e: { status?: number; error?: { message?: string } }) => {
          let msg = 'Código inválido ou expirado.';
          if (e.status === 400) {
            msg =
              e.error?.message ??
              'Código de ativação expirado. Solicite um novo.';
          } else if (e.status === 401 || e.status === 404) {
            msg = e.error?.message ?? 'Código de ativação inválido.';
          } else if (e.error?.message) {
            msg = e.error.message;
          }
          this.snackBar.open(msg, 'Fechar', { duration: 6000 });
        },
      });
  }
}

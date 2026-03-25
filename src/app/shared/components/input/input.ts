import { Component, input, output, Self, Optional } from '@angular/core';
import { NgControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BaseValueAccessor } from '../../base/base-value-accessor';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [MatInputModule, MatFormFieldModule, ReactiveFormsModule],
  templateUrl: './input.html',
  styleUrl: './input.scss',
})
export class Input extends BaseValueAccessor<string> {
  label = input.required<string>();
  type = input<string>('text');
  placeholder = input<string>('');

  /** Emitido quando o valor muda (útil para busca/filtro sem FormControl) */
  valueChange = output<string>();

  constructor(@Self() @Optional() public control: NgControl | null) {
    super();
    if (this.control) {
      this.control.valueAccessor = this; // Vincula o CVA ao controle do Angular
    }
  }

  onInputChange(event: Event) {
    const val = (event.target as HTMLInputElement).value;
    this.handleValueChange(val);
    this.valueChange.emit(val);
  }

  getErrorMessage(): string {
    if (!this.control?.errors) return '';
    const errors = this.control.errors;
    
    if (errors['required']) return 'Este campo é obrigatório';
    if (errors['email']) return 'E-mail inválido';
    if (errors['serverError']) return errors['serverError']; // Erro da API normalizado
    
    return 'Campo inválido';
  }
}

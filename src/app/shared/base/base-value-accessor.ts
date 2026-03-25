import { ControlValueAccessor } from '@angular/forms';
import { signal } from '@angular/core';

export abstract class BaseValueAccessor<T> implements ControlValueAccessor {
  // Signal que armazena o valor atual do componente
  value = signal<T | null>(null);
  
  // Signal para controlar se o campo está desabilitado
  disabled = signal<boolean>(false);

  // Funções de retorno (callbacks) que o Angular nos envia
  onChange: (value: T | null) => void = () => {};
  onTouched: () => void = () => {};

  // 1. O Angular envia um valor para o componente
  writeValue(obj: T): void {
    this.value.set(obj);
  }

  // 2. O Angular nos dá a função para avisar quando o valor mudar
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  // 3. O Angular nos dá a função para avisar quando o campo for "tocado"
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  // 4. O Angular avisa se o campo deve ser desabilitado
  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  // Método auxiliar para os componentes filhos usarem no (change) ou (input)
  handleValueChange(newValue: T): void {
    this.value.set(newValue);
    this.onChange(newValue);
    this.onTouched();
  }
}
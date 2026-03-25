import { Component, input, output, Self, Optional } from '@angular/core';
import { NgControl, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { provideNativeDateAdapter } from '@angular/material/core';
import { BaseValueAccessor } from '../../base/base-value-accessor';

@Component({
  selector: 'app-datepicker',
  standalone: true,
  providers: [provideNativeDateAdapter()], // Necessário para o Datepicker funcionar
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, ReactiveFormsModule],
  templateUrl: './datepicker.html',
  styleUrl: './datepicker.scss',
})
export class Datepicker extends BaseValueAccessor<Date> {
  label = input.required<string>();
  /** Emitido quando a data muda (para uso fora de formulários reativos). */
  dateChange = output<Date>();

  constructor(@Self() @Optional() public control: NgControl) {
    super();
    if (this.control) this.control.valueAccessor = this;
  }

  onDateChange(value: Date | null) {
    if (value) {
      this.handleValueChange(value);
      this.dateChange.emit(value);
    } else {
      this.value.set(null);
      this.onChange(null);
      this.onTouched();
    }
  }
}

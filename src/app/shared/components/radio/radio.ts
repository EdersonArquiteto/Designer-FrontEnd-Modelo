import { Component, input, Self, Optional } from '@angular/core';
import { NgControl, ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import { BaseValueAccessor } from '../../base/base-value-accessor';

export interface SelectOption {
  label: string;
  value: any;
}

@Component({
  selector: 'app-radio',
  imports: [MatRadioModule, ReactiveFormsModule],
  templateUrl: './radio.html',
  styleUrl: './radio.scss',
})
export class Radio extends BaseValueAccessor<any> {
  label = input.required<string>();
  options = input.required<SelectOption[]>();

  constructor(@Self() @Optional() public control: NgControl) {
    super();
    if (this.control) this.control.valueAccessor = this;
  }
}

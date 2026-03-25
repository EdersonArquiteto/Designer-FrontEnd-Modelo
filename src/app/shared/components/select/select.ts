import { Component, input, Self, Optional } from '@angular/core';
import { NgControl, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BaseValueAccessor } from '../../base/base-value-accessor';

export interface SelectOption {
  label: string;
  value: any;
}

@Component({
  selector: 'app-select',
  standalone:true,
  imports: [MatSelectModule, MatFormFieldModule, ReactiveFormsModule],
  templateUrl: './select.html',
  styleUrl: './select.scss',
})
export class Select extends BaseValueAccessor<any> {
  label = input.required<string>();
  options = input.required<SelectOption[]>();

  constructor(@Self() @Optional() public control: NgControl) {
    super();
    if (this.control) this.control.valueAccessor = this;
  }
}
import { Component, input, Self, Optional } from '@angular/core';
import { NgControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BaseValueAccessor } from '../../base/base-value-accessor';

@Component({
  selector: 'app-textarea',
  standalone: true,
  imports: [MatInputModule, MatFormFieldModule, ReactiveFormsModule],
  templateUrl: './textarea.html',
  styleUrl: './textarea.scss',
})
export class Textarea extends BaseValueAccessor<string> {
  label = input.required<string>();
  rows = input<number>(3);
  placeholder = input<string>('');

  constructor(@Self() @Optional() public control: NgControl) {
    super();
    if (this.control) this.control.valueAccessor = this;
  }
}

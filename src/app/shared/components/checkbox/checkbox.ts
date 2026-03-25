import { Component, input, Self, Optional } from '@angular/core';
import { NgControl, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BaseValueAccessor } from '../../base/base-value-accessor';

@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [MatCheckboxModule, MatSlideToggleModule, ReactiveFormsModule],
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.scss',
})
export class Checkbox extends BaseValueAccessor<boolean> {
  label = input.required<string>();
  useToggle = input<boolean>(false); // Permite alternar entre Checkbox e Toggle

  constructor(@Self() @Optional() public control: NgControl) {
    super();
    if (this.control) this.control.valueAccessor = this;
  }
}

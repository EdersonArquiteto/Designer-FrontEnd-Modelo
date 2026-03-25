import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-button',
  imports: [MatButtonModule, MatProgressSpinnerModule, MatIconModule],
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class Button {
    // Inputs usando Signals
    color = input<'primary' | 'accent' | 'warn'>('primary');
    disabled = input<boolean>(false);
    loading = input<boolean>(false);
    icon = input<string | null>(null);

    // Evento de saída
    clicked = output<MouseEvent>();
}

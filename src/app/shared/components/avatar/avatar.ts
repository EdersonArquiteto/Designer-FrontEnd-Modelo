import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './avatar.html',
  styleUrl: './avatar.scss',
})
export class Avatar {
  // Inputs
  src = input<string | null | undefined>(null);
  name = input<string>('Usuário');
  size = input<number>(40);

  // Outputs
  clicked = output<MouseEvent>();

  // Estado interno para erro de imagem
  imageError = signal(false);

  // Lógica para extrair iniciais (Ex: "John Doe" -> "JD")
  initials = computed(() => {
    const names = this.name().split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return names[0][0].toUpperCase();
  });

  handleImageError() {
    this.imageError.set(true);
  }
}
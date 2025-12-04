import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './feedback.html',
  styleUrl: './feedback.scss',
})
export class FeedbackComponent {
  @Input() visible = false;

  // textos padrão (usados, por exemplo, ao finalizar no carrinho)
  @Input() title = 'Pedido Enviado';
  @Input() message =
    'O seu pedido foi enviado com sucesso!\nAcompanhe o status do pedido enviado ao restaurante.';

  @Output() closed = new EventEmitter<void>();

  close() {
    this.closed.emit();
  }
}

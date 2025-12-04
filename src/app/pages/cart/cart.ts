import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { CartService, CartItem } from '../../services/cart';
import { OrdersService } from '../../services/orders';
import { FeedbackComponent } from '../../components/feedback/feedback';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FeedbackComponent],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class CartComponent implements OnInit {
  items: CartItem[] = [];
  itemCount = 0;
  subtotal = 0;
  deliveryFee = 10.9;
  total = 0;

  showFeedback = false;
  private feedbackTimeout: any;

  // 🔹 flag de loading para o botão "Finalizar pedido"
  loading = false;

  constructor(
    private cartService: CartService,
    private router: Router,
    private ordersService: OrdersService
  ) {}

  ngOnInit(): void {
    this.cartService.items$.subscribe((items: CartItem[]) => {
      this.items = items;

      this.itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

      this.subtotal = items.reduce(
        (sum, i) => sum + i.dish.price * i.quantity,
        0
      );

      const fee = this.itemCount > 0 ? this.deliveryFee : 0;
      this.total = this.subtotal + fee;
    });
  }

  goBack() {
    this.router.navigate(['/']);
  }

  increase(item: CartItem) {
    this.cartService.addToCart(item.dish);
  }

  decrease(item: CartItem) {
    this.cartService.decreaseQuantity(item.dish);
  }

  remove(item: CartItem) {
    this.cartService.removeItem(item.dish);
  }

  async finishOrder() {
    // se não tem itens ou já está processando, não faz nada
    if (!this.items.length || this.loading) {
      return;
    }

    this.loading = true;

    try {
      await this.ordersService.createOrderFromCart(
        this.items,
        this.deliveryFee
      );

      this.cartService.clearCart();

      this.showFeedback = true;
      this.feedbackTimeout = setTimeout(() => {
        this.onFeedbackClosed();
      }, 5000);
    } catch (e) {
      console.error('Erro ao criar pedido: ', e);
    } finally {
      this.loading = false;
    }
  }

  onFeedbackClosed() {
    this.showFeedback = false;

    if (this.feedbackTimeout) {
      clearTimeout(this.feedbackTimeout);
      this.feedbackTimeout = null;
    }

    this.router.navigate(['/orders']);
  }
}

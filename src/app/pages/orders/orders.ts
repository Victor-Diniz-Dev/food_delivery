import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import { OrdersService, Order } from '../../services/orders';
import { CartService } from '../../services/cart';
import { Dish } from '../../services/dishes';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [
    CommonModule,   // *ngIf, *ngFor
    DecimalPipe,    // | number
    DatePipe        // | date
  ],
  templateUrl: './orders.html',
  styleUrls: ['./orders.scss'],
})
export class OrdersComponent implements OnInit {
  pending: Order[] = [];
  completed: Order[] = [];

  constructor(
    private ordersService: OrdersService,
    private cartService: CartService,
    private router: Router
  ) {}

  async ngOnInit() {
    // marca pedidos pending com mais de 1 minuto como delivered
    await this.ordersService.autoCompleteOldOrders(60_000);

    // escuta todos pedidos e separa pendentes / entregues
    this.ordersService.getAllOrders().subscribe((orders) => {
      this.pending = orders
        .filter((o) => o.status === 'pending')
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

      this.completed = orders
        .filter((o) => o.status === 'delivered')
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    });
  }

  getTotal(order: Order): number {
    return order.total ?? order.subtotal + order.deliveryFee;
  }

  /**
   * Refazer pedido:
   * - recria os itens no carrinho usando o CartService
   * - respeita a quantidade de cada item
   * - depois navega para a tela de carrinho
   */
  reorder(order: Order) {
    if (!order.items || order.items.length === 0) return;

    for (const it of order.items) {
      const dish: Dish = {
        id: it.dishId,
        name: it.name,
        description: '',      // não é usado no carrinho
        price: it.price,
        oldPrice: 0,
        discount: 0,
        category: 'pratos',   // precisa ser uma categoria válida
        imageUrl: it.imageUrl,
        timeMinutes: 0,
        rating: 0,
        time: 0,
        ingredients: [],
      };

      // addToCart(dish) aumenta em 1 a quantidade.
      // Chamamos N vezes para manter a quantidade original.
      for (let i = 0; i < it.quantity; i++) {
        this.cartService.addToCart(dish);
      }
    }

    this.router.navigate(['/cart']);
  }
}

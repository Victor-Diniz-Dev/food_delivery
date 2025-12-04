import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Dish } from './dishes';  // <--- AQUI É O CERTO, ./dishes (sem .service)

export interface CartItem {
  dish: Dish;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>([]);
  readonly items$ = this.itemsSubject.asObservable();

  private get items(): CartItem[] {
    return this.itemsSubject.value;
  }

  addToCart(dish: Dish): void {
    const items = [...this.items];
    const existing = items.find((i) => i.dish.id === dish.id);

    if (existing) {
      existing.quantity++;
    } else {
      items.push({ dish, quantity: 1 });
    }

    this.itemsSubject.next(items);
  }

  decreaseQuantity(dish: Dish): void {
    const items = [...this.items];
    const idx = items.findIndex((i) => i.dish.id === dish.id);
    if (idx === -1) return;

    if (items[idx].quantity > 1) {
      items[idx].quantity--;
    } else {
      items.splice(idx, 1);
    }

    this.itemsSubject.next(items);
  }

  removeItem(dish: Dish): void {
    const items = this.items.filter((i) => i.dish.id !== dish.id);
    this.itemsSubject.next(items);
  }

  clearCart(): void {
    this.itemsSubject.next([]);
  }
}

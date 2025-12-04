import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  doc,
  getDocs,
  updateDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export type OrderStatus = 'pending' | 'delivered';

export interface OrderItem {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string; // ISO string
}

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  constructor(private firestore: Firestore) {}

  // cria pedido a partir dos itens do carrinho
  async createOrderFromCart(items: any[], deliveryFee: number): Promise<void> {
    const subtotal = items.reduce(
      (sum: number, i: any) => sum + i.dish.price * i.quantity,
      0
    );
    const total = subtotal + (items.length > 0 ? deliveryFee : 0);

    const orderItems: OrderItem[] = items.map((i: any) => ({
      dishId: i.dish.id,
      name: i.dish.name,
      price: i.dish.price,
      quantity: i.quantity,
      imageUrl: i.dish.imageUrl,
    }));

    const order: Omit<Order, 'id'> = {
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const colRef = collection(this.firestore, 'orders');
    await addDoc(colRef, order);
  }

  // pega TODOS os pedidos em tempo real
  getAllOrders(): Observable<Order[]> {
    const colRef = collection(this.firestore, 'orders');
    return collectionData(colRef, { idField: 'id' }) as Observable<Order[]>;
  }

  /**
   * Marca como "delivered" todos os pedidos pendentes
   * criados há mais de thresholdMs milissegundos.
   * Ex: 60_000 = 1 minuto.
   */
  async autoCompleteOldOrders(thresholdMs = 60_000): Promise<void> {
    const colRef = collection(this.firestore, 'orders');
    const snap = await getDocs(colRef);

    const now = Date.now();
    const updates: Promise<void>[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data() as Order;

      if (data.status !== 'pending') return;

      const createdTime = new Date(data.createdAt).getTime();
      if (isNaN(createdTime)) return;

      const diff = now - createdTime;

      if (diff > thresholdMs) {
        const ref = doc(this.firestore, 'orders', docSnap.id);
        updates.push(
          updateDoc(ref, {
            status: 'delivered',
          })
        );
      }
    });

    await Promise.all(updates);
  }
}

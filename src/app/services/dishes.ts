import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  docData,
  setDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export interface Dish {
  id: string;                // "1", "2", "3" ...
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  discount?: number;         // 12, 10, 20...
  category: 'pratos' | 'massas' | 'pizzas' | 'sobremesas';
  imageUrl: string;          // ex: '/images/churrasco.jpg'
  timeMinutes: number;       // ex: 30
  rating: number;            // ex: 4.3
  time: number;           
  ingredients: string[];
}

@Injectable({ providedIn: 'root' })
export class DishesService {
  constructor(private firestore: Firestore) {}

  /** Lista todos os pratos */
  getDishes(): Observable<Dish[]> {
    const col = collection(this.firestore, 'dishes');
    return collectionData(col, { idField: 'id' }) as Observable<Dish[]>;
  }

  /** Busca um prato pelo ID */
  getDishById(id: string): Observable<Dish | undefined> {
    const ref = doc(this.firestore, 'dishes', id);
    return docData(ref, { idField: 'id' }) as Observable<Dish | undefined>;
  }

  /**
   * ⚠️ SEED – RODAR APENAS UMA VEZ
   * Chame esta função 1x (por exemplo no Home) para popular o Firestore,
   * depois COMENTE a chamada.
   */
  async seedDishes(): Promise<void> {
  const DISHES_SEED: Dish[] = [
    {
      id: '1',
      name: 'Churrasco com Legumes Grelhados',
      description:
        'Um prato robusto com carnes variadas grelhadas, acompanhadas de legumes tostados na brasa.',
      price: 28,
      oldPrice: 32,
      discount: 12,
      category: 'pratos',
      imageUrl: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=800",
      timeMinutes: 30,
      rating: 4.3,
      time: 30,
      ingredients: [
        '150g de picanha ou contra-filé',
        'Linguiça toscana',
        'Cebola',
        'Pimentão',
        'Abobrinha',
        'Sal grosso',
      ],
    },
    {
      id: '2',
      name: 'Pizza de Calabresa e Queijo',
      description:
        'Pizza clássica de calabresa com bastante queijo e massa fininha.',
      price: 18,
      oldPrice: 0,
      discount: 0,
      category: 'pizzas',
      imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2370&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      timeMinutes: 25,
      rating: 4.8,
      time: 30,
      ingredients: [
        'Massa de pizza artesanal',
        'Molho de tomate',
        'Calabresa fatiada',
        'Queijo muçarela',
        'Orégano',
      ],
    },
    {
      id: '3',
      name: 'Espaguete ao Molho de Tomate com Manjericão',
      description:
        'Espaguete clássico com molho de tomate fresco e folhas de manjericão.',
      price: 12,
      oldPrice: 0,
      discount: 0,
      category: 'massas',
      imageUrl: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800",
      timeMinutes: 45,
      rating: 4.5,
      time: 30,
      ingredients: [
        'Espaguete',
        'Molho de tomate',
        'Manjericão fresco',
        'Queijo ralado',
        'Alho',
      ],
    },
    {
      id: '4',
      name: 'Salada Verde Mediterrânea',
      description:
        'Salada fresca com folhas verdes, tomates, pepino e azeitonas.',
      price: 9,
      oldPrice: 10,
      discount: 10,
      category: 'pratos',
      imageUrl: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=800",
      timeMinutes: 10,
      rating: 4.0,
      time: 30,
      ingredients: [
        'Alface',
        'Tomate cereja',
        'Pepino',
        'Azeitonas',
        'Molho de azeite e limão',
      ],
    },
    {
      id: '5',
      name: 'Sushi Variado',
      description:
        'Porção de sushi fresco com seleção especial do chef.',
      price: 32,
      oldPrice: 40,
      discount: 20,
      category: 'pratos',
      imageUrl: "https://images.unsplash.com/photo-1546069901-eacef0df6022?w=800",
      timeMinutes: 40,
      rating: 3.8,
      time: 30,
      ingredients: [
        'Arroz para sushi',
        'Alga nori',
        'Peixe fresco',
        'Cream cheese',
        'Gergelim',
      ],
    },
    {
      id: '6',
      name: 'Bolo de Chocolate com Sorvete de Baunilha',
      description:
        'Bolo de chocolate quente servido com bola de sorvete de baunilha.',
      price: 14,
      oldPrice: 15.56,
      discount: 10,
      category: 'sobremesas',
      imageUrl: "https://plus.unsplash.com/premium_photo-1667546202654-e7574a20872c?q=80&w=2373&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      timeMinutes: 20,
      rating: 5.0,
      time: 12,
      ingredients: [
        'Bolo de chocolate',
        'Sorvete de baunilha',
        'Calda de chocolate',
        'Granulado',
      ],
    },
  ];

    for (const dish of DISHES_SEED) {
      const ref = doc(this.firestore, 'dishes', dish.id);
      await setDoc(ref, dish);
    }

    console.log('✅ Seed de pratos concluído!');
  }
}

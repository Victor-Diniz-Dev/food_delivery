import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';

import { DishesService, Dish } from '../../services/dishes';
import { FavoritesService } from '../../services/favorites';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  animations: [
    trigger('fadeList', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(8px)' }),
        animate(
          '200ms ease-out',
          style({ opacity: 1, transform: 'translateY(0)' }),
        ),
      ]),
      transition(':leave', [
        animate(
          '150ms ease-in',
          style({ opacity: 0, transform: 'translateY(-4px)' }),
        ),
      ]),
    ]),
  ],
})
export class HomeComponent implements OnInit {
  categories = [
    { key: 'all', label: 'Todos' },
    { key: 'pratos', label: 'Pratos' },
    { key: 'massas', label: 'Massas' },
    { key: 'pizzas', label: 'Pizzas' },
    { key: 'sobremesas', label: 'Sobremesas' },
  ];

  activeCategory = 'all';
  searchTerm = '';

  dishes: Dish[] = [];
  filteredDishes: Dish[] = [];

  favoriteIds = new Set<string>();

  loading = true;

  constructor(
    private dishesService: DishesService,
    private favoritesService: FavoritesService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    /**
     * ⚠️ SEED – RODAR APENAS UMA VEZ
     * 1. DESCOMENTE a linha abaixo
     * 2. Abra o app → ele vai popular o Firestore
     * 3. Depois COMENTE novamente
     */

    this.dishesService.seedDishes();  // ← DESCOMENTAR PARA POPULAR O FIRESTORE

    // carrega pratos
    this.dishesService.getDishes().subscribe({
      next: (dishes) => {
        this.dishes = dishes;
        this.loading = false;
        this.applyFilters();
      },
      error: (err) => {
        console.error('Erro ao carregar pratos', err);
        this.loading = false;
      },
    });

    // sincroniza favoritos
    this.favoritesService.getFavoriteIds().subscribe((ids) => {
      this.favoriteIds = new Set(ids);
    });
  }

  setCategory(key: string) {
    if (this.activeCategory === key) return;
    this.activeCategory = key;
    this.applyFilters();
  }

  onSearchTermChange() {
    this.applyFilters();
  }

  private applyFilters() {
    const term = this.searchTerm.trim().toLowerCase();

    this.filteredDishes = this.dishes.filter((dish) => {
      const matchesCategory =
        this.activeCategory === 'all' || dish.category === this.activeCategory;

      const matchesSearch =
        !term ||
        dish.name.toLowerCase().includes(term) ||
        (dish.description || '').toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }

  isFavorite(dish: Dish): boolean {
    return this.favoriteIds.has(dish.id);
  }

  toggleFavorite(dish: Dish, event: MouseEvent) {
    event.stopPropagation();
    this.favoritesService.toggleFavorite(dish.id);
  }

  openDish(dish: Dish) {
    this.router.navigate(['/dish', dish.id]);
  }
}

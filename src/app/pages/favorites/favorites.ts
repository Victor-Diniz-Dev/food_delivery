import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { FavoritesService } from '../../services/favorites';
import { Dish } from '../../services/dishes';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './favorites.html',
  styleUrls: ['./favorites.scss'],
})
export class FavoritesComponent implements OnInit {
  favorites: Dish[] = [];
  loading = true;

  constructor(
    private favoritesService: FavoritesService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.favoritesService.getFavorites().subscribe((list) => {
      this.favorites = list;
      this.loading = false;
    });
  }

  openDish(dish: Dish) {
    this.router.navigate(['/dish', dish.id]);
  }

  toggleFavorite(dish: Dish, event: MouseEvent) {
    event.stopPropagation();
    this.favoritesService.toggleFavorite(dish.id);
  }
}

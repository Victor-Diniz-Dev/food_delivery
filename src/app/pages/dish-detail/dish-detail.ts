import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DishesService, Dish } from '../../services/dishes';
import { CartService } from '../../services/cart';
import { FavoritesService } from '../../services/favorites';
import { FeedbackComponent } from '../../components/feedback/feedback';

@Component({
  selector: 'app-dish-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FeedbackComponent],
  templateUrl: './dish-detail.html',
  styleUrl: './dish-detail.scss',
})
export class DishDetailComponent implements OnInit {
  dish?: Dish;
  loading = true;
  quantity = 1;

  showFeedback = false;
  private feedbackTimeout: any;

  constructor(
    private route: ActivatedRoute,
    private dishesService: DishesService,
    private cartService: CartService,
    private router: Router,
    private favoritesService: FavoritesService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.dishesService.getDishById(id).subscribe((dish) => {
        this.dish = dish;
        this.loading = false;
      });
    } else {
      this.loading = false;
    }
  }

  get total(): number {
    if (!this.dish) return 0;
    return this.dish.price * this.quantity;
  }

  increase() {
    this.quantity++;
  }

  decrease() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart() {
    if (!this.dish) return;
    for (let i = 0; i < this.quantity; i++) {
      this.cartService.addToCart(this.dish);
    }

    this.showFeedback = true;
    this.feedbackTimeout = setTimeout(() => {
      this.onFeedbackClosed();
    }, 5000);
  }

  onFeedbackClosed() {
    this.showFeedback = false;
    if (this.feedbackTimeout) {
      clearTimeout(this.feedbackTimeout);
      this.feedbackTimeout = null;
    }
    this.router.navigate(['/']);
  }

  goBack() {
    this.router.navigate(['/']);
  }

  isFavorite(): boolean {
    if (!this.dish) return false;
    return this.favoritesService.isFavoriteSync(this.dish.id);
  }


  toggleFavorite() {
    if (!this.dish) return;
    this.favoritesService.toggleFavorite(this.dish.id);
  }
}

import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { DishDetailComponent } from './pages/dish-detail/dish-detail';
import { CartComponent } from './pages/cart/cart';
import { OrdersComponent } from './pages/orders/orders';
import { FavoritesComponent } from './pages/favorites/favorites';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'dish/:id', component: DishDetailComponent },
  { path: 'cart', component: CartComponent },
  { path: 'orders', component: OrdersComponent },
  { path: 'favorites', component: FavoritesComponent },
];

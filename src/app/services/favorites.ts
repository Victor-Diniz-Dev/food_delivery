import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { DishesService, Dish } from './dishes';

/**
 * FavoritesService
 * - guarda somente os IDs dos pratos favoritos
 * - salva em localStorage
 * - Option A: limpa automaticamente favoritos de pratos que não existem mais
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private favoriteIds$ = new BehaviorSubject<string[]>(this.loadInitial());

  constructor(private dishesService: DishesService) {
    // Option A: sempre que a lista de pratos mudar, limpamos ids inválidos
    this.dishesService.getDishes().subscribe((dishes) => {
      const valid = new Set(dishes.map((d) => d.id));
      const current = this.favoriteIds$.value;
      const cleaned = current.filter((id) => valid.has(id));

      if (cleaned.length !== current.length) {
        this.favoriteIds$.next(cleaned);
        this.save(cleaned);
      }
    });
  }

  private loadInitial(): string[] {
    try {
      const raw = localStorage.getItem('favorites');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((x) => typeof x === 'string');
      }
      return [];
    } catch {
      return [];
    }
  }

  private save(list: string[]) {
    localStorage.setItem('favorites', JSON.stringify(list));
  }

  /** usado pela Home pra manter um Set<string> em memória */
  getFavoriteIds(): Observable<string[]> {
    return this.favoriteIds$.asObservable();
  }

  /** usado pela tela de Favoritos */
  getFavorites(): Observable<Dish[]> {
    return combineLatest([
      this.dishesService.getDishes(),
      this.favoriteIds$.asObservable(),
    ]).pipe(
      map(([dishes, ids]) => dishes.filter((d) => ids.includes(d.id))),
    );
  }

  isFavorite(id: string): Observable<boolean> {
    return this.favoriteIds$.pipe(map((list) => list.includes(id)));
  }

  /** versão síncrona, útil no detalhe */
  isFavoriteSync(id: string): boolean {
    return this.favoriteIds$.value.includes(id);
  }

  toggleFavorite(id: string) {
    const current = this.favoriteIds$.value;
    const exists = current.includes(id);
    const updated = exists
      ? current.filter((x) => x !== id)
      : [...current, id];

    this.favoriteIds$.next(updated);
    this.save(updated);
  }
}

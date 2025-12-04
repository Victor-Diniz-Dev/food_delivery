import { Component } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { NgIf } from '@angular/common';
import { filter } from 'rxjs/operators';
import { BottomNavComponent } from './components/bottom-nav/bottom-nav';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, BottomNavComponent, NgIf],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
})
export class AppComponent {
  showBottomNav = true;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((event) => {
        const url = event.urlAfterRedirects || event.url;

        // 🔴 AQUI é o segredo:
        // esconde a bottom-nav em telas de detalhe do prato (/dish/:id)
        // se tiver outras telas sem nav, é só adicionar mais condições.
        this.showBottomNav = !url.startsWith('/dish/');
      });
  }
}

import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="app-shell" *ngIf="authService.isLoggedIn(); else loginView">
      <aside class="sidebar">
        <div class="logo">
          <span class="logo-icon">⬡</span>
          <span class="logo-text">Analytics</span>
        </div>
        <nav class="nav-links">
          <a routerLink="/dashboard" routerLinkActive="active">
            <span class="icon">▦</span> Dashboard
          </a>
          <a routerLink="/orders" routerLinkActive="active">
            <span class="icon">◈</span> Orders
          </a>
          <a routerLink="/products" routerLinkActive="active">
            <span class="icon">◉</span> Products
          </a>
          <a routerLink="/customers" routerLinkActive="active">
            <span class="icon">◎</span> Customers
          </a>
        </nav>
        <button class="logout-btn" (click)="logout()">Sign out</button>
      </aside>
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
    <ng-template #loginView>
      <router-outlet />
    </ng-template>
  `,
  styles: [`
    .app-shell { display: flex; height: 100vh; background: #0f1117; }
    .sidebar {
      width: 220px; background: #161b27; border-right: 1px solid #1f2937;
      display: flex; flex-direction: column; padding: 24px 16px; flex-shrink: 0;
    }
    .logo { display: flex; align-items: center; gap: 10px; margin-bottom: 36px; }
    .logo-icon { font-size: 22px; color: #6366f1; }
    .logo-text { font-size: 18px; font-weight: 700; color: #e2e8f0; letter-spacing: -0.5px; }
    .nav-links { display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .nav-links a {
      display: flex; align-items: center; gap: 10px; padding: 10px 12px;
      border-radius: 8px; color: #94a3b8; text-decoration: none;
      font-size: 14px; font-weight: 500; transition: all 0.15s;
    }
    .nav-links a:hover { background: #1e2535; color: #e2e8f0; }
    .nav-links a.active { background: #1e1f4e; color: #818cf8; }
    .icon { font-size: 16px; }
    .logout-btn {
      background: none; border: 1px solid #1f2937; color: #64748b;
      padding: 10px; border-radius: 8px; cursor: pointer; font-size: 13px;
      transition: all 0.15s;
    }
    .logout-btn:hover { border-color: #374151; color: #94a3b8; }
    .main-content { flex: 1; overflow-y: auto; padding: 32px; }
  `]
})
export class AppComponent implements OnInit {
  constructor(public authService: AuthService, private router: Router) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) this.router.navigate(['/login']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

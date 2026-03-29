import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrap">
      <div class="login-card">
        <div class="brand">⬡ Analytics Platform</div>
        <h2>Sign in</h2>
        <p class="hint">Default: <code>admin@demo.com</code> / <code>admin1234</code></p>
        <div class="field">
          <label>Email</label>
          <input type="email" [(ngModel)]="email" placeholder="you@example.com" (keyup.enter)="login()">
        </div>
        <div class="field">
          <label>Password</label>
          <input type="password" [(ngModel)]="password" placeholder="••••••••" (keyup.enter)="login()">
        </div>
        <div class="error" *ngIf="error">{{ error }}</div>
        <button class="btn-primary" (click)="login()" [disabled]="loading">
          {{ loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .login-wrap {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: #0f1117;
    }
    .login-card {
      background: #161b27; border: 1px solid #1f2937; border-radius: 16px;
      padding: 40px; width: 380px;
    }
    .brand { color: #6366f1; font-size: 18px; font-weight: 700; margin-bottom: 24px; }
    h2 { color: #e2e8f0; font-size: 24px; margin: 0 0 8px; }
    .hint { color: #4b5563; font-size: 13px; margin-bottom: 28px; }
    code { background: #1f2937; padding: 2px 6px; border-radius: 4px; color: #818cf8; }
    .field { margin-bottom: 16px; }
    label { display: block; color: #94a3b8; font-size: 13px; margin-bottom: 6px; }
    input {
      width: 100%; padding: 10px 12px; background: #0f1117; border: 1px solid #1f2937;
      border-radius: 8px; color: #e2e8f0; font-size: 14px; box-sizing: border-box;
      transition: border-color 0.15s;
    }
    input:focus { outline: none; border-color: #6366f1; }
    .error { color: #f87171; font-size: 13px; margin-bottom: 12px; }
    .btn-primary {
      width: 100%; padding: 12px; background: #6366f1; color: #fff;
      border: none; border-radius: 8px; font-size: 15px; font-weight: 600;
      cursor: pointer; transition: background 0.15s;
    }
    .btn-primary:hover:not(:disabled) { background: #4f46e5; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.error = '';
    this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => {
        this.error = 'Invalid credentials. Please try again.';
        this.loading = false;
      }
    });
  }
}

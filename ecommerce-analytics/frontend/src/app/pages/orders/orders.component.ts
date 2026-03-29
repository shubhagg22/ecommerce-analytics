import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Orders</h1>
      <div class="filters">
        <select [(ngModel)]="statusFilter" (change)="load()">
          <option value="">All statuses</option>
          <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
        </select>
      </div>
      <div class="table-card">
        <table>
          <thead><tr><th>#</th><th>Customer</th><th>Status</th><th>Amount</th><th>Date</th></tr></thead>
          <tbody>
            <tr *ngFor="let o of orders">
              <td>#{{ o.id }}</td>
              <td>{{ o.customer_name }}</td>
              <td><span class="pill" [class]="'s-' + o.status">{{ o.status }}</span></td>
              <td>₹{{ o.total_amount | number:'1.2-2' }}</td>
              <td>{{ o.created_at | date:'dd MMM yyyy' }}</td>
            </tr>
          </tbody>
        </table>
        <div class="pagination">
          <button (click)="prev()" [disabled]="page === 1">← Prev</button>
          <span>Page {{ page }}</span>
          <button (click)="next()" [disabled]="!hasNext">Next →</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    h1 { font-size: 26px; font-weight: 700; color: #f1f5f9; margin-bottom: 20px; }
    .filters { margin-bottom: 16px; }
    select {
      background: #161b27; border: 1px solid #1f2937; color: #94a3b8;
      padding: 8px 12px; border-radius: 8px; font-size: 13px;
    }
    .table-card { background: #161b27; border: 1px solid #1f2937; border-radius: 12px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { color: #475569; font-weight: 600; padding: 12px 16px; border-bottom: 1px solid #1f2937; text-align: left; }
    td { padding: 12px 16px; color: #cbd5e1; border-bottom: 1px solid #111827; }
    .pill { font-size: 11px; padding: 3px 10px; border-radius: 99px; font-weight: 600; }
    .s-delivered { background: #052e16; color: #4ade80; }
    .s-pending { background: #1c1917; color: #a8a29e; }
    .s-processing { background: #0c1a2e; color: #60a5fa; }
    .s-shipped { background: #1a1040; color: #a78bfa; }
    .s-cancelled { background: #1c0505; color: #f87171; }
    .pagination { display: flex; align-items: center; gap: 16px; padding: 16px; }
    button {
      background: #1f2937; border: 1px solid #374151; color: #94a3b8;
      padding: 6px 14px; border-radius: 6px; cursor: pointer; font-size: 13px;
    }
    button:disabled { opacity: 0.4; cursor: not-allowed; }
    span { color: #64748b; font-size: 13px; }
  `]
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];
  page = 1;
  hasNext = false;
  statusFilter = '';
  statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  constructor(private api: AnalyticsService) {}

  ngOnInit() { this.load(); }

  load() {
    this.api.getOrders(this.page, this.statusFilter).subscribe(res => {
      this.orders = res.results || res;
      this.hasNext = !!res.next;
    });
  }
  prev() { if (this.page > 1) { this.page--; this.load(); } }
  next() { this.page++; this.load(); }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>Products</h1>
      <div class="table-card">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of products">
              <td>{{ p.name }}</td>
              <td>{{ p.category_name }}</td>
              <td>₹{{ p.price | number:'1.2-2' }}</td>
              <td [class.low]="p.stock < 10">{{ p.stock }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    h1 { font-size: 26px; font-weight: 700; color: #f1f5f9; margin-bottom: 20px; }
    .table-card { background: #161b27; border: 1px solid #1f2937; border-radius: 12px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { color: #475569; font-weight: 600; padding: 12px 16px; border-bottom: 1px solid #1f2937; text-align: left; }
    td { padding: 12px 16px; color: #cbd5e1; border-bottom: 1px solid #111827; }
    .low { color: #f87171; font-weight: 600; }
  `]
})
export class ProductsComponent implements OnInit {
  products: any[] = [];
  constructor(private api: AnalyticsService) {}
  ngOnInit() {
    this.api.getProducts().subscribe(res => this.products = res.results || res);
  }
}

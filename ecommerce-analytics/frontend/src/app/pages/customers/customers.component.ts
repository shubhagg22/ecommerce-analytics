import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>Customers</h1>
      <div class="table-card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>City</th><th>Joined</th></tr></thead>
          <tbody>
            <tr *ngFor="let c of customers">
              <td>{{ c.name }}</td>
              <td>{{ c.email }}</td>
              <td>{{ c.city }}</td>
              <td>{{ c.joined_at | date:'dd MMM yyyy' }}</td>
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
  `]
})
export class CustomersComponent implements OnInit {
  customers: any[] = [];
  constructor(private api: AnalyticsService) {}
  ngOnInit() {
    this.api.getCustomers().subscribe(res => this.customers = res.results || res);
  }
}

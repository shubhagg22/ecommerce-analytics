import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { Subscription } from 'rxjs';
import { AnalyticsService } from '../../services/analytics.service';
import { WebSocketService } from '../../services/websocket.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Dashboard</h1>
        <span class="live-badge" [class.pulsing]="liveOrders.length > 0">● LIVE</span>
      </div>

      <div class="kpi-grid" *ngIf="kpis">
        <div class="kpi-card" *ngFor="let k of kpiList">
          <div class="kpi-label">{{ k.label }}</div>
          <div class="kpi-value">{{ k.prefix }}{{ k.value | number:'1.0-0' }}</div>
          <div class="kpi-change" [class.positive]="k.change >= 0" [class.negative]="k.change < 0">
            {{ k.change >= 0 ? '▲' : '▼' }} {{ k.change | number:'1.1-1' }}% vs last 30d
          </div>
        </div>
      </div>
      <div class="kpi-grid loading" *ngIf="!kpis">
        <div class="kpi-card skeleton" *ngFor="let i of [1,2,3,4]"></div>
      </div>

      <div class="charts-row">
        <div class="chart-card wide">
          <div class="chart-title">Revenue — last 30 days</div>
          <canvas baseChart
            [data]="revenueChartData"
            [options]="lineOptions"
            type="line">
          </canvas>
        </div>
        <div class="chart-card">
          <div class="chart-title">Order status</div>
          <canvas baseChart
            [data]="statusChartData"
            [options]="doughnutOptions"
            type="doughnut">
          </canvas>
        </div>
      </div>

      <div class="chart-card full">
        <div class="chart-title">Top products by revenue</div>
        <div style="height:220px">
          <canvas baseChart
            [data]="productsChartData"
            [options]="barOptions"
            type="bar">
          </canvas>
        </div>
      </div>

      <div class="chart-card full">
        <div class="chart-title">
          Live order feed
          <span class="badge">{{ liveOrders.length }}</span>
        </div>
        <table class="orders-table">
          <thead>
            <tr><th>#</th><th>Customer</th><th>Status</th><th>Amount</th><th>Time</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let o of liveOrders" [class.new-row]="o._new">
              <td>#{{ o.id }}</td>
              <td>{{ o.customer }}</td>
              <td><span class="status-pill" [ngClass]="'status-' + o.status">{{ o.status }}</span></td>
              <td>₹{{ o.amount | number:'1.2-2' }}</td>
              <td>{{ o.created_at | date:'HH:mm, dd MMM' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page { color: #e2e8f0; }
    .page-header { display:flex; align-items:center; gap:16px; margin-bottom:28px; }
    h1 { font-size:26px; font-weight:700; color:#f1f5f9; margin:0; }
    .live-badge { font-size:11px; font-weight:700; color:#4ade80; background:#052e16; padding:4px 10px; border-radius:99px; letter-spacing:1px; }
    .live-badge.pulsing { animation:pulse 1.5s ease-in-out infinite; }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }

    .kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:24px; }
    .kpi-card { background:#161b27; border:1px solid #1f2937; border-radius:12px; padding:20px; }
    .kpi-card.skeleton { height:96px; animation:shimmer 1.5s infinite; }
    @keyframes shimmer { 0%,100%{opacity:.4} 50%{opacity:.7} }
    .kpi-label { font-size:12px; color:#64748b; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px; }
    .kpi-value { font-size:28px; font-weight:700; color:#f1f5f9; margin-bottom:6px; }
    .kpi-change { font-size:12px; }
    .positive { color:#4ade80; } .negative { color:#f87171; }

    .charts-row { display:grid; grid-template-columns:2fr 1fr; gap:16px; margin-bottom:16px; }
    .chart-card { background:#161b27; border:1px solid #1f2937; border-radius:12px; padding:20px; margin-bottom:16px; }
    .chart-card.full { margin-bottom:16px; }
    .chart-title { font-size:14px; font-weight:600; color:#94a3b8; margin-bottom:16px; display:flex; align-items:center; gap:10px; }
    .badge { background:#1e1f4e; color:#818cf8; font-size:11px; padding:2px 8px; border-radius:99px; }

    .orders-table { width:100%; border-collapse:collapse; font-size:13px; }
    th { color:#475569; font-weight:600; text-align:left; padding:8px 12px; border-bottom:1px solid #1f2937; }
    td { padding:10px 12px; border-bottom:1px solid #111827; color:#cbd5e1; }
    tr.new-row td { animation:fadeIn .6s ease; }
    @keyframes fadeIn { from{background:#14532d} to{background:transparent} }

    .status-pill { font-size:11px; padding:3px 10px; border-radius:99px; font-weight:600; }
    .status-delivered { background:#052e16; color:#4ade80; }
    .status-pending   { background:#1c1917; color:#a8a29e; }
    .status-processing{ background:#0c1a2e; color:#60a5fa; }
    .status-shipped   { background:#1a1040; color:#a78bfa; }
    .status-cancelled { background:#1c0505; color:#f87171; }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  kpis: any = null;
  kpiList: any[] = [];
  liveOrders: any[] = [];
  private wsSub!: Subscription;

  revenueChartData: ChartData<'line'>    = { labels: [], datasets: [] };
  statusChartData:  ChartData<'doughnut'>= { labels: [], datasets: [] };
  productsChartData:ChartData<'bar'>     = { labels: [], datasets: [] };

  lineOptions: ChartConfiguration['options'] = {
    responsive: true, maintainAspectRatio: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#475569', maxTicksLimit: 10 }, grid: { color: '#1f2937' } },
      y: { ticks: { color: '#475569' },                    grid: { color: '#1f2937' } },
    },
  };
  doughnutOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: { legend: { labels: { color: '#94a3b8' } } },
  };
  barOptions: ChartConfiguration['options'] = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#475569' }, grid: { color: '#1f2937' } },
      y: { ticks: { color: '#475569' }, grid: { color: '#1f2937' } },
    },
  };

  constructor(private api: AnalyticsService, private ws: WebSocketService) {}

  ngOnInit() {
    this.loadKPIs();
    this.loadRevenue();
    this.loadStatus();
    this.loadTopProducts();
    this.loadRecentOrders();
    this.ws.connect();
    this.wsSub = this.ws.messages$.subscribe(order => {
      this.liveOrders = [{ ...order, _new: true }, ...this.liveOrders.slice(0, 19)];
    });
  }

  ngOnDestroy() { this.wsSub?.unsubscribe(); this.ws.disconnect(); }

  loadKPIs() {
    this.api.getKPIs().subscribe(data => {
      this.kpis = data;
      this.kpiList = [
        { label: 'Revenue (30d)',    prefix: '₹', value: data.revenue.value,          change: data.revenue.change },
        { label: 'Orders (30d)',     prefix: '',  value: data.orders.value,            change: data.orders.change },
        { label: 'New customers',   prefix: '',  value: data.customers.value,          change: data.customers.change },
        { label: 'Avg order value', prefix: '₹', value: data.avg_order_value.value,   change: 0 },
      ];
    });
  }

  loadRevenue() {
    this.api.getRevenue('daily', 30).subscribe(data => {
      this.revenueChartData = {
        labels: data.map(d => d.date),
        datasets: [{
          data: data.map(d => d.revenue),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.12)',
          tension: 0.4, fill: true,
          pointBackgroundColor: '#6366f1',
          pointRadius: 3,
        }],
      };
    });
  }

  loadStatus() {
    this.api.getOrderStatus().subscribe(data => {
      this.statusChartData = {
        labels: data.map(d => d.status),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: ['#6366f1','#22d3ee','#a78bfa','#4ade80','#f87171'],
          borderWidth: 0,
        }],
      };
    });
  }

  loadTopProducts() {
    this.api.getTopProducts(8).subscribe(data => {
      this.productsChartData = {
        labels: data.map(d => d.name.length > 22 ? d.name.slice(0, 22) + '…' : d.name),
        datasets: [{
          data: data.map(d => d.total_revenue),
          backgroundColor: '#6366f1',
          hoverBackgroundColor: '#4f46e5',
          borderRadius: 6,
        }],
      };
    });
  }

  loadRecentOrders() {
    this.api.getRecentOrders().subscribe(orders => {
      this.liveOrders = orders;
    });
  }
}

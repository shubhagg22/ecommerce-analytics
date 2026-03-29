import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private base = `${environment.apiUrl}/api`;

  constructor(private http: HttpClient) {}

  getKPIs() {
    return this.http.get<any>(`${this.base}/analytics/kpi/`);
  }

  getRevenue(period = 'daily', days = 30) {
    const params = new HttpParams().set('period', period).set('days', days);
    return this.http.get<any[]>(`${this.base}/analytics/revenue/`, { params });
  }

  getTopProducts(limit = 8) {
    const params = new HttpParams().set('limit', limit);
    return this.http.get<any[]>(`${this.base}/analytics/top-products/`, { params });
  }

  getOrderStatus() {
    return this.http.get<any[]>(`${this.base}/analytics/order-status/`);
  }

  getRecentOrders() {
    return this.http.get<any[]>(`${this.base}/analytics/recent-orders/`);
  }

  getOrders(page = 1, status = '') {
    let params = new HttpParams().set('page', page);
    if (status) params = params.set('status', status);
    return this.http.get<any>(`${this.base}/orders/orders/`, { params });
  }

  getProducts(page = 1) {
    return this.http.get<any>(`${this.base}/orders/products/?page=${page}`);
  }

  getCustomers(page = 1) {
    return this.http.get<any>(`${this.base}/orders/customers/?page=${page}`);
  }
}

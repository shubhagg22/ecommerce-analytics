import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private socket: WebSocket | null = null;
  public messages$ = new Subject<any>();

  connect() {
    this.socket = new WebSocket(`${environment.wsUrl}/ws/orders/`);
    this.socket.onmessage = (event) => {
      this.messages$.next(JSON.parse(event.data));
    };
    this.socket.onerror = (err) => console.error('WS error', err);
    this.socket.onclose = () => {
      setTimeout(() => this.connect(), 3000);
    };
  }

  disconnect() {
    this.socket?.close();
  }
}

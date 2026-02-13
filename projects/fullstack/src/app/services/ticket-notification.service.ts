// import { Injectable } from '@angular/core';
// import SockJS from 'sockjs-client/dist/sockjs';
// import { Client, Stomp } from '@stomp/stompjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class TicketNotificationService {
//   private stompClient: Client | null = null;

//   connect() {
//     if (this.stompClient && this.stompClient.connected) return;

//     this.stompClient = Stomp.over(() => new SockJS('http://localhost:8080/ws'));

//     this.stompClient.onConnect = () => {
//       console.log("✅ Connected to WebSocket");
//       // ✅ Subscribe to admin notification topic
//       this.stompClient?.subscribe('/topic/adminNotifications', (msg) => {
//         if (msg.body) {
//           console.log("msg===="+msg)
//           console.log("msg=body===="+msg.body)
//           const notification = JSON.parse(msg.body);
//           alert('🔔 ' + notification.message); // 👈 POPUP here
//         }
//       });
//     };

//     this.stompClient.activate();
//   }

//   disconnect() {
//     if (this.stompClient && this.stompClient.active) {
//       this.stompClient.deactivate();
//     }
//   }
// }













// src/app/services/ticket-notification.service.ts
import { Injectable } from '@angular/core';
import SockJS from 'sockjs-client/dist/sockjs';
import { Client, Stomp } from '@stomp/stompjs';
import { ToastrService } from 'ngx-toastr';

export interface NotificationContext {
  role: 'ADMIN' | 'CUSTOMER' | 'CSR';
  userId?: number | string; // customerId (for CUSTOMER)
  csrId?: number | string;  // csrId (for CSR)
}

@Injectable({ providedIn: 'root' })
export class TicketNotificationService {
  private stompClient: Client | null = null;
  private connected = false;

  constructor(private toastr: ToastrService) {}

  connect(ctx: NotificationContext) {
    if (this.connected) return;

    this.stompClient = Stomp.over(() => new SockJS('http://localhost:8080/ws'));
    // Optional: comment next line to see STOMP debug logs
    this.stompClient.debug = () => {};

    this.stompClient.onConnect = () => {
      this.connected = true;
      console.log('✅ WebSocket connected');

      // ADMIN → broadcast topic
      if (ctx.role === 'ADMIN') {
        this.stompClient?.subscribe('/topic/admin', (msg) => this.handle(msg.body, 'Admin'));
      }

      // CUSTOMER → only own userId
      if (ctx.role === 'CUSTOMER' && ctx.userId != null) {
        this.stompClient?.subscribe(`/topic/customer/${ctx.userId}`, (msg) => this.handle(msg.body, 'Customer'));
      }

      // CSR → only own csrId
      if (ctx.role === 'CSR' && ctx.csrId != null) {
        this.stompClient?.subscribe(`/topic/csr/${ctx.csrId}`, (msg) => this.handle(msg.body, 'CSR'));
      }
    };

    this.stompClient.onStompError = (frame) => {
      console.error('❌ Broker error', frame);
    };

    this.stompClient.onWebSocketClose = () => {
      this.connected = false;
      console.warn('🔌 WebSocket closed');
    };

    this.stompClient.activate();
  }

  private handle(raw: string, who: string) {
    try {
      const payload = JSON.parse(raw);
      const title = `🔔 ${who}`;
      const message = payload?.message || 'New notification';

      // Popup: Toastr (nicest) — ya alert chaho to uncomment:
      this.toastr.info(message, title, { timeOut: 4000 });
      alert(`${title}: ${message}`);
      console.log(`${title}:`, payload);
    } catch (e) {
      console.error('Parse error:', raw);
    }
  }

  disconnect() {
    if (this.stompClient?.active) {
      this.stompClient.deactivate();
    }
    this.connected = false;
  }
}

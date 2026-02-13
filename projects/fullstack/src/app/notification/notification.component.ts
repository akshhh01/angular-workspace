// import { Component, OnInit, OnDestroy } from '@angular/core';
// import { TicketNotificationService } from '../services/ticket-notification.service';

// @Component({
//   selector: 'app-notification',
//   templateUrl: './notification.component.html',
//   styleUrls: ['./notification.component.css']
// })
// export class NotificationComponent implements OnInit, OnDestroy {

//   constructor(private ticketNotificationService: TicketNotificationService) {}

//   ngOnInit(): void {
//     console.log('🔔 NotificationComponent loaded');
//     this.ticketNotificationService.connect();
//   }

//   ngOnDestroy(): void {
//     this.ticketNotificationService.disconnect();
//   }
// }





// src/app/notification/notification.component.ts
import { Component, OnDestroy, OnInit } from '@angular/core';
import { TicketNotificationService } from '../services/ticket-notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  template: `<!-- background component; UI not required -->
    <ng-content></ng-content>
  `,
})
export class NotificationComponent implements OnInit, OnDestroy {

  constructor(private notif: TicketNotificationService) {}

  ngOnInit(): void {
    console.log('🔔 NotificationComponent loaded');

    const userRaw = localStorage.getItem('user');
    const user = userRaw ? JSON.parse(userRaw) : null;

    if (!user) return;

    if (user.role === 'ADMIN') {
      this.notif.connect({ role: 'ADMIN' });
    } else if (user.role === 'CUSTOMER') {
      this.notif.connect({ role: 'CUSTOMER', userId: user.id });
    } else if (user.role === 'CSR') {
      // Kuch setups me CSR ka id user.id hi hota, warna user.csrId rakho
      const csrId = user.csrId ?? user.id;
      this.notif.connect({ role: 'CSR', csrId });
    }
  }

  ngOnDestroy(): void {
    this.notif.disconnect();
  }
}

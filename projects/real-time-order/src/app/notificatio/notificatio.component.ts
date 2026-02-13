import { Component, OnInit, OnDestroy } from '@angular/core';
import { User } from '../interfaces/user';
import { UserService } from '../services/user-service';
import { NotificationService } from '../services/notification-service.service';

@Component({
  selector: 'app-notification',
  template: ''
})
export class NotificationComponent implements OnInit, OnDestroy {
  currentUser?: User;

  constructor(
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.userService.getMe().subscribe({
      next: (data) => {
        this.currentUser = data;
        if (!this.currentUser?.id) return;

        const key = this.currentUser.role === 'ADMIN'
          ? 'admin'
          : this.currentUser.id.toString();

        this.notificationService.subscribe(key);
      },
      error: (err) => console.error('User fetch failed:', err)
    });
  }

  ngOnDestroy() {
    this.notificationService.close();
  }
}

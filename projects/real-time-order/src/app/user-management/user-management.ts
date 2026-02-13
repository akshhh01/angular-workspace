import { Component, OnInit } from '@angular/core';
import { User } from '../interfaces/user';
import { UserService } from '../services/user-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../services/notification-service.service';
import { Subscription } from 'rxjs';
import { Order } from '../interfaces/order';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrls: ['./user-management.css']
})
export class UserManagement implements OnInit {

  allUser: User[] = [];
  paginatedUsers: User[] = [];

  currentPage = 1;
  pageSize = 5;
  totalPages = 0;

  constructor(private serv: UserService,    private notificationService : NotificationService
) {}
    sseSub?: Subscription;
// refId : any;
//   refIdSub: any;

  ngOnInit(): void {

  //  this.refIdSub = this.notificationService.refIdChanged.subscribe((id: any) => {
  //     console.log('🔥 RefId Changed Event Received →', id);
  //     if(id != undefined || id != null)
  //     this.getAllUsers(); // or getAllOrders()
  //   });
// console.log('23456789   - ' + this.refIdSub)


        this.getAllUsers();
    this.sseSub = this.notificationService.notifications$.subscribe((list) => {
        this.getAllUsers();
  });
  }

  getAllUsers() {
    this.serv.getAllUser().subscribe({
      next: (data: User[]) => {
        this.allUser = data.filter((u) => u.role!='ADMIN')
        console.log(this.allUser)
        this.totalPages = Math.ceil(this.allUser.length / this.pageSize);
        this.setPaginatedUsers();
        console.log(this.allUser);
      },
      error: (err) => {
        alert(err);
      }
    });
  }

  setPaginatedUsers() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedUsers = this.allUser.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.setPaginatedUsers();
  }

  nextPage() {
    this.goToPage(this.currentPage + 1);
  }

  prevPage() {
    this.goToPage(this.currentPage - 1);
  }

uorder: Order[] = [];
isorder = false;

// Status color map
statusColors: { [key: string]: string } = {
  PLACED: '#f59e0b',
  PACKED: '#3b82f6',
  SHIPPED: '#10b981',
  DELIVERED: '#16a34a',
  RETURNED: '#f43f5e',
  CANCELLED: '#9ca3af'
};

getStatusColor(status: string): string {
  return this.statusColors[status] || '#000';
}

getOrders(user: User) {
  if (user.orders && user.orders.length > 0) {
    this.uorder = user.orders; // all orders of selected user
    this.isorder = true;
    console.log('Selected User Orders →', this.uorder);
  } else {
    this.uorder = [];
    this.isorder = false;
    alert('No orders found for this user.');
  }
}

closeOrder() {
  this.isorder = false;
  this.uorder = [];
}


}

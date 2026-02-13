import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Order } from '../interfaces/order';
import { OrderItem } from '../interfaces/order-item';
import { OrderService } from '../services/order-service';
import { NotificationService } from '../services/notification-service.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-order-item',
  imports: [CommonModule,FormsModule],
  templateUrl: './order-item.component.html',
  styleUrl: './order-item.component.css'
})
export class OrderItemComponent {

  orders: Order[] = [];
  items: OrderItem[] = [];
  paginatedProducts: OrderItem[] = [];

  currentPage = 1;
  pageSize = 5;
  totalPages = 0;

  constructor(private serv: OrderService,    private notificationService : NotificationService
) {}

    sseSub?: Subscription;


  ngOnInit(): void {
    this.getOrders();
      this.sseSub = this.notificationService.notifications$.subscribe((list) => {
    this.getOrders();

  });
  }

  getOrders() {
    this.serv.getAllOrder().subscribe({
      next: (data: Order[]) => {
        this.orders = data;
        console.log(data)
        this.items = this.orders.flatMap(order => order.orderItems);
        console.log(this.items)
        this.totalPages = Math.ceil(this.items.length / this.pageSize);
        this.setPaginatedProducts();
      },
      error: err => {
        console.error(err);
        alert('Failed to fetch orders');
      }
    });
  }

  setPaginatedProducts(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedProducts = this.items.slice(start, end);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.setPaginatedProducts();
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.setPaginatedProducts();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.setPaginatedProducts();
    }
  }
}

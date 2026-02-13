import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../services/order-service';
import { Order } from '../interfaces/order';
import { User } from '../interfaces/user';
import { NotificationService } from '../services/notification-service.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { OrderItem } from '../interfaces/order-item';

@Component({
  selector: 'app-order-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-component.html',
  styleUrls: ['./order-component.css'],
})
export class OrderComponent implements OnInit {
  user: User | undefined;
  orders: Order[] = [];
  pagedOrders: Order[] = []; // Orders for current page
  isUpdateId: number | null = null;

  itemsPerPage = 5;
  currentPage = 1;
  totalPages = 1;

  // Filters
  selectstatus: string = '';
  today = new Date();
  years: number[] = [];
  months: string[] = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  fromYear = '';
  fromMonth = '';
  fromDay = '';
  fromDays: number[] = [];

  toYear = '';
  toMonth = '';
  toDay = '';
  toDays: number[] = [];

  constructor(
    private serv: OrderService,
    private notificationService: NotificationService,
    private router : Router
  ) {
    const userData = localStorage.getItem('user');
    this.user = userData ? (JSON.parse(userData) as User) : undefined;
  }

  sseSub?: Subscription;
  refId: any;
  refIdSub: any;

  ngOnInit(): void {
    this.getAllOrders();
  const currentYear = this.today.getFullYear();
    this.years = Array.from(
      { length: currentYear - 2000 + 1 },
      (_, i) => currentYear - i
    );

    this.sseSub = this.notificationService.notifications$.subscribe((list) => {
  if (list.length > 0) {
    this.serv.getAllOrder().subscribe({
      next: (data: Order[]) => {
        const allOrders = data;

        // 1️⃣ Separate order IDs from notifications of type 'ORDER'
        const orderNotifIds = list
          .filter(l => l.type === 'ORDER')
          .map(l => l.referenceId);

        // 2️⃣ Get matching orders (those mentioned in notifications)
        const highlightedOrders = allOrders.filter(o =>
          orderNotifIds.includes(o.id)
        );

        // 3️⃣ Get remaining orders
        const otherOrders = allOrders.filter(o =>
          !orderNotifIds.includes(o.id)
        );

        // 4️⃣ Combine: new/highlighted orders first
        this.orders = [...highlightedOrders, ...otherOrders];

        this.currentPage = 1;
        this.updatePagedOrders();
      },
      error: (err) => console.error('Error fetching all orders', err),
    });
      }else{
      this.getAllOrders();
      }
    });
 this.refIdSub = this.notificationService.refIdChanged.subscribe(
    (id: any) => {
      console.log(id);
      if (id !== null && id != undefined) {
        console.log('🔥 RefId Changed Event Received →', id);
        this.refId = id;
        if(this.refId)
        this.getByRefId(id);
      else
        this.getAllOrders();
      }else{
         this.getAllOrders();
      }
    }
  );



  }
order : Order | undefined

getByRefId(id: any) {
  this.serv.getAllOrder().subscribe({
    next: (data: Order[]) => {
      // find the order with the given refId
      const found = data.find(o => o.id === id);
      this.orders = [];
      if (found) {
        this.orders.push(found);
      }
      this.currentPage = 1;
      this.updatePagedOrders(); // make sure pagination updates
    },
    error: (err) => console.error('Error fetching orders for refId', err),
  });
}
  // ----------- Pagination -----------

  updatePagedOrders() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.pagedOrders = this.orders.slice(start, end);
    this.totalPages = Math.ceil(this.orders.length / this.itemsPerPage);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagedOrders();
  }

  // ----------- Utility -----------

  pad(v: string | number): string {
    return v.toString().padStart(2, '0');
  }

  getDaysInMonth(year: number, month: number): number {
    return new Date(year, month, 0).getDate();
  }

  disableFutureMonth(
    year: string,
    month: number,
    type: 'from' | 'to'
  ): boolean {
    const y = Number(year);
    if (!y) return false;
    if (y > this.today.getFullYear()) return true;
    if (y === this.today.getFullYear() && month > this.today.getMonth() + 1)
      return true;
    return false;
  }

  updateDays(type: 'from' | 'to') {
    const selYear = type === 'from' ? this.fromYear : this.toYear;
    const selMonth = type === 'from' ? this.fromMonth : this.toMonth;

    if (!selYear || !selMonth) {
      if (type === 'from') {
        this.fromDays = [];
        this.fromDay = '';
      } else {
        this.toDays = [];
        this.toDay = '';
      }
      return;
    }

    const year = Number(selYear);
    const month = Number(selMonth);
    let maxDays = this.getDaysInMonth(year, month);

    if (
      year === this.today.getFullYear() &&
      month === this.today.getMonth() + 1
    ) {
      maxDays = Math.min(maxDays, this.today.getDate());
    }

    const daysList = Array.from({ length: maxDays }, (_, i) => i + 1);
    if (type === 'from') {
      this.fromDays = daysList;
      if (+this.fromDay > maxDays) this.fromDay = '';
    } else {
      this.toDays = daysList;
      if (+this.toDay > maxDays) this.toDay = '';
    }
  }

  getOrderByStatus() {
    if (!this.selectstatus ) {
      this.getAllOrders();
      return;
    }
    if(this.selectstatus=='All'){
        this.getAllOrders();
    }
    this.serv.getOrderByStatus(this.selectstatus).subscribe({
      next: (data: Order[]) => {
        this.orders = data;
        this.currentPage = 1;
        this.updatePagedOrders();
      },
      error: (err) => console.error('Error fetching by status', err),
    });
  }

  getRange() {
    if (
      this.fromYear &&
      this.fromMonth &&
      this.fromDay &&
      this.toYear &&
      this.toMonth &&
      this.toDay
    ) {
      const fromDate = `${this.fromYear}-${this.pad(this.fromMonth)}-${this.pad(
        this.fromDay
      )}`;
      const toDate = `${this.toYear}-${this.pad(this.toMonth)}-${this.pad(
        this.toDay
      )}`;

      this.serv.getByDate(fromDate, toDate).subscribe({
        next: (data: Order[]) => {
          this.orders = data;
          this.currentPage = 1;
          this.updatePagedOrders();
        },
        error: (err) => console.error('Error fetching by date range', err),
      });
    }
  }

  // ----------- Orders -----------

  getAllOrders() {
    this.serv.getAllOrder().subscribe({
      next: (data: Order[]) => {
        this.orders = data;
        this.currentPage = 1;
        this.updatePagedOrders();
      },
      error: (err) => console.error('Error fetching all orders', err),
    });
  }

  // ----------- Status Update -----------

  isStatusUpdate(id: number) {
    this.isUpdateId = id;
  }
  statusColors: { [key: string]: string } = {
    PLACED: '#f59e0b', // amber
    PACKED: '#3b82f6', // blue
    SHIPPED: '#10b981', // green
    DELIVERED: '#16a34a', // dark green
    RETURNED: '#f43f5e', // red
    CANCELLED: '#9ca3af', // grey
  };

  // Default status is PACKED
  setDefaultStatus(order: Order) {
    if (!order.status) order.status = 'PACKED';
  }

  // Status sequence
  statusSequence: string[] = ['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED'];

  getNextStatuses(current: string): string | undefined {
    const index = this.statusSequence.indexOf(current);
    if (index === -1 || index === this.statusSequence.length - 1) {
      return undefined; // DELIVERED or invalid status
    }
    return this.statusSequence[index + 1];
  }

  back(){
    window.location.reload();
  }

  // Get color
  getStatusColor(status: string): string {
    return this.statusColors[status] || '#000';
  }

  updateStatus(order: Order, status: string) {
    if (!status) return; // nothing to update

    this.serv.updateOrderStatus(order.id, status).subscribe({
      next: (data: any) => {
        // alert(`Order #${order.id} updated to ${status}`);
        this.isUpdateId = null;
        this.getAllOrders();
      },
      error: (err) => alert('Failed to update order status'),
    });
  }

  items : OrderItem[]=[]

  isitem : boolean=false
  getItems(order : Order ){
    this.isitem=true
    this.items=order.orderItems
  }
  getOrders(){
    this.items=[]
    this.isitem=false
  }
}

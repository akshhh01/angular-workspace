import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, of } from 'rxjs';

import { Order } from '../interfaces/order';
import { User } from '../interfaces/user';
import { UserService } from '../services/user-service';
import { OrderService } from '../services/order-service';
import { NotificationService } from '../services/notification-service.service';
import { SearchService } from '../services/search.service';
import { Navbar } from '../navbar/navbar';
import { OrderItem } from '../interfaces/order-item';
interface Step {
  icon: string;
  label: string;
  completed: boolean;
}
@Component({
  selector: 'app-order-details',
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.css']
})
export class OrderDetailsComponent implements OnInit, OnDestroy {
  currentUser?: User;
  user?: User;
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  pagedOrders: Order[] = [];

  // Pagination
  pageSize = 5;
  currentPage = 1;
  totalPages = 1;

  // Filters
  selectedStatus: string = 'ALL';
  latestSearchTerm: string = '';
  startDate?: string;
  endDate?: string;

  sseSub?: Subscription;
  searchSub?: Subscription;
  routeSub?: Subscription;

  constructor(
    private serv: UserService,
    private oserv: OrderService,
    private notificationService: NotificationService,
    private route: ActivatedRoute,
    private router: Router,
    private searchService: SearchService
  ) {}

    // sseSub?: Subscription;
  refId: any;
  refIdSub: any;

  getByRefId(id: any) {
    this.serv.getMe().subscribe({
      next: (data) => {
        this.currentUser = data;
        const allOrders = this.currentUser?.orders || [];
        const specificOrder = allOrders.find(o => o.id === id);
       this.orders=[]
        if(specificOrder){
             this.orders.push(specificOrder)
        }
        this.applyFilter();
      },
      error: (err) => console.error('User fetch error:', err)
    });
}



  ngOnInit(): void {
     this.refIdSub = this.notificationService.refIdChanged.subscribe(
    (id: any) => {
      console.log(id);
      if (id !== null && id != undefined) {
        console.log('🔥 RefId Changed Event Received →', id);
        this.refId = id;
        if(this.refId)
        this.getByRefId(id);
      else
        this.loadOrders(0);
      }else{
        this.loadOrders(0);
      }
    }
  );


  this.sseSub = this.notificationService.notifications$.subscribe((list) => {
  if (list.length > 0) {
    this.serv.getMe().subscribe({
      next: (data: User) => {
        const allOrders = data.orders;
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

if (this.view) {
  this.view = allOrders.find(o => o.id === this.view?.id);
  this.storeSteps(); // refresh steps after updating view
}
        // this.storeSteps();
        // 4️⃣ Combine: new/highlighted orders first
        this.orders = [...highlightedOrders, ...otherOrders];
    this.applyFilter();

      },
      error: (err) => console.error('Error fetching all orders', err),
    });
      }else{
      this.loadOrders(0)
      }
    });


    // 🟢 Listen to navbar search term
    this.searchSub = this.searchService.searchTerm$.subscribe(term => {
      this.latestSearchTerm = term.toUpperCase();
      this.applyFilter();
    });

    // 🟢 SSE listener for auto-refresh
    // this.sseSub = this.notificationService.notifications$.subscribe(() => {
    //   const orderId = Number(this.route.snapshot.paramMap.get('id'));
    //   this.loadOrders(orderId);
    // });

    // 🟢 Fetch logged user info
    this.serv.getMe().subscribe({
      next: (data: User) => {
        this.user = data;
        if (this.user?.role !== 'CUSTOMER') {
          alert('Unauthorized access');
          this.router.navigate(['login']);
        }
      },
      error: (err) => alert(err.error?.message || err)
    });
  }

  ngOnDestroy(): void {
    this.sseSub?.unsubscribe();
    this.searchSub?.unsubscribe();
    this.routeSub?.unsubscribe();
  }

  loadOrders(orderId?: number): void {
    this.serv.getMe().subscribe({
      next: (data) => {
        this.currentUser = data;
        const allOrders = this.currentUser?.orders || [];
        if (orderId && orderId > 0) {
          const specificOrder = allOrders.find(o => o.id === orderId);
          this.orders = specificOrder ? [specificOrder] : [];
        } else {
          this.orders = allOrders;
        }
        this.applyFilter();
      },
      error: (err) => console.error('User fetch error:', err)
    });
  }

  // ========================
  // FILTER + SEARCH + PAGINATION
  // ========================
  applyFilter(): void {
    let temp = [...this.orders];
    // 🟡 Filter by status
    if (this.selectedStatus !== 'ALL') {
       this.loadOrders(0)
      temp = temp.filter(order => order.status === this.selectedStatus);
    }

    // 🟡 Filter by date
    const start = this.startDate ? new Date(this.startDate) : new Date('1970-01-01');
    const end = this.endDate ? new Date(this.endDate) : new Date();
    const finalEnd = end > new Date() ? new Date() : end;

    temp = temp.filter(order => {
      const date = new Date(order.createAt);
      return date >= start && date <= finalEnd;
    });

    if (this.latestSearchTerm) {
      temp = temp.filter(order =>
        order.status.toUpperCase().includes(this.latestSearchTerm) ||
        order.orderItems?.some(item =>
          item.productName.toUpperCase().includes(this.latestSearchTerm)
        )
      );
    }
    this.filteredOrders = temp;
    this.currentPage = 1;
    this.updatePage();
  }

  updatePage(): void {
    this.totalPages = Math.ceil(this.filteredOrders.length / this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedOrders = this.filteredOrders.slice(startIndex, endIndex);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePage();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePage();
    }
  }

  cancelOrder(order: Order): void {
    if (confirm(`Cancel order #${order.id}?`)) {
      this.oserv.updateOrderStatus(order.id, 'CANCELLED').subscribe({
        next: (updated) => {
          alert('✅ Order cancelled successfully!');
          order.status = updated.status;
          this.applyFilter();
        },
        error: (err) => {
          console.error('Cancel failed:', err);
          alert('❌ Unable to cancel order.');
        }
      });
    }
  }

  returnOrder(order: Order): void {
    if (confirm(`Return order #${order.id}?`)) {
      this.oserv.updateOrderStatus(order.id, 'RETURNED').subscribe({
        next: (updated) => {
          alert('✅ Order returned successfully!');
          order.status = updated.status;
          this.applyFilter();
        },
        error: (err) => {
          console.error('Return failed:', err);
          alert('❌ Unable to return order.');
        }
      });
    }
  }

view?: Order;
items: OrderItem[] = [];
isitem: boolean = false;
steps: Step[] = [];

viewOrder(order: Order) {
  if (order) {
    this.view = order;
    this.storeSteps();
  }
}

storeSteps() {
  if (!this.view) return;

  this.isitem = true;
  this.items = this.view.orderItems || [];
  this.steps = []; // clear old

  this.steps.push(
  { icon: 'fas fa-clipboard-check', label: 'Placed', completed: ['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED'].includes(this.view.status) },
  { icon: 'fas fa-box', label: 'Packed',  completed: ['PACKED', 'SHIPPED', 'DELIVERED'].includes(this.view.status) },
  { icon: 'fas fa-truck', label: 'Shipped',  completed: ['SHIPPED', 'DELIVERED'].includes(this.view.status)},
  { icon: 'fas fa-home', label: 'Delivered', completed: this.view.status === 'DELIVERED' },
  );


  if(this.view.status=='CANCELLED'){
    this.steps=[]

      this.steps.push(
  { icon: 'fas fa-clipboard-check', label: 'Placed', completed: ['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED','CANCELLED'].includes(this.view.status) },
  { icon: 'fas fa-box', label: 'Packed',  completed: ['PACKED', 'SHIPPED', 'DELIVERED','CANCELLED'].includes(this.view.status) },
  { icon: 'fas fa-truck', label: 'Shipped',  completed: ['SHIPPED', 'DELIVERED','CANCELLED'].includes(this.view.status)},
  { icon: 'fas fa-home', label: 'Delivered', completed:  ['DELIVERED','CANCELLED'].includes(this.view.status) },
 { icon: 'fas fa-times-circle', label: 'Cancelled', completed: this.view.status === 'CANCELLED'},
  );
  }

  if(this.view.status=='RETURNED'){
    this.steps=[]
      this.steps.push(
  { icon: 'fas fa-clipboard-check', label: 'Placed', completed: ['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED','RETURNED'].includes(this.view.status) },
  { icon: 'fas fa-box', label: 'Packed',  completed: ['PACKED', 'SHIPPED', 'DELIVERED','RETURNED'].includes(this.view.status) },
  { icon: 'fas fa-truck', label: 'Shipped',  completed: ['SHIPPED', 'DELIVERED','RETURNED'].includes(this.view.status)},
  { icon: 'fas fa-home', label: 'Delivered', completed:  ['DELIVERED','RETURNED'].includes(this.view.status) },
  { icon:  'fas fa-undo-alt', label: 'Returned', completed: this.view.status === 'RETURNED'},
  );
  }
}

goBack() {
  this.isitem = false;
  this.view = undefined;
  this.items = [];
  this.steps = [];
}
}

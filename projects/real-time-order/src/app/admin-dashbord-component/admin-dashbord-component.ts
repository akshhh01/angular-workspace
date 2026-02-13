import { of, Subscription } from 'rxjs';
import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import html2canvas from 'html2canvas';
import { Chart } from 'chart.js/auto';

import { OrderService } from './../services/order-service';
import { ProductService } from '../services/product-service';
import { UserService } from '../services/user-service';

import { Order } from '../interfaces/order';
import { OrderItem } from '../interfaces/order-item';
import { Product } from '../interfaces/product';
import { User } from '../interfaces/user';

import { OrderComponent } from '../order-component/order-component';
import { ProductManagement } from '../product-management/product-management';
import { UserManagement } from '../user-management/user-management';
import { CustomerDashboardComponent } from '../customer-dashbord/customer-dashbord';
import { Profile } from '../profile/profile';
import { OrderItemComponent } from '../order-item/order-item.component';
import { Notification } from '../interfaces/notification';
import { NotificationService } from '../services/notification-service.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface StatCard {
  title: string;
  value: number; // changed to number for formatting convenience
  chartData: any;
}

@Component({
  selector: 'app-admin-dashbord-component',
  standalone: true,
  imports: [
    OrderComponent,
    ProductManagement,
    UserManagement,
    CustomerDashboardComponent,
    Profile,
    FormsModule,
    CommonModule,
    OrderItemComponent,
  ],
  templateUrl: './admin-dashbord-component.html',
  styleUrls: ['./admin-dashbord-component.css'],
})
export class AdminDashbordComponent
  implements OnInit, AfterViewInit, OnDestroy {
  // user data
  user: User | undefined;
  currentuser: User | undefined;

  // UI flags
  isProfileOpen = false;
  isCollapsed = true;
  showMenu = false;
  isopen: string = 'home';

  // Data sets
  lowStockProduct: Product[] = [];
  featuredProducts: Product[] = [];
  recentSales: Order[] = [];
  revenuePerDay = 0;
  totalSale = 0;
  totalItems = 0;

  // ===== DATA FETCH =====
  statCards: StatCard[] = [
    {
      title: 'Total Sales',
      value: 0,
      chartData: {}, // will store breakdown per status
    },
    { title: 'Revenue', value: 0, chartData: {} },
    { title: 'Complete Sales', value: 0, chartData: {} }, // instead of Items Sold
  ];

  allOrders: Order[] = [];
  filteredOrders: Order[] = [];

  startDate: string = '';
  endDate: string = '';

  // visitors
  visitor = 0;
  signIn = 0;

  // orders grid
  ordersInWeek: Order[] = [];
  ordersGrid: boolean[][] = [];
  timeLabels = ['2pm', '1pm', '12pm', '11am', '10am', '9am', '8am'];
  dayLabels: string[] = [];

  // products chart
  allProduct: Product[] = [];
  categories: string[] = [];
  categoryItem: number[] = [];
  totalSessions = 0;
  chart!: Chart<'doughnut', number[], string>;
  cachedColors: string[] = [];

  constructor(
    private serv: OrderService,
    private pServ: ProductService,
    private router: Router,
    private userv: UserService,
    private notificationService: NotificationService
  ) {
    // initial calls that don't rely on view
    this.getMe();
  }
  today: string = '';
  sseSub?: Subscription;
  ngOnInit(): void {
    const now = new Date();
    this.today = now.toISOString().split('T')[0]; // yyyy-MM-dd
    this.sseSub = this.notificationService.notifications$.subscribe((list) => {
      console.log(list)
       this.getMe();
    });
  }

  ngAfterViewInit(): void {
    this.getAllProduct();
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  // ===== AUTH / USER CHECK =====
  getMe() {
    this.userv.getMe().subscribe({
      next: (data: User) => {
        this.currentuser = data;
        this.user = data;
    this.loadAllOrders();
    this.getRecetSales();
    this.getVisitors();
        this.getNotification(this.user.id);
        if (!this.currentuser || this.currentuser.role !== 'ADMIN') {
          alert('Unauthorized access');
          this.router.navigateByUrl('/home');
        }
      },
      error: (err) => {
        console.error('Error fetching user:', err);
        alert('Failed to fetch user, redirecting...');
        this.router.navigateByUrl('/home');
      },
    });
  }

  // ===== VISITORS =====
  getVisitors() {
    this.userv.getVisitors().subscribe({
      next: (data: any) => {
        this.visitor = data?.visitorCount ?? 0;
        this.signIn = data?.signinCount ?? 0;
      },
      error: (err) => console.error(err),
    });
  }

  getSigninPercentage(): number {
    if (this.visitor === 0) return 0;
    return (this.signIn / this.visitor) * 100;
  }

  /** Load all orders once */
  loadAllOrders() {
    this.serv.getAllOrder().subscribe({
      next: (data: Order[]) => {
        this.allOrders = data;
        this.filteredOrders = [...data];
        this.updateStats(); // initial load
      },
      error: (err) => console.log(err),
    });
  }

  /** Apply filter when start/end date changes */
  applyDateFilter() {
    const start = this.startDate
      ? new Date(this.startDate)
      : new Date('1970-01-01');
    const end = this.endDate ? new Date(this.endDate) : new Date();
    const finalEnd = end > new Date() ? new Date() : end;

    this.filteredOrders = this.allOrders.filter((o) => {
      const date = new Date(o.createAt);
      return date >= start && date <= finalEnd;
    });
    this.updateStats();
  }

  updateStats() {
    const statuses = [
      'PLACED',
      'PACKED',
      'SHIPPED',
      'DELIVERED',
      'RETURNED',
      'CANCELLED',
    ];
    const statusAmountMap: Record<string, number> = {};
    statuses.forEach((status) => (statusAmountMap[status] = 0));
    this.filteredOrders.forEach((order) => {
      if (statuses.includes(order.status)) {
        statusAmountMap[order.status] += order.totalAmmount;
      }
    });
    const totalSale = statuses
      .filter((s) => s !== 'CANCELLED')
      .reduce((sum, s) => sum + statusAmountMap[s], 0);
    this.statCards[0].value = totalSale;
    this.statCards[0].chartData = { ...statusAmountMap }; // store all statuses for display
    this.statCards[1].value = statusAmountMap['DELIVERED'] || 0;
    this.statCards[2].value =
      (statusAmountMap['DELIVERED'] || 0) + (statusAmountMap['RETURNED'] || 0);
      this.statCards[2].chartData = { ...statusAmountMap };
  }

  getData(dayOrRange: string, index: number) {
    const now = new Date();
    switch (dayOrRange) {
      case 'week':
        this.startDate = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - 7
        )
          .toISOString()
          .slice(0, 10);
        this.endDate = now.toISOString().slice(0, 10);
        break;
      case 'month':
        this.startDate = new Date(now.getFullYear(), now.getMonth(), 1)
          .toISOString()
          .slice(0, 10);
        this.endDate = now.toISOString().slice(0, 10);
        break;
      case 'year':
        this.startDate = new Date(now.getFullYear(), 0, 1)
          .toISOString()
          .slice(0, 10);
        this.endDate = now.toISOString().slice(0, 10);
        break;
    }

    this.applyDateFilter();
  }

  getRecetSales() {
    this.serv.getRecentSale().subscribe({
      next: (data: Order[]) => (this.recentSales = data ?? []),
      error: (err) => console.error(err),
    });

    this.serv.getRecentProduct().subscribe({
      next: (data: Product[]) => (this.featuredProducts = data ?? []),
      error: (err) => console.error(err),
    });

    this.serv.getLowStockProduct().subscribe({
      next: (data: Product[]) => (
        this.lowStockProduct = data ?? []),
      error: (err) => console.error(err),
    });
  }



  getGridCellClass(cell: boolean): string {
    return cell ? 'cell filled' : 'cell empty';
  }

  // ===== CHARTS & PRODUCTS =====
  getAllProduct(): void {
    this.pServ.getAllProduct().subscribe({
      next: (data: Product[]) => {
        this.allProduct = data ?? [];
        this.buildCategoryData();
        this.createChart();
      },
      error: (err) => console.error(err),
    });
  }

  private buildCategoryData(): void {
    const categoryMap: Record<string, number> = {};
    for (const p of this.allProduct) {
      const cat = p.category ?? 'Uncategorized';
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    }
    this.categories = Object.keys(categoryMap);
    this.categoryItem = Object.values(categoryMap);
    this.totalSessions = this.categoryItem.reduce((a, b) => a + b, 0);
    this.cachedColors = this.generateColors(this.categories.length);
  }

  private generateColors(count: number): string[] {
    const colors: string[] = [];
    if (count <= 0) return colors;
    for (let i = 0; i < count; i++) {
      const hue = Math.floor((360 / count) * i);
      colors.push(`hsl(${hue}, 70%, 55%)`);
    }
    return colors;
  }

  getLegendColor(idx: number): string {
    return (
      this.cachedColors[idx] ??
      this.generateColors(this.categories.length)[idx] ??
      'transparent'
    );
  }

  private createChart(): void {
    if (this.chart) this.chart.destroy();

    if (!this.categories.length) return;

    this.chart = new Chart<'doughnut', number[], string>('sessionsDonutChart', {
      type: 'doughnut',
      data: {
        labels: this.categories,
        datasets: [
          {
            data: this.categoryItem,
            backgroundColor: this.cachedColors,
            borderWidth: 0,
          },
        ],
      },
      options: {
        cutout: '65%',
        plugins: { legend: { display: false } },
      },
    });
  }

  // ===== UTIL =====
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  }

  formatNumber(value: number | string): string {
    const num = typeof value === 'string' ? Number(value) : value;
    if (isNaN(num)) return String(value);
    return new Intl.NumberFormat('en-US').format(num);
  }

  // ===== UI =====
  openProfile() {
    this.isProfileOpen = true;
  }
  closeProfile() {
    this.isProfileOpen = false;
  }

  logOut() {
    this.router.navigate(['/logout']);
  }

  scrollToSection(sectionId: string) {
    // 1️⃣ Pehle top pe scroll – thoda lamba time do
    this.notificationService.setRefId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      this.isopen = sectionId;
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth', // 👈 natural smoothness
            block: 'start',
          });
        }
      }, 800); // 🔹 section render hone ka wait (800ms)
    }, 1000); // 🔹 top tak pahunchne ka wait (1000ms)
    if(sectionId=='home')
     window.location.reload();
  }

  getNotification(userid: number) {
    this.userv.getNotification(userid).subscribe({
      next: (data) => {
        this.notifications = data.reverse(); // latest first
        console.log('123456789');
        console.log(data);
      },
      error: (err) => console.error('❌ DB Notification Fetch Error:', err),
    });
  }

  clearNotifications() {
    this.getMe();
    if (this.user?.id)
      this.userv.deleteNotification(this.user.id).subscribe({
        next: (data) => {
          console.log('Notifications cleared');
          // Optional: reset local notifications array
          this.notifications = [];
          alert(data.message);
          this.toggleNotifications();
        },
        error: (err) => console.error('Error clearing notifications', err),
      });
  }

  notifications: Notification[] = []; // your live notifications array
  showNotifications = false;

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
  }

  closeBell(){
    this.showNotifications=false
  }
  goToNotification(notification: Notification) {
    switch (notification.type) {
      case 'ORDER':
        this.notificationService.setRefId(notification.referenceId); // 🔥 emit trigger
        this.isopen = 'orders';
        break;
      case 'PRODUCT':
        this.notificationService.setRefId(notification.referenceId);
        this.isopen = 'product';
        break;

      case 'USER':
        this.notificationService.setRefId(notification.referenceId);
        this.isopen = 'user';
        break;

      default:
        alert('ℹ️ Unknown notification type.');
        break;
    }
    if(notification){
      this.userv.deleteNotificationById(notification.id).subscribe({
        next:(data)=>{
          console.log(data);
          this.getMe();
        },error:(err)=>{
            console.log(err)
        }
      })
    }
  }
getRecentOrder(order: Order) {
  // Emit reference id for order
  this.notificationService.setRefId(order.id);
  // Optional: if you want to auto-refresh recent order data every 10 seconds
  const interval = setInterval(() => {
     // Open orders section
  this.isopen = 'orders';
  }, 1000);

  // Stop auto-refresh after 1 minute
  setTimeout(() => clearInterval(interval), 2000);
}

getRecentProduct(prod: Product) {
  // Emit reference id for order
  this.notificationService.setRefId(prod.id);
  // Optional: if you want to auto-refresh recent order data every 10 seconds
  const interval = setInterval(() => {
     // Open orders section
  this.isopen = 'product';
  }, 500);

  // Stop auto-refresh after 1 minute
  setTimeout(() => clearInterval(interval), 2000);
}



downloadPDF() {
  const element = document.querySelector('.main-content'); // poore dashboard ka content

  if (!element) {
    console.error('Main content not found!');
    return;
  }

  html2canvas(element as HTMLElement, {
    scale: 2, // Better quality
    useCORS: true,
    logging: false
  }).then((canvas) => {
    const imageData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imageData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imageData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save('Admin-Panel-Report.pdf');
  });
}











downloadTextPDF() {
  const pdf = new jsPDF('p', 'mm', 'a4');
  let y = 10; // vertical offset

  pdf.setFontSize(16);
  pdf.text('Admin Panel Report', 10, y);
  y += 10;

  // --- STAT CARDS ---
  this.statCards.forEach(stat => {
    pdf.setFontSize(14);
    pdf.text(`${stat.title}: ${stat.value}`, 10, y);
    y += 8;

    if (stat.chartData) {
      Object.entries(stat.chartData).forEach(([key, val]) => {
        pdf.setFontSize(12);
        pdf.text(`  ${key}: ${val}`, 15, y);
        y += 6;
      });
    }

    y += 4;
  });

  // --- RECENT SALES ---
  pdf.setFontSize(14);
  pdf.text('Recent Sales:', 10, y);
  y += 8;

  this.recentSales.forEach(sale => {
    pdf.setFontSize(12);
    pdf.text(`ID: ${sale.id}, Name: ${sale.userName}, Amount: ${sale.totalAmmount}, Type: ${sale.paymentType}, Status: ${sale.status}`, 12, y);
    y += 6;
  });

  y += 6;

  // --- LOW STOCK ---
  pdf.setFontSize(14);
  pdf.text('Low Stock Products:', 10, y);
  y += 8;

  this.lowStockProduct.forEach(product => {
    pdf.setFontSize(12);
    pdf.text(`ID: ${product.id}, Name: ${product.name}, Stock: ${product.stock}`, 12, y);
    y += 6;
  });

  pdf.save('Dashboard-Text-Report.pdf');
}


  }


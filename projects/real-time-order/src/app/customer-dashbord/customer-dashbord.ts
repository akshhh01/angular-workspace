import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartModule, Chart } from 'angular-highcharts';
import * as Highcharts from 'highcharts';
require('highcharts/highcharts-3d');

import { OrderService } from '../services/order-service';
import { UserService } from '../services/user-service';
import { NotificationService } from '../services/notification-service.service';
import { User } from '../interfaces/user';
import { Order } from '../interfaces/order';
import { Subscription } from 'rxjs';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-customer-dashbord',
  standalone: true,
  imports: [CommonModule, FormsModule, ChartModule],
  template: `
    <!-- WRAPPER FOR PDF -->
    <div id="dashboard-container">
      <!-- FILTER BOX -->
      <div class="filter-box">
        <div class="filter-group">
          <label>Start Date</label>
          <input type="date" [(ngModel)]="startDate" [max]="today" />
        </div>
        <div class="filter-group">
          <label>End Date</label>
          <input type="date" [(ngModel)]="endDate" [max]="today" />
        </div>
        <div class="filter-actions">
          <button class="btn btn-primary" (click)="applyFilter()">Filter</button>
          <button class="btn btn-secondary" (click)="clearFilter()">Clear</button>
        </div>
      </div>

      <!-- PAGE 1: SUMMARY BOXES -->
      <div *ngIf="currentPage === 1" class="summary-container">
        <div class="summary-box">
          <h3>Total Users</h3>
          <p>{{ totalUsers }}</p>
        </div>
        <div class="summary-box">
          <h3>Total Orders</h3>
          <p>{{ totalOrders }}</p>
        </div>
        <div class="summary-box" *ngFor="let status of statusKeys">
          <h3>Orders - {{ status }}</h3>
          <p>{{ statusCount[status] }}</p>
        </div>
      </div>

      <!-- PAGE 2: ORDER CHARTS -->
      <div *ngIf="currentPage === 2" class="charts-container">
        <div class="chart-box">
          <h3>Order Status Distribution</h3>
          <div [chart]="pieChart" class="chart"></div>
        </div>
        <div class="chart-box">
          <h3>Total Amount per Status</h3>
          <div [chart]="columnChart" class="chart"></div>
        </div>
      </div>
    </div>

    <!-- PAGINATION -->
    <div class="pagination-controls">
      <button class="btn btn-secondary" [disabled]="currentPage === 1" (click)="prevPage()">Previous</button>
      <button class="btn btn-primary" [disabled]="currentPage === totalPages" (click)="nextPage()">Next</button>
    </div>

    <!-- DOWNLOAD PDF BUTTON -->
    <div style="text-align:center; margin:20px;">
      <button class="btn btn-success" (click)="downloadPDF()">Download PDF</button>
    </div>
  `,
  styles: [`
    .filter-box {
      display: flex;
      justify-content: center;
      align-items: flex-end;
      gap: 20px;
      margin: 20px auto;
      padding: 15px 20px;
      border-radius: 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      max-width: 700px;
      flex-wrap: wrap;
    }
    .filter-group { display: flex; flex-direction: column; gap: 5px; }
    .filter-group label { font-size: 14px; font-weight: 600; color: #333; }
    .filter-group input { padding: 6px 10px; border: 1px solid #ccc; border-radius: 6px; font-size: 14px; min-width: 150px; }
    .filter-actions { display: flex; gap: 10px; align-items: center; }
    .btn { padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer; font-size: 14px; }
    .btn-primary { background: #007bff; color: #fff; }
    .btn-secondary { background: #6c757d; color: #fff; }
    .btn-success { background: #28a745; color: #fff; }

    .summary-container {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      justify-content: center;
      margin-top: 20px;
    }
    .summary-box {
      flex: 1 1 200px;
      min-width: 150px;
      background: #f0f4f8;
      padding: 20px;
      border-radius: 10px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .summary-box h3 { margin-bottom: 10px; font-size: 16px; color: #333; }
    .summary-box p { font-size: 24px; font-weight: bold; color: #007bff; margin: 0; }

    .charts-container {
      display: flex;
      justify-content: center;
      align-items: flex-start;
      gap: 30px;
      margin-top: 20px;
      flex-wrap: wrap;
    }
    .chart-box { flex: 1; min-width: 350px; text-align: center; }
    .chart { width: 90%; margin: auto; }

    .pagination-controls { display: flex; justify-content: center; gap: 20px; margin: 20px 0; }
  `]
})
export class CustomerDashboardComponent implements OnInit {

  currentPage = 1;
  totalPages = 2;

  orders: Order[] = [];
  filteredOrders: Order[] = [];
  allUsers: User[] = [];

  startDate = '';
  endDate = '';
  today = '';

  totalUsers = 0;
  totalOrders = 0;
  statusCount: Record<string, number> = {};
  statusKeys: string[] = [];

  pieChart!: Chart;
  columnChart!: Chart;

  sseSub?: Subscription;

  constructor(
    private orderService: OrderService,
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const now = new Date();
    this.today = now.toISOString().split('T')[0];

    this.initCharts();
    this.loadData();

    this.sseSub = this.notificationService.notifications$.subscribe(() => {
         this.initCharts();
    this.loadData();

    });
  }

  /* ---------------- PAGINATION ---------------- */
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.refreshCharts();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.refreshCharts();
    }
  }

  private refreshCharts() {
    if (this.currentPage === 2) {
      if (this.pieChart.ref) this.pieChart.ref.destroy();
      if (this.columnChart.ref) this.columnChart.ref.destroy();
      this.initCharts();
      setTimeout(() => this.updateOrderCharts(), 50);
    }
  }

  /* ---------------- LOAD DATA ---------------- */
  private loadData() {
    this.userService.getAllUser().subscribe({
      next: users => this.totalUsers = users.length,
      error: err => console.error(err)
    });

    this.orderService.getAllOrder().subscribe({
      next: orders => {
        this.orders = orders;
        this.filteredOrders = [...orders];
        this.calculateSummary();
        if (this.currentPage === 2) this.updateOrderCharts();
      },
      error: err => console.error(err)
    });
  }

  /* ---------------- FILTER ---------------- */
  applyFilter() {
    const todayDate = new Date();
    const start = this.startDate ? new Date(this.startDate) : new Date('1970-01-01');
    const end = this.endDate ? new Date(this.endDate) : todayDate;
    const finalEnd = end > todayDate ? todayDate : end;

    this.filteredOrders = this.orders.filter(o => {
      const date = new Date(o.createAt);
      return date >= start && date <= finalEnd;
    });

    this.calculateSummary();
    if (this.currentPage === 2) this.updateOrderCharts();
  }

  clearFilter() {
    this.startDate = '';
    this.endDate = '';
    this.filteredOrders = [...this.orders];
    this.calculateSummary();
    if (this.currentPage === 2) this.updateOrderCharts();
  }

  /* ---------------- SUMMARY CALC ---------------- */
  private calculateSummary() {
    this.totalOrders = this.filteredOrders.length;

    const statusMap: Record<string, number> = {};
    this.filteredOrders.forEach(o => statusMap[o.status] = (statusMap[o.status] || 0) + 1);
    this.statusCount = statusMap;
    this.statusKeys = Object.keys(statusMap);
  }

  /* ---------------- CHART INIT ---------------- */
  private initCharts() {
    this.pieChart = new Chart({
      chart: { type: 'pie', backgroundColor: 'transparent', options3d: { enabled: true, alpha: 45 } },
      title: { text: 'Order Status Distribution' },
      credits: { enabled: false },
      plotOptions: { pie: { depth: 35 } },
      series: [{ type: 'pie', name: 'Orders', data: [] }]
    });

    this.columnChart = new Chart({
      chart: { type: 'column', backgroundColor: 'transparent', options3d: { enabled: true, alpha: 15, beta: 15, depth: 50 } },
      title: { text: 'Total Amount per Status' },
      credits: { enabled: false },
      xAxis: { categories: [] },
      yAxis: { title: { text: 'Total Amount' } },
      plotOptions: { column: { depth: 40, colorByPoint: true } },
      series: [{ type: 'column', name: 'Total Amount', data: [] }]
    });
  }

  /* ---------------- UPDATE CHARTS ---------------- */
  private updateOrderCharts() {
    const statusMap: Record<string, number> = {};
    this.filteredOrders.forEach(o => statusMap[o.status] = (statusMap[o.status] || 0) + 1);
    const pieData = Object.entries(statusMap);

    const pieRef = this.pieChart.ref;
    if (pieRef && pieRef.series[0]) pieRef.series[0].setData(pieData as any, true);

    const amountMap: Record<string, number> = {};
    this.filteredOrders.forEach(o => amountMap[o.status] = (amountMap[o.status] || 0) + o.totalAmmount);

    const colRef = this.columnChart.ref;
    if (colRef && colRef.series[0]) {
      colRef.xAxis[0].setCategories(Object.keys(amountMap), true);
      colRef.series[0].setData(Object.values(amountMap) as any, true);
    }
  }

  /* ---------------- DOWNLOAD PDF ---------------- */
  downloadPDF() {
    const element = document.getElementById('dashboard-container')!;
    html2canvas(element, { scale: 3, useCORS: true, allowTaint: true }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = pdfHeight;
      let position = 50;

      while (heightLeft > 0) {
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
        position -= pdf.internal.pageSize.getHeight();
        if (heightLeft > 0) pdf.addPage();
      }

      pdf.save('dashboard.pdf');
    });
  }
}

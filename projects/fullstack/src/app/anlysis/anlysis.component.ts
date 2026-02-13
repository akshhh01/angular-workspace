import { Component, OnInit, ViewChild, ElementRef, Renderer2, NgModule } from '@angular/core';
import jsPDF from 'jspdf';
import { UserServiceService } from '../services/user-service.service';
import { User } from '../contract/User';
import { Ticket } from '../contract/ticket';
import { Comment } from '../contract/comment';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { AdminNavComponent } from '../admin-nav/admin-nav.component';
import { CsrNavComponent } from '../csr-nav/csr-nav.component';
import { CustomerNavComponent } from '../customer-nav/customer-nav.component';
import { forkJoin } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';

@Component({
  selector: 'app-anlysis',
  templateUrl: './anlysis.component.html',
  styleUrls: ['./anlysis.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    AdminNavComponent,
    NgChartsModule,
    CustomerNavComponent,
    CsrNavComponent,
    FormsModule
  ]
})
export class AnlysisComponent implements OnInit {

  user: User = {
    id: 0,
    name: '',
    email: '',
    password: '',
    mobile: '',
    joinedAt: new Date(),
    role: '',
  };

  users: User[] = [];
  tickets: Ticket[] = [];
  comments: Comment[] = [];

  // Totals
  totalAdmin = 0;
  totalCsr = 0;
  totalCustomer = 0;
  totalComment = 0;
  totalTicket = 0;
  pending = 0;
  resolve = 0;
  open = 0;
  inprogress = 0;
  your = 0;
  another = 0;


   todayStr = this.toDateYYYYMMDD(new Date());

  // Chart data
  callsLabels = ['Admin', 'Customer', 'CSR'];
  callsData: number[] = [];
  callsColors = ['#7b2cbf', '#f76868', '#ffafcc'];

  messagesLabels = ['Pending', 'In-progress', 'Open', 'Resolve'];
  messagesData: number[] = [];
  messagesColors = ['#4361ee', '#b5179e', '#ff758f', '#33f40cff'];

  commentLabels = ['Your', 'Another'];
  commentData: number[] = [];
  commentColors = ['#4361ee', '#b5179e'];

  // Canvas references
  @ViewChild('callsChart', { static: false }) callsChart!: ElementRef<HTMLCanvasElement>;
  @ViewChild('messagesChart', { static: false }) messagesChart!: ElementRef<HTMLCanvasElement>;
  @ViewChild('commentsChart', { static: false }) commentsChart!: ElementRef<HTMLCanvasElement>;
  @ViewChild('filterDiv', { static: false }) filterDiv!: ElementRef;
document: any;

  constructor(private serv: UserServiceService,private renderer: Renderer2) { }

  ngOnInit(): void {
    this.serv.getprofile().subscribe({
      next: (data) => {
        this.user = data;
        this.getUsers();
        this.getTicketsAndComments(); // ✅ Call only after profile is loaded
      },
      error: err => console.error(err)
    });
  }

  private pad(n: number) { return String(n).padStart(2, '0'); }

   private toDateYYYYMMDD(d: Date): string {
    const y = d.getFullYear();
    const m = this.pad(d.getMonth() + 1);
    const day = this.pad(d.getDate());
    return `${y}-${m}-${day}`;
  }

  getUsers(): void {
    this.serv.getAllUsers().subscribe({
      next: (data: User[]) => {
        this.users = data;
        this.totalAdmin = data.filter(u => u.role === 'ADMIN').length;
        this.totalCsr = data.filter(u => u.role === 'CSR').length;
        this.totalCustomer = data.filter(u => u.role !== 'ADMIN' && u.role !== 'CSR').length;
        this.updateChartData();
      },
      error: err => console.error('Error fetching users:', err)
    });
  }

  getTicketsAndComments(): void {
    if (!this.user?.id) return;

    this.serv.getAllTicket(this.user.id).subscribe({
      next: (tickets: Ticket[]) => {
        this.tickets = tickets;
        this.totalTicket = tickets.length;

        // Count ticket status
        tickets.forEach(ticket => {
          switch (ticket.status?.toLowerCase()) {
            case 'pending': this.pending++; break;
            case 'in-progress': this.inprogress++; break;
            case 'open': this.open++; break;
            case 'resolve': this.resolve++; break;
          }
        });

        const commentRequests = tickets
          .filter(ticket => !!ticket.id)
          .map(ticket => this.serv.getComment(ticket.id!));

        if (commentRequests.length > 0) {
          forkJoin(commentRequests).subscribe({
            next: (results: Comment[][]) => {
              results.forEach(comments => {
                comments.forEach(comment => {
                  this.comments.push(comment);
                  if (comment.userId === this.user.id) {
                    this.your++;
                  } else {
                    this.another++;
                  }
                  this.totalComment++
                });
              });
              this.updateChartData();
            },
            error: err => console.error('Error fetching comments:', err)
          });
        } else {
          this.updateChartData();
        }
      },
      error: err => console.error('Error fetching tickets:', err)
    });
  }

  updateChartData(): void {
    this.callsData = [this.totalAdmin, this.totalCustomer, this.totalCsr];
    this.messagesData = [this.pending, this.inprogress, this.open, this.resolve];
    this.commentData = [this.your, this.another];
  }

  generatePdfWithCharts() {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: [200, 360]
  });

  doc.setFontSize(18);
  doc.text('Customer Analysis Report with Charts', 14, 20);

  let y = 30;

  // KPI data
  doc.setFontSize(14);
  if (this.user.role === 'ADMIN') {
    doc.text(`Total Users: ${this.users.length}`, 14, y);
    y += 10;
  }
  doc.text(`Total Tickets: ${this.totalTicket}`, 14, y); y += 10;
  doc.text(`Total Comments: ${this.comments.length}`, 14, y); y += 10;
  doc.text(`Your Comments: ${this.your}`, 14, y); y += 20;

  // Function with page break
  const addCanvasImage = (canvas: HTMLCanvasElement, title: string, posY: number) => {
    if (posY > 350) { // if near bottom of page
      doc.addPage();
      posY = 20;
    }
    const imgData = canvas.toDataURL('image/png');
    doc.setFontSize(14);
    doc.text(title, 14, posY);
    doc.addImage(imgData, 'PNG', 14, posY + 5, 180, 80);
    return posY + 90;
  };

  if (this.user.role === 'ADMIN' && this.callsChart) {
    y = addCanvasImage(this.callsChart.nativeElement, 'User Roles', y);
  }
  if (this.messagesChart) {
    y = addCanvasImage(this.messagesChart.nativeElement, 'Ticket Status', y);
  }
  if (this.commentsChart) {
    y = addCanvasImage(this.commentsChart.nativeElement, 'Comments Source', y);
  }

  doc.save('customer-analysis-with-charts.pdf');
}

start:any;
end:any;

filter(start : Date , end : Date){
  // console.log(date);
    this.serv.getUserByDate(start,end).subscribe({
     next: (data: User[]) => {
        this.users = data;
        this.totalAdmin = data.filter(u => u.role === 'ADMIN').length;
        this.totalCsr = data.filter(u => u.role === 'CSR').length;
        this.totalCustomer = data.filter(u => u.role !== 'ADMIN' && u.role !== 'CSR').length;
        this.updateChartData();
      },
      error: err => console.error('Error fetching users:', err)
    });

    this.serv.getTicketByDate(start,end).subscribe({
       next: (tickets: Ticket[]) => {
        this.tickets = tickets;
        this.totalTicket = tickets.length;

        // Count ticket status
        tickets.forEach(ticket => {
          switch (ticket.status?.toLowerCase()) {
            case 'pending': this.pending++; break;
            case 'in-progress': this.inprogress++; break;
            case 'open': this.open++; break;
            case 'resolve': this.resolve++; break;
          }
        });
        this.updateChartData();
      },
      error: err => console.error('Error fetching tickets:', err)
    });

    this.serv.getCommentByDate(start,end).subscribe({
      next:(data)=>{
        this.comments=data;
      },error:err=>console.log(err)
    });
}

isOnFilter:boolean=false
isFilter(){
  this.isOnFilter=!this.isOnFilter;
}




}

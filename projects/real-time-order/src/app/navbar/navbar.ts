import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule, Location } from '@angular/common';
import { UserService } from '../services/user-service';
import { User } from '../interfaces/user';
import { Profile } from '../profile/profile';
import { SearchService } from '../services/search.service';
import { Order } from '../interfaces/order';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { Notification } from '../interfaces/notification';
import { NotificationService } from '../services/notification-service.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [FormsModule, Profile,CommonModule], // Only standalone components or modules
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class Navbar implements OnInit{

  user: User = {
    id: 0,
    username: '',
    email: '',
    password: '',
    createAt: new Date(),
    role: '',
    orders:[],
    addresses:[]
  };
    notifications: string[] = [];  // SSE or API notifications
showNotifications: boolean = false;

  cartItemCount = 3;
  logoPath = 'assets/images/image1.jpg';
  isCollapsed = true;
  showMenu = false;
  showProfileModal = false;
  isProfileOpen = false;
orders : Order[]=[]
  latitude: number | null = null;
  longitude: number | null = null;
  currentAddress = 'add your location';
  sseSub?: Subscription;
  editUser: any = { ...this.user };

  constructor(
    private serv: UserService,
    private router: Router,
    @Inject(Location) private loc: Location,
    @Inject(HttpClient) private http: HttpClient,
    private searchService: SearchService     ,   // ✅ NEW
    private notificationService : NotificationService
  ) {

  }
  ngOnInit(): void {
    this.getMe();
    this.getCurrentLocation();
      this.sseSub = this.notificationService.notifications$.subscribe((list) => {
        console.log(list)
        if(list.length>0)
        this.getMe();
      //  this.getNotification(this.user.id)
    });
  }

  toggleSearch() { this.isCollapsed = !this.isCollapsed; }

  onSearchChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    console.log(value)
    this.searchService.setSearchTerm(value);    // Send to service
  }

  getMe() {
    this.serv.getMe().subscribe({
      next: (data: User) => {this.user = data
        console.log(this.user)
         if(this.user?.role=='ADMIN'){
           this.router.navigate(['admin'])
          }
        this.orders=this.user.orders
        this.getNotification(this.user.id)
      },
      error: (err) => {console.error(err)
      // this.router.navigate(['home'])}
      }
    });
  }

  back() { this.loc.back(); }

getCurrentLocation() {
  if (!navigator.geolocation) {
    alert('Geolocation not supported');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      this.latitude = pos.coords.latitude;
      this.longitude = pos.coords.longitude;

      try {
        // Original Nominatim API URL
        const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${this.latitude}&lon=${this.longitude}`;

        // Use proxy to avoid 403 & CORS errors
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(nominatimUrl)}`;

        const response: any = await this.http.get(proxyUrl).toPromise();
        const data = JSON.parse(response.contents);

        const addr = data.address;
        this.currentAddress = [
          addr.house_number,
          addr.city || addr.town,
          addr.state,
          addr.postcode,
          addr.country,
        ]
          .filter(Boolean)
          .join(', ');
      } catch (err) {
        console.error(err);
        // alert('Unable to fetch address from location');
      }
    },
    () => alert('Enable GPS to get location'),
    { enableHighAccuracy: true }
  );
}

  logout() {
    this.showMenu = false;
    this.router.navigate(['/logout']);
  }

  updateProfile() {
    this.showMenu = false;
    this.router.navigate(['/profile']);
  }

    showOrder() {
    this.showMenu = false;
    this.router.navigate(['/orderDetail']);
  }

    showHome() {
    this.showMenu = false;
    this.router.navigate(['/home']);
  }

  saveProfile() {
    this.user = { ...this.editUser };
    this.showProfileModal = false;
    alert('Profile updated successfully!');
  }

  goToProfile() { this.router.navigate(['/profile']); }
  openProfile() { this.isProfileOpen = true; }
  closeProfile() { this.isProfileOpen = false; }

  getpdf(){
    this.router.navigate(['history']);
  }

    delivered: Order[] = [];
  totalShopping = 0;
downloadInvoice(status: string) {
    this.delivered = []; // Reset previous delivered orders
    this.totalShopping = 0;

    // Filter delivered orders
    for (let o of this.orders) {
      if (o.status === 'DELIVERED') {
        this.delivered.push(o);
      }
    }

    if (this.delivered.length === 0) {
      alert('No delivered orders to download.');
      return;
    }

    const doc = new jsPDF();
    let yPosition = 20;

    doc.setFontSize(18);
    doc.text('Invoice', 14, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    doc.text(`Customer: ${this.user.username}`, 14, yPosition);
    yPosition += 10;

    // Loop through delivered orders
    for (let d of this.delivered) {
      doc.text(`Order ID: ${d.id}`, 14, yPosition);
      yPosition += 6;
      doc.text(`Status: ${d.status}`, 14, yPosition);
      yPosition += 6;

      if (d.orderItems && d.orderItems.length > 0) {
        autoTable(doc, {
          startY: yPosition,
          head: [['Product', 'Quantity', 'Price', 'Total']],
          body: d.orderItems.map(i => [
            i.productName,
            i.quantity,
            i.unitPrice.toFixed(2),
            (i.quantity * i.unitPrice).toFixed(2)
          ]),
          theme: 'grid',
          styles: { fontSize: 10 }
        });

        // Cast doc as any to access lastAutoTable
        yPosition = (doc as any).lastAutoTable?.finalY + 10 || yPosition + 40;
      }

      this.totalShopping += d.totalAmmount;
    }

    doc.text(`Total Shopping: ${this.totalShopping.toFixed(2)}`, 14, yPosition);
    doc.save('delivered_orders.pdf');
  }



  getNotification(userid : number){
    console.log(userid)
        this.serv.getNotification(userid).subscribe({
          next: (data) => {
            this.notifications = data.reverse(); // latest first
            console.log('123456789');
            console.log(data);
          },
          error: (err) => console.error('❌ DB Notification Fetch Error:', err)
        });
  }


clearNotifications(){
  this.getMe();
  if(this.user?.id)
 this.serv.deleteNotification(this.user.id).subscribe({
          next: (data) => {
            console.log('Notifications cleared');
            // Optional: reset local notifications array
            this.notifications = [];
            alert(data.message)
            this.toggleNotifications();
          },
          error: (err) => console.error('Error clearing notifications', err)
        });
}
toggleNotifications() {
  this.showNotifications = !this.showNotifications;
}




    goToNotification(notification: Notification) {
    switch (notification.type) {
      case 'ORDER':
        this.notificationService.setRefId(notification.referenceId); // 🔥 emit trigger
      this.router.navigate(['orderDetail'])
        break;

      case 'PRODUCT':
        this.notificationService.setRefId(notification.referenceId);
        this.router.navigate(['product/detail']);
        break;

      case 'USER':
        this.notificationService.setRefId(notification.referenceId);
        // this.isopen = 'user';
        break;

      default:
        alert('ℹ️ Unknown notification type.');
        break;
    }
    if(notification){
      this.serv.deleteNotificationById(notification.id).subscribe({
        next:(data)=>{
          console.log(data);
          this.getMe();
        },error:(err)=>{
            console.log(err)
        }
      })
    }
  }

}


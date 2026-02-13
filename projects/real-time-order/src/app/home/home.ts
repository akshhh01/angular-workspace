import { of } from 'rxjs';
import { Component, Inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ProductService } from '../services/product-service';
import { Product } from '../interfaces/product';
import { OrderItem } from '../interfaces/order-item';
import { OrderService } from '../services/order-service';
import { UserService } from '../services/user-service';
import { User } from '../interfaces/user';
import { Router } from '@angular/router';
import { Order } from '../interfaces/order';
import { Navbar } from '../navbar/navbar';
import { SearchService } from '../services/search.service';
import { Category } from '../interfaces/category';
import { json } from 'body-parser';
import { NotificationService } from '../services/notification-service.service';

@Component({
  selector: 'app-home',
  imports: [Navbar, FormsModule, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  [x: string]: any;
  items = Array(10).fill(0);

  categories: Category[] = [];
  currentuser: User = {
    id: 0,
    username: '',
    email: '',
    password: '',
    createAt: new Date(),
    role: '',
    orders: [],
    addresses: [],
  };

  orderItem: OrderItem = {
    id: 0,
    productId: 0,
    productName: '',
    orderId: 0,
    quantity: 0,
    unitPrice: 0,
  };
  address = {
    id: 0,
    fullAddress: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    mobile: '',
    userId: 0,
  };

  filteredProducts: Product[] = [];
  order: Order | undefined = undefined;

  imageUrls: string[] = [
    'https://static.wixstatic.com/media/c837a6_f58829a26e594ca3aa72383e19cf39b9~mv2.png/v1/fill/w_1901,h_706,al_r,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/c837a6_f58829a26e594ca3aa72383e19cf39b9~mv2.png',
    'https://www.shutterstock.com/image-illustration/notebook-laptop-white-screen-mockup-260nw-2196552485.jpg',
    'https://static.vecteezy.com/system/resources/previews/007/445/718/non_2x/empty-white-screen-laptop-coffee-cup-and-vase-placed-on-a-white-desk-in-the-office-the-concept-for-business-technology-internet-design-programmer-close-up-selective-focus-blurred-background-photo.jpg',
  ];
  order1 = {
    userId: 0,
    addressId: 0,
    status: '',
    totalAmount: 0,
  };
  imageUrl: string = this.imageUrls[0];
  private currentIndex: number = 0;
  private intervalId: any;

  constructor(
    private searchService: SearchService,
    private user: UserService,
    @Inject(HttpClient) private http: HttpClient,
    private serv: ProductService,
    private oserv: OrderService,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.getAllProduct();
    this.searchService.searchTerm$.subscribe((term) => {
      this.filterProducts1(term);
    });
  }

  header = new HttpHeaders().set('content-type', 'application/json');
  public url = 'http://localhost:1111';

  ngOnInit() {
    this.user.getMe().subscribe({
      next: (data: User) => {
        this.currentuser = data;
      },
      error: (err) => {
        console.log(err);
      },
    });

    this.http.post(this.url + '/api/analytics/visitor', {}).subscribe({
      next: (data: any) => console.log('Visitor counted'),
      error: (err) => console.error(err),
    });

    this.intervalId = setInterval(() => {
      this.currentIndex = (this.currentIndex + 1) % this.imageUrls.length;
      this.imageUrl = this.imageUrls[this.currentIndex];
    }, 5000);
  }

  ngOnDestroy() {
    clearInterval(this.intervalId); // Important to prevent memory leaks
  }

  detailProd: Product | undefined = undefined;
  allproduct: Product[] = [];
  getAllProduct(): void {
    this.serv.getCategories().subscribe({
      next: (data: Category[]) => {
        this.allproduct = [];
        this.categories = data;
        for (let cat of this.categories) {
          // ✅ Safely assign image if product exists
          cat.image = cat.products[0]?.imageData || '';
          for (let it of cat.products) {
            if (it.stock > 0) {
              this.allproduct.push(it);
            }
          }
        }
        console.log(this.categories);
        this.filteredProducts = [...this.allproduct];
        // localStorage.setItem('categories', JSON.stringify(this.categories));
      },
      error: (err) => console.error('Error fetching products:', err),
    });
  }

  filterProducts(term: string) {
    if (!term.trim()) {
      this.filteredProducts = [...this.allproduct]; // empty search -> show all
    } else {
      const lower = term.toLowerCase();
      this.filteredProducts = this.allproduct.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.category.toLowerCase().includes(lower)
      );
    }
  }

  setDetail(detail: Product) {
    this.orderItem.productId = detail.id;
    this.orderItem.productName = detail.name;
    this.orderItem.unitPrice = detail.price;
    this.orderItem.quantity = 1;
    this.detailProd = detail;
    console.log(this.detailProd);
  }

  removeDetail() {
    this.detailProd = undefined;
  }

  addtocart: Product[] = [];
  addToCart(prod: Product) {
    const storedCart = localStorage.getItem('addtocart');
    this.addtocart = storedCart ? JSON.parse(storedCart) : [];
    this.addtocart.push(prod);
    localStorage.setItem('addtocart', JSON.stringify(this.addtocart));
    alert('product is saved in  cart');
    this.detailProd = undefined;
  }
  itemIncrease(item: OrderItem): void {
    item.quantity++;
    this.orderItem = item;
  }

  itemDecrease(item: OrderItem): void {
    if (item.quantity > 1) {
      item.quantity--;
      this.orderItem = item;
    }
  }
  totalAmount = 0;

  productBuy() {
    this.address.userId = this.currentuser.id;
    console.log(this.detailProd);
    this.oserv.addAddress(this.address).subscribe({
      next: (data: any) => {
        this.address = data;
        this.order1.userId = this.currentuser.id;
        this.order1.status = 'PLACED';
        this.order1.addressId = this.address.id;
        alert('address saved');
        const orderRequest = {
          userId: this.currentuser.id,
          addressId: this.address.id,
          status: 'PLACED',
          orderItems: [
            {
              orderId: 0,
              productId: this.orderItem.productId,
              quantity: this.orderItem.quantity,
              unitPrice: this.orderItem.unitPrice,
            },
          ],
        };

        this.closeModal();
        this.oserv.orderPlace(orderRequest).subscribe({
          next: (data: any) => {
            this.order = data;
            console.log(this.order);
            alert('your order placed id ' + data.id);
            this.detailProd = undefined;
          },
          error: (err) => {
            alert(err.error.message);
          },
        });
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  latitude: number | null = null;
  longitude: number | null = null;
  currentAddress: string = '';

  // Get live location
  getCurrentLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.latitude = position.coords.latitude;
          this.longitude = position.coords.longitude;
          console.log('📍 Latitude:', this.latitude);
          console.log('📍 Longitude:', this.longitude);
          this.reverseGeocode(this.latitude, this.longitude);
        },
        (error) => {
          console.error('❌ Error getting location:', error);
          alert('Unable to fetch location. Please enable GPS.');
        },
        { enableHighAccuracy: true }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }

  // Reverse geocode using Nominatim (Free)
  reverseGeocode(lat: number, lng: number) {
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data && data.address) {
          const addr = data.address;
          this.currentAddress = [
            addr.house_number,
            addr.road,
            addr.suburb || addr.neighbourhood || addr.village,
            addr.city || addr.town,
            addr.state,
            addr.postcode,
            addr.country,
          ]
            .filter(Boolean)
            .join(', ');

          // Autofill form fields
          this.address.fullAddress = this.currentAddress;
          this.address.city = addr.city || addr.town || '';
          this.address.state = addr.state || '';
          this.address.pincode = addr.postcode || '';
          this.address.landmark =
            addr.suburb || addr.neighbourhood || addr.village || '';

          console.log('📌 Current Address:', this.currentAddress);
        } else {
          this.currentAddress = 'Unable to fetch address';
        }
      })
      .catch((err) => {
        console.error('⚠️ Reverse Geocode Error:', err);
        this.currentAddress = 'Unable to fetch address';
      });
  }

  // Save address
  saveAddress(form: NgForm) {
    if (form.invalid) {
      alert('⚠️ Please fill all required fields!');
      return;
    }
    console.log(this.detailProd);
    this.productBuy();
    this.closeModal();
  }

  showAddressModal: boolean = false;

  // Open Address Modal
  orderPlace1() {
    this.showAddressModal = true;
  }

  // Close modal when clicking outside
  closeModal() {
    this.showAddressModal = false;
  }

  handleClick(product: any, sectionId: string) {
    // First, set the detail
    this.setDetail(product);

    // Then scroll smoothly after a short delay (if needed)
    setTimeout(() => {
      this.scrollToSection(sectionId);
    }, 100); // 100ms delay is enough
  }

  scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      const yOffset = 350; // scroll offset if you want to leave space on top
      const y = element.getBoundingClientRect().top + window.scrollY - yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  showProducts(cat: Category): void {
    // localStorage.setItem('categories' , JSON.stringify(this.categories));// list of category
    this.notificationService.setRefId(cat.id);
    console.log(cat)
    this.router.navigate(['/showproduct']); // 👈 navigate with id
  }

  viewAll() {
    // localStorage.setItem('categories' , JSON.stringify(this.categories));  // list of category
    this.router.navigate(['/showproduct']);
  }
  isSearching: boolean = false; // 👈 Add this line

  filterProducts1(term: string) {
    const trimmed = term.trim();
    if (!trimmed) {
      this.filteredProducts = [...this.allproduct];
      this.isSearching = false; // 👈 Show default sections again
    } else {
      const lower = trimmed.toLowerCase();
      this.filteredProducts = this.allproduct.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.category.toLowerCase().includes(lower)
      );
      this.isSearching = true; // 👈 Hide default sections, show filtered data
    }
  }
    getDetail(prod: Product) {
    this.notificationService.setRefId(prod.id)
    console.log(prod)
    this.router.navigate(['product/detail']);
  }
}

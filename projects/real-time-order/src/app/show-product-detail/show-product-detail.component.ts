import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../services/product-service';
import { OrderService } from '../services/order-service';
import { UserService } from '../services/user-service';
import { Product } from '../interfaces/product';
import { Category } from '../interfaces/category';
import { User } from '../interfaces/user';
import { Address } from '../interfaces/address';
import { Navbar } from "../navbar/navbar";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { get } from 'http';
import { NotificationService } from '../services/notification-service.service';
import { Subscription } from 'rxjs';
import { SearchService } from '../services/search.service';

@Component({
  selector: 'app-show-product-detail',
  templateUrl: './show-product-detail.component.html',
  styleUrls: ['./show-product-detail.component.css'],
  imports: [Navbar,CommonModule,FormsModule],
})
export class ShowProductDetailComponent implements OnInit {
  detailprod?: Product;
  relatedProducts: Product[] = [];
  isLoading = true;
  cartQty = 1;
  user: User | null = null;
  newAddress: Address = { id: 0, fullAddress: '', city: '', state: '', userId: 0 };
  addresses : Address[]=[]
  isadd = false;
  ispayment = false;
  paymentMethods: string[] = ['UPI', 'Credit/Debit Card', 'Net Banking', 'Cash on Delivery'];
  selectedMethod: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private orderService: OrderService,
    private userService: UserService,
       private searchService: SearchService,
    private notificationService : NotificationService
  ) {}

  sseSub?: Subscription;

getMe(){
   this.userService.getMe().subscribe({
  next: (data) => {
    console.log(data)
    this.user = data;
    this.addresses = this.user?.addresses || []; // fallback to empty array
    if(!this.user?.id){
      alert('login first !')
      this.router.navigate(['login'])
    }
    if(this.user?.role!='CUSTOMER'){
           alert('unauthorize access ');
           this.router.navigate(['login'])
    }
  }
});
}
 refId: any;
  refIdSub: any;

  ngOnInit(): void {
      this.searchService.searchTerm$.subscribe((term) => {
      this.filterProducts1(term);
    });
       this.refIdSub = this.notificationService.refIdChanged.subscribe(
    (id: any) => {
      console.log(id);
        if(id!=null&&id!=undefined)
          this.refId=id;
        this.getProd();
          }
  );


this.getMe();

    this.sseSub = this.notificationService.notifications$.subscribe((list) => {
          //  window.location.reload();
          if(list.length>0){
              this.getProd();
          }
    });


  }
allproduct : Product[]=[]

getProd(){
    this.productService.getCategories().subscribe({
        next: (categories: Category[]) => {
          if(this.refId!=null && this.refId!=undefined){
          console.log(this.refId);
        for (let category of categories) {
          const prod = category.products.find((p) => p.id === this.refId);
          console.log(prod)
          if (prod) {
            this.detailprod = prod;
            this.cartQty=prod.stock>0?1:0
            this.relatedProducts = category.products.filter((p) => p.id !== this.refId && p.stock > 0);
            break;
          }
        }}
        else{
          this.allproduct = categories.flatMap((c)=> c.products.filter((p) => p.stock>0));
          console.log(this.allproduct)
        }
            this.allproduct = categories.flatMap((c) => c.products.filter((p) => p.stock>0));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching product data', err);
        this.isLoading = false;
      },
    });
}
istock:boolean=false;
stock=''



increaseQty() {
  if (this.detailprod && this.cartQty < this.detailprod.stock) {
    this.cartQty++;
    this.istock = false; // hide message when valid
  } else {
    this.istock = true;
    this.stock = 'More stock not available!';
  }
}

decreaseQty() {
  if (this.cartQty > 1) {
    this.cartQty--;
    this.istock = false;
  }
}

  // Navigate to another product
  getDetail(product: Product) {
      this.notificationService.setRefId(product.id);
    // this.router.navigate(['/product/detail']);
    // window.location.reload(); // reload to fetch new product
        this.productService.getCategories().subscribe({
      next: (categories: Category[]) => {
        for (let category of categories) {
          const prod = category.products.find((p) => p.id === product.id);
          if (prod) {
            this.detailprod = prod;
            this.relatedProducts = category.products.filter((p) => p.id !== product.id && p.stock > 0);
            break;
          }
        }
            this.allproduct = categories.flatMap((c) => c.products.filter((p) => p.stock>0));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching product data', err);
        this.isLoading = false;
      },
    });
  }

  // CART
  addToCart() {
     this.getMe();
    if(!this.user?.id){
         alert('login first !')
           this.router.navigate(['login'])
    }else{
    if (!this.detailprod) return;
    const storedCart = localStorage.getItem('addtocart');
    let carts = storedCart ? JSON.parse(storedCart) : [];
    if (!Array.isArray(carts)) carts = [];
    carts.push({
      id: this.detailprod.id,
      name: this.detailprod.name,
      description: this.detailprod.description,
      price: this.detailprod.price,
      quantity: this.cartQty,
      stock: this.detailprod.stock,
      image: this.detailprod.imageData,
    });
    localStorage.setItem('addtocart', JSON.stringify(carts));
    alert(`${this.detailprod.name} added to cart`);
  }
  }

  // ADDRESS MODAL
  openAdd() {
    this.getMe();
    if(!this.user?.id){
         alert('login first !')
           this.router.navigate(['login'])
    }else
    this.isadd = true;
  }

  closeAdd() {
    this.isadd = false;
  }

  getCurrentLocation(): void {
    if (!navigator.geolocation) {
      alert('Geolocation not supported.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => this.reverseGeocode(pos.coords.latitude, pos.coords.longitude),
      () => alert('Unable to fetch location. Please enable GPS.'),
      { enableHighAccuracy: true }
    );
  }

  private reverseGeocode(lat: number, lng: number): void {
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.address) {
          const addr = data.address;
          const current = [
            addr.house_number,
            addr.road,
            addr.suburb || addr.neighbourhood,
            addr.city || addr.town,
            addr.state,
            addr.postcode,
            addr.country,
          ]
            .filter(Boolean)
            .join(', ');
          this.newAddress.fullAddress = current;
          this.newAddress.city = addr.city || addr.town || '';
          this.newAddress.state = addr.state || '';
        } else alert('Unable to fetch address');
      })
      .catch(() => alert('Reverse Geocode Error'));
  }

  confirmAddress(form: any) {
    if (!form.valid) return;
    this.isadd = false;
    this.ispayment = true;
  }

  closePayment(){
    this.ispayment=false
  }

  // PAYMENT
  selectMethod(method: string) {
    this.selectedMethod = method;
  }

  confirmPayment() {
    if (!this.selectedMethod) {
      alert('Please select a payment method!');
      return;
    }
    if (!this.detailprod || !this.user) return;
      this.newAddress.userId=this.user.id
    this.orderService.addAddress(this.newAddress).subscribe({
      next:(data)=>{
        this.newAddress=data;

    // Prepare order request
    if(!this.detailprod || !this.user){return}
    const orderRequest = {
      userId: this.user.id,
      status: 'PLACED',
      addressId: this.newAddress.id,
      paymentType: this.selectedMethod,
      orderItems: [
        { orderId: 0, productId: this.detailprod.id, quantity: this.cartQty },
      ],
    };

 this.orderService.orderPlace(orderRequest).subscribe({
      next: (data: any) => {
        alert(`Order placed! ID: ${data.id}`);
        localStorage.removeItem('addtocart');
        this.ispayment = false;
      },
      error: (err) => console.error(err),
    });
      },
      error:(err)=>{
        alert('some thing went wrong !');
        console.log(err);
      }
    });

  }

  filteredProducts: Product[] = [];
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

  isSearching: boolean = false;

}

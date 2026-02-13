import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { Location } from '@angular/common';
import { OrderService } from '../services/order-service';
import { UserService } from '../services/user-service';
import { Navbar } from '../navbar/navbar';

import { Product } from '../interfaces/product';
import { User } from '../interfaces/user';
import { Order } from '../interfaces/order';
import * as e from 'express';
import { Address } from '../interfaces/address';

export interface Cart {
  id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  stock: number;
  image: string;
  total : number
}

@Component({
  selector: 'app-add-to-cart',
  standalone: true,
  imports: [Navbar, FormsModule, CommonModule],
  templateUrl: './add-to-cart.html',
  styleUrls: ['./add-to-cart.css'],
})
export class AddToCart implements OnInit {
  newAddress: Address = { id: 0, fullAddress: '', city: '', state: '', userId: 0 };
  cart: Cart = { id: 0, name: '', description: '', price: 0, quantity: 0, stock: 0, image: '' ,total:0};
  carts: Cart[] = [];
  totalQuantity = 0;
  totalAmount = 0;
  user: User | null = null;
  order: Order | null = null;
  showAddressModal = false;
  private tempSingleItem: Cart[] | null = null;

  constructor(
    private serv: OrderService,
    private userv: UserService,
    private http: HttpClient,
   @Inject(Location) private loc: Location
  ) {}

  ngOnInit(): void {
    this.userv.getMe().subscribe({
      next: (data) => {
        (this.user = data)
      },
      error: (err) => console.error('User Fetch Error:', err),
    });

    const stored = localStorage.getItem('addtocart');
    if (stored) {
      this.carts= JSON.parse(stored);
      for(let c of this.carts){
        c.total=c.quantity*c.price
      }
    }
    this.calculate();
  }


  formatNumber(val: number): string {
    return new Intl.NumberFormat('en-IN').format(val);
  }

  closeModal(): void {
    this.showAddressModal = false;
  }

    getDetail(prod: Cart) {
    this.cart = { id: prod.id, name: prod.name, description: prod.description, price: prod.price, quantity: 1, stock: prod.stock, image: prod.image ,total:prod.total };
  }


  isadd: boolean = false;

// Correct updateLocalStorage to save the full cart array
private updateLocalStorage(): void {
  localStorage.setItem('addtocart', JSON.stringify(this.carts));
}

// Corrected calculate() to reset totals before summing
calculate() {
  this.totalAmount = 0;
  this.totalQuantity = 0;
  for (let c of this.carts) {
    c.total = c.quantity * c.price;
    this.totalAmount += c.total;
    this.totalQuantity += c.quantity;
  }
}

// Increase quantity
itemIncrease(i: number): void {
  const item = this.carts[i];
  if (item.quantity < item.stock) {
    item.quantity++;
    item.total = item.quantity * item.price;
    this.updateLocalStorage();
  } else alert('⚠️ Stock not available');
  this.calculate();
}

// Decrease quantity
itemDecrease(i: number): void {
  const item = this.carts[i];
  if (item.quantity > 1) {
    item.quantity--;
    item.total = item.quantity * item.price;
    this.updateLocalStorage();
  }
  this.calculate();
}

// Remove item
removeItem(i: number): void {
  this.carts.splice(i, 1);
  this.updateLocalStorage();
  this.calculate();
}

// Add to cart
addToCart() {
  if (!this.cart.id) { alert('Cart is empty'); return; }
  this.carts.push({ ...this.cart }); // copy to avoid reference issues
  this.updateLocalStorage();
  alert(`${this.cart.name} added to cart!`);
  this.cleanCart();
}




  getCurrentLocation(): void {
    if (!navigator.geolocation) { alert('Geolocation not supported.'); return; }
    navigator.geolocation.getCurrentPosition(
      pos => this.reverseGeocode(pos.coords.latitude, pos.coords.longitude),
      () => alert('Unable to fetch location. Please enable GPS.'),
      { enableHighAccuracy: true }
    );
  }

  private reverseGeocode(lat: number, lng: number): void {
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
      .then(res => res.json())
      .then(data => {
        if (data?.address) {
          const addr = data.address;
          const current = [addr.house_number, addr.road, addr.suburb || addr.neighbourhood, addr.city || addr.town, addr.state, addr.postcode, addr.country]
            .filter(Boolean).join(', ');
          this.newAddress.fullAddress = current;
          this.newAddress.city = addr.city || addr.town || '';
          this.newAddress.state = addr.state || '';
        } else alert('Unable to fetch address');
      })
      .catch(() => alert('Reverse Geocode Error'));
  }

checkoutAll: boolean = false;  // false by default

openCheckout() {
  if (!this.user?.id) {
    alert('⚠️ Please login first!');
    return;
  }
  this.isadd = true;  // show address modal
  document.querySelector('.shopping-cart-container')?.classList.add('blur');

  // indicate it's a full-cart checkout (not single Buy Now)
  this.checkoutAll = true;
}



addAddressForCheckout(add: Address) {
  this.serv.addAddress(add).subscribe({
    next: (addr) => {
      this.newAddress = addr;

      // ensure unique address in user list
      const exists = this.user?.addresses.some(a => a.id === addr.id);
      if (!exists) this.user?.addresses.push(addr);

      // create one order with all cart items
      const orderItems = this.carts.map(c => ({
        orderId: 0,
        productId: c.id,
        quantity: c.quantity
      }));

      const orderRequest = {
        userId: this.user!.id,
        status: 'PLACED',
        addressId: addr.id,
        orderItems: orderItems
      };

      this.placeFullCartOrder(orderRequest);
    },
    error: (err) => {
      console.error(err);
      alert(err.error?.message || '❌ Failed to save address');
    }
  });
}

placeFullCartOrder(orderRequest: any) {
  this.serv.orderPlace(orderRequest).subscribe({
    next: (data: any) => {
      alert('🎉 Your order has been placed! Order ID: ' + data.id);
      this.carts = [];                        // clear cart
      this.updateLocalStorage();               // update localStorage
      this.calculate();                        // reset totals
      this.checkoutAll = false;
      this.loc.back();              // reset mode
    },
    error: (err) => console.error(err)
  });
}






  buyNow1() {
    this.closeAdd()
    this.openPayment();
  }

ispayment = false

    openPayment() {
    this.ispayment = true;
    document.querySelector('.showproduct-container')?.classList.add('blur');
  }

  closePAyment() {
    this.ispayment =false;
    document.querySelector('.showproduct-container')?.classList.remove('blur');
  }

  openAdd() {
    this.isadd = true;
    document.querySelector('.showproduct-container')?.classList.add('blur');
  }

  closeAdd() {
    this.isadd = false;
    // this.openPayment();
    document.querySelector('.showproduct-container')?.classList.remove('blur');
  }

// Clean current cart object
cleanCart() {
  this.cart = { id: 0, name: '', description: '', price: 0, quantity: 0, stock: 0, image: '', total: 0 };
}

// Open Buy Now modal
// openAdd(prod: Cart) {
//   this.cart = { ...prod, quantity: 1 };
//   this.isadd = true;
//   document.querySelector('.showproduct-container')?.classList.add('blur');
// }

// closeAdd() {
//   this.isadd = false;
//   document.querySelector('.showproduct-container')?.classList.remove('blur');
// }

buyNow(add: Address) {
  if (!this.user?.id) { alert('⚠️ Please login first!'); return; }

  add.userId = this.user.id;

  if (this.checkoutAll) {
    // 🟢 Place one order for ALL cart items
    this.addAddressForCheckout(add);
  } else {
    // 🔵 Old single-product Buy Now flow
    this.addAddress(add);
  }

  this.closeAdd();
}


// Add Address
addAddress(add: Address) {
  this.serv.addAddress(add).subscribe({
    next: (addr) => {
      this.newAddress = addr;

      // Push only if unique
      const exists = this.user?.addresses.some(a => a.id === addr.id);
      if (!exists) this.user?.addresses.push(addr);

      alert('✅ Address saved');

      // Place order for current cart item
      const orderRequest = {
        userId: this.user!.id,
        status: 'PLACED',
        addressId: addr.id,
        orderItems: [{ orderId: 0, productId: this.cart.id, quantity: this.cart.quantity }]
      };
      this.placeOrder(orderRequest);
    },
    error: (err) => {
      console.error(err);
      alert(err.error?.message || '❌ Failed to save address');
    }
  });
}

// Place order
placeOrder(orderRequest: any) {
  this.serv.orderPlace(orderRequest).subscribe({
    next: (data: any) => {
      alert('✅ Your order placed! Order ID: ' + data.id);
      this.carts = this.carts.filter(c => c.id !== this.cart.id);
      this.updateLocalStorage();
      this.newAddress = { id: 0, fullAddress: '', city: '', state: '', userId: 0 };
      this.calculate(); // recalculate totals
      this.cleanCart();
    },
    error: (err) => console.error(err)
  });
}




    paymentMethods: string[] = ['UPI', 'Credit/Debit Card', 'Net Banking', 'Cash on Delivery'];
  selectedMethod: string = '';

  selectMethod(method: string) {
    this.selectedMethod = method;
  }

  confirmPayment() {
    if (!this.selectedMethod) {
      alert("Please select a payment method!");
      return;
    }
    console.log(this.newAddress);
    alert(`You selected: ${this.selectedMethod}`);
    // this.addAddress();
      this.buyNow(this.newAddress);
    this.closePAyment();
  }
}

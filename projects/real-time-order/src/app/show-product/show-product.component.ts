import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Navbar } from '../navbar/navbar';
import { Product } from '../interfaces/product';
import { Category } from '../interfaces/category';
import { UserService } from '../services/user-service';
import { User } from '../interfaces/user';
import { SearchService } from '../services/search.service';
import { Subscription } from 'rxjs';
import { ProductService } from '../services/product-service';
import { NotificationService } from '../services/notification-service.service';

@Component({
  selector: 'app-show-product',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './show-product.component.html',
  styleUrls: ['./show-product.component.css'],
})
export class ShowProductComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  selectedCategory?: Category;
  pageSize = 4;
  currentCategoryPage = 1;
  totalCategoryPages = 1;
  pagedCategories: Category[] = [];
  user?: User;
  filteredProducts: Product[] = [];
  minPrice = 0;
  maxPrice = 0;
  maxProductPrice = 0;
  latestSearchTerm = '';
  searchSub?: Subscription;
  refIdSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userv: UserService,
    private searchService: SearchService,
    private pserv: ProductService,
    private notificationService: NotificationService
  ) {}
  sseSub?: Subscription;
 refId: any;
  ngOnInit(): void {
    this.getMe();
    this.loadCategories();

    // ✅ Live search subscription
    this.searchSub = this.searchService.searchTerm$.subscribe((term) => {
      this.latestSearchTerm = term.trim().toLowerCase();
      this.applyFilter();
    });

    // ✅ Handle category selection by RefId (from notifications or navbar)
    this.refIdSub = this.notificationService.refIdChanged.subscribe((id: any) => {
      this.loadCategories();
      if (id != null && id !== undefined) {
        console.log('🔁 RefId received:', id);
        console.log(this.categories)
        this.refId=id;
        this.getRefId();
      }else{
        this.loadCategories();
        }
    });

        this.sseSub = this.notificationService.notifications$.subscribe((list) => {
          //  window.location.reload();
          if(list.length>0){
              if(this.refId && this.refId!=null && this.refId!=undefined){
                this.getRefId()
              }else
              this.loadCategories();
          }
    });
  }

  getRefId(){
    // this.refId=id
      this.pserv.getCategories().subscribe({
      next: (data: Category[]) => {
        this.categories = data;
        for (let cat of this.categories) {
          cat.image = cat.products[0]?.imageData || '';
        }
 const matchedCategory = this.categories.find((c) => c.id === this.refId);
        console.log(matchedCategory)
        if (matchedCategory) {
          this.selectCategory(matchedCategory);
        } else {
          console.warn('⚠️ No matching category found for ID:', this.refId);
        }
        this.totalCategoryPages = Math.ceil(this.categories.length / this.pageSize);
        this.updatePagedCategories();
        this.applyFilter();
      },
      error: (err) => console.error('Error fetching categories:', err),
    });
  }

  // ✅ Get current logged user
  getMe() {
    this.userv.getMe().subscribe({
      next: (data: User) => {
        this.user = data;
        if (this.user?.role !== 'CUSTOMER') {
          alert('Unauthorized access');
          this.router.navigate(['login']);
        }
      },
      error: (err) =>{console.log(err)}
    });
  }

  // ✅ Fetch categories and assign images
  loadCategories() {
    this.pserv.getCategories().subscribe({
      next: (data: Category[]) => {
        this.categories = data;
        for (let cat of this.categories) {
          cat.image = cat.products[0]?.imageData || '';
        }
        this.totalCategoryPages = Math.ceil(this.categories.length / this.pageSize);
        this.updatePagedCategories();
        this.applyFilter();
      },
      error: (err) => console.error('Error fetching categories:', err),
    });
  }

  // ✅ Prevent memory leaks
  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
    this.refIdSub?.unsubscribe();
  }

  // ✅ Pagination Logic
  updatePagedCategories() {
    const start = (this.currentCategoryPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.pagedCategories = this.categories.slice(start, end);
  }

  nextCategoryPage() {
    if (this.currentCategoryPage < this.totalCategoryPages) {
      this.currentCategoryPage++;
      this.updatePagedCategories();
    }
  }

  prevCategoryPage() {
    if (this.currentCategoryPage > 1) {
      this.currentCategoryPage--;
      this.updatePagedCategories();
    }
  }

  // ✅ Select specific category
  selectCategory(cat: Category) {
    this.refId=cat.id
    this.selectedCategory = cat;
    console.log('🟢 Selected Category:', this.selectedCategory);
    this.minPrice = 0;
    this.maxPrice = 0;
    this.applyFilter();
  }

  // ✅ Show all categories/products
  showAll() {
    this.refId=null
    this.selectedCategory = undefined;
    this.minPrice = 0;
    this.maxPrice = 0;
    this.applyFilter();
  }

  // ✅ Price filter events
  onPriceChange() {
    this.applyFilter();
  }

  resetPriceFilter() {
    this.minPrice = 0;
    this.maxPrice = 0;
    this.applyFilter();
  }

  // ✅ Combined filter logic (search + category + price)
  applyFilter(): void {
    let products = this.selectedCategory
      ? this.selectedCategory.products
      : this.categories.flatMap((c) => c.products);

    // In-stock only
    products = products.filter((p) => p.stock > 0);

    // Search filter
    if (this.latestSearchTerm) {
      products = products.filter((p) =>
        p.name.toLowerCase().includes(this.latestSearchTerm)
      );
    }

    // Price range filter
    products = products.filter(
      (p) =>
        p.price >= this.minPrice &&
        (this.maxPrice === 0 || p.price <= this.maxPrice)
    );

    this.filteredProducts = products;
    this.updateMaxPrice();
  }

  // ✅ Recalculate max price for slider
  private updateMaxPrice() {
    const prices = this.filteredProducts.map((p) => p.price);
    this.maxProductPrice = prices.length ? Math.max(...prices) : 0;
  }

  // ✅ Navigate to product detail
  getDetail(prod: Product) {
    this.notificationService.setRefId(prod.id)
    console.log(prod)
    this.router.navigate(['product/detail']);
  }
}

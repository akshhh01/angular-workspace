import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../services/product-service';
import { Product } from './../interfaces/product';
import { Category } from '../interfaces/category';
import { NotificationService } from '../services/notification-service.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './product-management.html',
  styleUrls: ['./product-management.css']
})
export class ProductManagement implements OnInit {

  visitors = 3467;
  recovery = 45.1;
   cates : Category[] = []
  categories: string[] = [];
  allProducts: Product[] = [];
  paginatedProducts: Product[] = [];

  addprod: Product = {
    id: 0,
    name: '',
    description: '',
    category: '',
    price: 0,
    stock: 0,
    imageData: '',
    isActive:''
  };

  selectedFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  isAddProd: boolean = false;
  isEditMode: boolean = false;

  // Pagination
  currentPage = 1;
  pageSize = 6;
  totalPages = 0;

  constructor(private serv: ProductService,private notificationService : NotificationService) {}
refIdSub:any
refId : any
  ngOnInit(): void {
    this.getAllProduct();
     this.refIdSub = this.notificationService.refIdChanged.subscribe(
    (id: any) => {
      if (id !== null) {
        console.log('🔥 RefId Changed Event Received →', id);
        this.refId = id;
        // this.notificationService.setRefId(undefined)
        if(!this.refId){
           this.getAllProduct();
        }else
        this.getRefId(id);
          this.notificationService.clearRefId();
      }
    }
  );
  }
  category: string = '';

 getRefId(id: number) {
  // Fetch all categories and filter by given category id (refId)
  this.serv.getCategories().subscribe({
    next: (data: Category[]) => {
      this.cates = data;
  this.allProducts = this.cates.flatMap(category => category.products);
      // Find the category whose id matches refId
      const foundProduct = this.allProducts.find(c => c.id == id);

      if (foundProduct) {
        this.allProducts=[]
       this.allProducts.push(foundProduct)
      } else {
        console.warn('Category not found for id:', id);
        this.allProducts = [];
      }

      // Update pagination
      this.totalPages = Math.ceil(this.allProducts.length / this.pageSize);
      this.setPaginatedProducts();
    },
    error: (err) => {
      console.error('Error fetching products by category id:', err);
    }
  });
}

 getAllProduct(): void {
  this.serv.getCategories().subscribe({
    next: (data: Category[]) => {
      this.cates = data;
      console.log(this.cates);
      // Flatten all products from categories
      this.allProducts = this.cates.flatMap(category => category.products);
      // Pagination
      this.totalPages = Math.ceil(this.allProducts.length / this.pageSize);
      this.setPaginatedProducts();
    },
    error: (err) => {
      console.error('Error fetching products:', err);
    }
  });
}


  /** Pagination helper */
  setPaginatedProducts(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedProducts = this.allProducts.slice(start, end);
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.setPaginatedProducts();
  }

  nextPage() {
    this.goToPage(this.currentPage + 1);
  }

  prevPage() {
    this.goToPage(this.currentPage - 1);
  }

  /** Filter products by category */
  selectcat: string = '';
  getProductByCategory() {
    if (this.selectcat !== 'All' && this.selectcat !== '') {
      this.allProducts = this.allProducts.filter(p => p.category === this.selectcat);
    } else {
      this.getAllProduct();
    }
    this.currentPage = 1;
    this.totalPages = Math.ceil(this.allProducts.length / this.pageSize);
    this.setPaginatedProducts();
  }

  /** File upload */
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    this.selectedFile = file;

    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  /** Toggle Add Form */
  isAddProdut(): void {
    this.isAddProd = !this.isAddProd;
    this.isEditMode = false;
    this.resetForm();
  }

  /** Add Product */
  onSubmit(): void {
    if (!this.addprod || !this.selectedFile) {
      alert('Please fill all fields and select an image!');
      return;
    }

    this.serv.addProduct(this.addprod, this.selectedFile).subscribe({
      next: () => {
        alert('Product added successfully!');
        this.resetForm();
        this.getAllProduct();
        this.isAddProdut();
      },
      error: (err) => {
        console.error(err);
        alert('Error: ' + err.message);
      }
    });
  }

  /** Edit Product */
  isEdit(prod: Product): void {
    this.isAddProd = true;
    this.isEditMode = true;
    this.addprod = { ...prod };
    this.imagePreview = 'data:image/jpeg;base64,' + prod.imageData;
    this.selectedFile = null;
  }

  /** Update Product */
  updateProd(): void {
    if (!this.addprod || !this.addprod.id) return;
    this.serv.updateProduct(this.addprod.id, this.addprod, this.selectedFile).subscribe({
      next: () => {
        alert('Product updated successfully!');
        this.resetForm();
        this.getAllProduct();
        this.isAddProdut();
      },
      error: (err) => console.error(err)
    });
  }

  /** Delete Product */
  deleteProd(id: number) {
    this.serv.deleteProd(id).subscribe({
      next: (msg: string) => {
        alert(msg);
        this.getAllProduct();
      },
      error: (err) => console.error(err)
    });
  }

  /** Reset Form */
  private resetForm(): void {
    this.addprod = { id: 0, name: '', description: '', category: '', price: 0, stock: 0, imageData: '' , isActive : ''};
    this.selectedFile = null;
    this.imagePreview = null;
  }

  onPriceInput(event: any) {
  const value = event.target.value;
  if (value.length > 6) {
    event.target.value = value.slice(0, 6); // cut extra digits
    this.addprod.price = Number(event.target.value);
  }
}







// Add new filter variables
selectedCategory: string = 'All';
stockFilter: 'all' | 'in-stock' | 'out-of-stock' = 'all';
isproduct: string = 'All'; // default to show all

/** Filter products by category, stock, and is-product */
applyFilters() {
  // Start with all products from all categories
  let filtered = this.cates.flatMap(cat => cat.products);

  // Category filter
  if (this.selectedCategory && this.selectedCategory !== 'All') {
    filtered = filtered.filter(p => p.category === this.selectedCategory);
  }

  // Stock filter
  if (this.stockFilter === 'in-stock') {
    filtered = filtered.filter(p => p.stock > 0);
  } else if (this.stockFilter === 'out-of-stock') {
    filtered = filtered.filter(p => p.stock === 0);
  }

  // is-product filter
  if (this.isproduct && this.isproduct !== 'All') {
    filtered = filtered.filter(p => p.isActive === this.isproduct);
  }

  // Update pagination and products list
  this.allProducts = filtered;
  this.currentPage = 1;
  this.totalPages = Math.ceil(this.allProducts.length / this.pageSize);
  this.setPaginatedProducts();
}

async exportPDF() {
  const dashboardElement = document.querySelector('.main-layout') as HTMLElement;

  if (!dashboardElement) {
    alert('Dashboard content not found!');
    return;
  }

  const originalOverflow = document.body.style.overflow;
  const originalMaxHeight = dashboardElement.style.maxHeight;

  // Make sure everything is visible
  document.body.style.overflow = 'visible';
  dashboardElement.style.maxHeight = 'none';

  await new Promise(resolve => setTimeout(resolve, 300));

  // Capture entire element (even if scrollable)
  const canvas = await html2canvas(dashboardElement, {
    scale: 2,
    useCORS: true,
    scrollX: 0,
    scrollY: 0,
    windowWidth: document.documentElement.scrollWidth,
    windowHeight: dashboardElement.scrollHeight
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const imgWidth = 210;
  const pageHeight = 297;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  // Add first page
  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  // Add more pages
  while (heightLeft > 0) {
    position -= pageHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  // Restore layout
  document.body.style.overflow = originalOverflow;
  dashboardElement.style.maxHeight = originalMaxHeight;

  pdf.save('Full-Dashboard.pdf');
}
  isEnabled = false;
toggle(prod: Product) {
  const previousState = prod.isActive;
console.log(typeof prod.isActive, prod.isActive);

  this.serv.deleteProd(prod.id).subscribe({
    next: (res) => {
      console.log('Status updated', res);
      // prod.isActive = res.isActive; // ensure synced with backend
      this.getAllProduct();
      this.applyFilters();
    },
    error: (err) => {
      console.log(err);
      // prod.isActive = previousState; // revert on error
    }
  });
}
}

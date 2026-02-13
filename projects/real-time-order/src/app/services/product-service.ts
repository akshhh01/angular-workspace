import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../interfaces/product';
import { Category } from '../interfaces/category';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
   header = new HttpHeaders().set('content-type','application/json')
   private url = "http://localhost:1111";

  constructor(private http: HttpClient) { }


public addProduct(product: any, file: File): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });

  const formData: FormData = new FormData();
  formData.append('name', product.name);
  formData.append('description', product.description);
  formData.append('category' , product.category);
  formData.append('price', product.price);
  formData.append('stock', product.stock);

  // add image file
  if (file) {
    formData.append('imageFile', file, file.name);
  }
  return this.http.post<any>(this.url + '/api/products', formData, { headers });
}


public getAllProduct(){
  return this.http.get<any>(this.url+'/api/products/all' , {headers: this.header });
}


public updateProduct(id: number, prod: Product, file: File | null): Observable<any> {

  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
    // ❗️DO NOT set 'Content-Type' → Browser will set multipart boundary automatically
  });

  const formData: FormData = new FormData();
  formData.append('name', prod.name);             // match backend field names
  formData.append('description', prod.description);
  formData.append('category' , prod.category);
  formData.append('price', prod.price.toString()); // convert numbers to string
  formData.append('stock', prod.stock.toString());

  if (file) {
    formData.append('image', file, file.name);     // name must match ProductRequest field
  }

  return this.http.put<any>(`${this.url}/api/products/${id}`, formData, { headers });
}


public deleteProd(id: number): Observable<string> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });

  return this.http.delete(`${this.url}/api/products/${id}`, {
    headers,
    responseType: 'text'  // ✅ tell Angular to expect plain text
  });
}

public getProductByName(name : string):Observable<Product[]>{
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
   return this.http.get<Product[]>(`${this.url}/api/products/${name}`, {headers});
}


public getCategories():Observable<Category[]>{
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
   return this.http.get<Category[]>(`${this.url}/api/products/category`, { headers: this.header});
}
}

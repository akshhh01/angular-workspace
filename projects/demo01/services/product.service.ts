import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { productDetail } from '../../project01/src/app/contract/product.contract';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
url:string = "https://fakestoreapi.com/products";
  constructor(private _http:HttpClient) { }
  public getProduct():Observable<productDetail[]>{
    return this._http.get<productDetail[]>(this.url);
  }
}

import { CommonModule } from '@angular/common';
import { ProductService } from '../../../services/product.service';
import { productsDetails } from './../contract/productsDetails';
import { Component } from '@angular/core';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css'
})
export class ProductDetailComponent {
  public products:productsDetails[] = [];

  constructor(private _serv:ProductService){}
  ngOnInit(){
    this._serv.getProduct().subscribe(data=>{
      this.products = data;
    })
  }


}

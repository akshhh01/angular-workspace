import { productDetail } from './../contract/product.contract';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-employee',
  imports: [FormsModule,RouterModule],
  templateUrl: './employee.component.html',
  styleUrl: './employee.component.css'
})
export class EmployeeComponent {
firstname:string="akshat";
lastname:string="gupta";
email:string="guptaakshat@123";
city:string="indore";
count:number=1;

public product: productDetail={
  id:0,
  title:"string",
  price:100,
  description:"string",
  category:"general",
  image:"http://example.com"
};

ngOnInit(){
  this.getProduct(this.count);
}

getProduct(id:number){
  fetch(`https://fakestoreapi.com/products/${id}`)
  .then(response => response.json())
  .then(data => this.product=data);
}

previousMethod(){
this.count=this.count-1;
this.getProduct(this.count);
}

nextMethod(){
  this.count=this.count+1;
  this.getProduct(this.count);
}

}

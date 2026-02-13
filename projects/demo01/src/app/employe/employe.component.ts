

import { Component, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { productsDetails } from '../contract/productsDetails';
import { CommonModule, CurrencyPipe, DatePipe, JsonPipe, LowerCasePipe, PercentPipe, SlicePipe, TitleCasePipe, UpperCasePipe } from '@angular/common';
import { Observable, of } from 'rxjs';
import { MyCustomAsyncPipe } from '../pipes/async.pipe';
import { CustomPipe } from "../pipes/custom.pipe";

@Component({
  selector: 'app-employe',
  imports: [FormsModule, CurrencyPipe, DatePipe, JsonPipe, LowerCasePipe, UpperCasePipe, PercentPipe, SlicePipe, TitleCasePipe, CommonModule, CustomPipe],
  templateUrl: './employe.component.html',
  styleUrl: './employe.component.css'
})
export class EmployeComponent {
  values: string[] = ['apple', 'banana', 'carrot', 'date'];
  myObservable$: Observable<number> = of(42);
  myPromise$: Promise<string> = Promise.resolve("Hello World!");
    price: number = 12345.6789;
    currentDate: Date = new Date();
    myObject: any = {
      name: 'akshat',
      age: 30,
      email: 'john@example.com'
    };


    myArray: any[] = ['apple', 'banana', 'orange', 'grape', 'mango'];
    myString1: string = "This is a long string.";
    myNumber: number = .10;
    myString2: string = 'this is a sentence in lowercase.';
firstname:string="Akshat";
lastname:string="Gupta";
email:string="guptaakshat955@gmail.com";
city:string="indore";
count:number=1;
myString: string = 'This is a STRING in Mixed CASE';
  public product: productsDetails={
    id:0,
    title:"string",
    price:101,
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

import { productsDetails } from './contract/productsDetails';
import { productDetail } from './../../../project01/src/app/contract/product.contract';
import { Component } from '@angular/core';
import { RouterModule, RouterOutlet, Routes } from '@angular/router';
import { EmployeComponent } from "./employe/employe.component";
import { DirectiveComponent } from "./directive/directive.component";
import { LoginComponent } from "./login/login.component";
import { ProductDetailComponent } from "./product-detail/product-detail.component";
import { InsertempComponent } from "./insertemp/insertemp.component";
import { routes } from './app.routes';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,RouterModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Demo01';
}

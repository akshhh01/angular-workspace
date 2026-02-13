import { productDetail } from './../../../project01/src/app/contract/product.contract';
import { Home } from './home/home';
import { Routes } from '@angular/router';
import { LoginComponent } from './login-component/login-component';
import { AdminDashbordComponent } from './admin-dashbord-component/admin-dashbord-component';
import { OrderComponent } from './order-component/order-component';
import { ProductManagement } from './product-management/product-management';
import { UserManagement } from './user-management/user-management';
import { LogoutComponent } from './logout-component/logout-component';
import { AddToCart } from './add-to-cart/add-to-cart';
import { Profile } from './profile/profile';
import { NotificationComponent } from './notificatio/notificatio.component';
import { PagenotfoundComponent } from './pagenotfound/pagenotfound.component';
import { ShowProductComponent } from './show-product/show-product.component';
import { OrderDetailsComponent } from './order-details/order-details.component';
import { ShowProductDetailComponent } from './show-product-detail/show-product-detail.component';
export const routes: Routes = [
  { path: '', component:  Home},
  { path: 'home', component: Home },
  {path: 'login' , component:LoginComponent},
  {path : 'admin' , component:AdminDashbordComponent},
  {path : 'logout' , component:LogoutComponent},
  {path : 'addtocart' , component : AddToCart},
  {path : 'profile' , component : Profile},
    { path: 'showproduct', component: ShowProductComponent },
  { path: 'showproduct/:index', component: ShowProductComponent },
  { path: 'orderDetail', component:  OrderDetailsComponent},
  { path: 'orderDetail/:id', component:  OrderDetailsComponent},
  { path: 'product/detail', component:  ShowProductDetailComponent},
  { path: 'product/detail/:id', component:  ShowProductDetailComponent},

    { path: '**', component: PagenotfoundComponent }
  ];

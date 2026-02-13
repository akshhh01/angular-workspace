import { HttpClient, HttpHeaders } from '@angular/common/http';

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Order } from '../interfaces/order';

interface OrderResponse {
  id: number;
  userId: number;
  userName: string;
  createAt: string;
  status: string;
  totalAmmount: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private url = "http://localhost:1111";
  orderItem={
    orderId : 0,
    productId : 0,
    quantity : 0
  };
order1={
  userId : 0,
  status : ''
};


  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }
public orderPlace(order : any):Observable<Order>{
   const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
    });
    return this.http.post<Order>(this.url + '/api/orders',order, { headers });
}

public addOrderItem(item : any):Observable<any>{
   const token = localStorage.getItem('token');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.post<any>(`${this.url}/api/order-items`, item, { headers });
}
public getOrderById(id: number): Observable<Order> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  return this.http.get<Order>(`${this.url}/api/orders/${id}`, { headers });
}
 public getByDate(start: string, end: string): Observable<Order[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<Order[]>(`${this.url}/api/orders/${start}/${end}`, { headers });
  }
  public getBy30Days(): Observable<OrderResponse[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<OrderResponse[]>(`${this.url}/api/orders/30/days`, { headers });
  }

public getOrderByStatus(status :string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
    });
    return this.http.get<any>(this.url + '/api/orders/status/'+status, { headers });
}

public getAllOrder(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`
    });
    return this.http.get<any>(this.url + '/api/orders', { headers });
}

public getOrderItemByOrder(id: number): Observable<any> {
    const token = localStorage.getItem('token');
    // console.log('getOrderItemByOrder Token from localStorage:', token);

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    // console.log('getOrderItemByOrder Header Authorization:', headers.get('Authorization'));

    return this.http.get<any>(this.url+'/api/order-items/'+id , {headers});
}
public getUserByOrder(id: number): Observable<any> {
    const token = localStorage.getItem('token');
    // console.log('getOrderItemByOrder Token from localStorage:', token);

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    // console.log('getOrderItemByOrder Header Authorization:', headers.get('Authorization'));

    return this.http.get<any>(this.url+'/api/user/'+id , {headers});
}


public getRevenuePerDay(day:string):Observable<any>{
   const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/orders/revenue/'+day , {headers});
}

public getTotalSales():Observable<any>{
   const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/orders/sale' , {headers});
}
public getTotalItem(day :string):Observable<any>{
   const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/orders/item/'+day , {headers});
}

public getRecentSale():Observable<any>{
  const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/order-items/recent' , {headers});
}
public getRecentProduct():Observable<any>{
  const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/products/recent' , {headers});
}


public getLowStockProduct():Observable<any>{
  const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/products/low/stock' , {headers});
}

public getOrderInWeek():Observable<any>{
  const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/orders/week' , {headers});
}


public getVisitors():Observable<any>{
  const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.get<any>(this.url+'/api/analytics/stats' , {headers});
}

public updateOrderStatus(id: number, status: string): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.post<any>(`${this.url}/api/orders/${id}/${status}`, {}, { headers });
}

public addAddress(addr : any): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  return this.http.post<any>(`${this.url}/api/orders/address`, addr, { headers });
}



  downloadInvoice(orderId: number): Observable<Blob> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get(`${this.url}/api/orders/${orderId}/invoice`, {
      headers,
      responseType: 'blob'
    });
  }


    getUserOrders(userId: number): Observable<Order[]> {
    const token = localStorage.getItem('token'); // Agar JWT use ho raha hai
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<Order[]>(`${this.url}/api/orders/history/${userId}`, { headers });
  }


}

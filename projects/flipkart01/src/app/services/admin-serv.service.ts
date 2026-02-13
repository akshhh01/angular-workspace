import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Admin } from '../contract/admin';

@Injectable({
  providedIn: 'root'
})
export class AdminServService {
 constructor(private http : HttpClient) { }
  header = new HttpHeaders()
  .set('content-type','application/json')
  .set('Access-Control-Allow-Origin','*');
  public url : string = "http://localhost:8080/admin";

  public addAdmin(add : Admin) : Observable<string>{
    console.log(add);
    return this.http.post<string>(this.url+"/save",add,{headers:this.header});

  }
}

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Employee } from './contract/employee.contract';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  constructor(private http:HttpClient) {}
  header=new HttpHeaders().set('content-type','application/json')
  .set('Access-Control-Allow-Origin',"*")
  public baseUrl : string="http://localhost:8080/employee";
  public insertEmployee(emp:Employee):Observable<string>{
    console.log(this.baseUrl);
    return this.http.post<string>(this.baseUrl+"/save",emp,{headers:this.header})
  }
}






import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Student } from '../src/app/contract/student.contract';
import { myEmployee } from '../src/app/contract/myEmployee.contract';

@Injectable({
  providedIn: 'root'
})
export class MyEmployeeService {

  constructor(private http:HttpClient) { }
  header = new HttpHeaders()
  .set('content-type','application/json')
  .set('Access-Cnotrol-Allow-Origin','*');
  public url = "http://localhost:8080/employee";

  public insertStudent(emp : myEmployee):Observable<string>{
    return this.http.post<string>(this.url+"save",emp,{headers:this.header});
  }
}



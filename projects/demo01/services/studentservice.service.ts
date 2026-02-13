import { Student } from './../src/app/contract/student.contract';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StudentserviceService {

  constructor(private http : HttpClient) { }
  header = new HttpHeaders()
  .set('content-type','application/json')
  .set('Access-Control-Allow-Origin','*');
  public url = "http://localhost:8080/student";

  public insertStudent(std : Student):Observable<string>{
    console.log(std);
    return this.http.post<string>(this.url+"/save",std,{headers:this.header});
  }

  public getStudentById(id:number):Observable<Student>{
    console.log('=============')
    return this.http.get<Student>(`${this.url}/fetch/${id}`,{headers:this.header});
  }

  public getStudents():Observable<Student[]>{
    return this.http.get<Student[]>(`${this.url}/getAll`);
  }

  public updateStudent(id: number,student:Student):Observable<string>{
    // console.log(student);
    return this.http.put<string>(`${this.url}/update/${id}`,student,{headers:this.header});
  }

  public deleteStudent(id:number):Observable<string>{
    return this.http.delete<string>(`${this.url}/delete/${id}`,{headers:this.header});
  }
}

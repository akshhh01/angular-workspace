import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../interfaces/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  public url = "http://localhost:1111";

  header = new HttpHeaders().set('content-type','application/json')

  constructor( private http:HttpClient){}

  public getAllUser():Observable<User[]>{
    const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  return this.http.get<User[]>(`${this.url}/api/user` , {headers});
  }


  getMe():Observable<User>{
     const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  return this.http.get<User>(`${this.url}/api/user/profile` , {headers});
  }


    updateProfile(user : User):Observable<any>{
     const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  return this.http.put<any>(`${this.url}/api/user/${user.id}` ,user, {headers});
  }


  getVisitors():Observable<any>{
      const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  return this.http.get<any>(`${this.url}/api/analytics/stats` , {headers});
  }

  getNotification(userId : number):Observable<any[]>{
     const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  return this.http.get<any[]>(`${this.url}/api/user/notifications/${userId}` , {headers});
  }


deleteNotification(userId: number): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  // Return the observable
  return this.http.delete<any>(`${this.url}/api/user/notifications/${userId}`, { headers });
}

deleteNotificationById(id: number): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  // Return the observable
  return this.http.delete<any>(`${this.url}/api/user/notification/${id}`, { headers });
}

}

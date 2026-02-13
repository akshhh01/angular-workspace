import { HttpClient, HttpHeaders } from '@angular/common/http';
import { User } from '../contract/User';
import { Ticket } from '../contract/ticket';
import { Comment } from '../contract/comment';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Client } from '@stomp/stompjs';
import * as SockJS from 'sockjs-client';



@Injectable({
  providedIn: 'root',
})
export class UserServiceService {
  logInData = {
    email: '',
    password: '',
  };

    user: User = {
    id: null,
    name: '',
    email: '',
    password: '',
    mobile: '',
    joinedAt: new Date,
    role: '',
  };
 private stompClient: Client | null = null;
  token: any = '';

  constructor(private http: HttpClient) { }

  setToket(token: any) {
    this.token = token;
  }

  getToken() {
    return this.token;
  }

  setUser(user: User) {
    this.user = user;
  }

  getUser() {
    return this.user;
  }


  setLogInData(data: any) {
    this.logInData = data
  }

  getLogInData() {
    return this.logInData;
  }

  header = new HttpHeaders().set('content-type', 'application/json');
  public url = 'http://localhost:8080';

  public generateOtp(email: string): Observable<any> {
    return this.http.get<any>(this.url + '/user/otp/' + email, { headers: this.header });
  }

  public getprofile(): Observable<any> {
    const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<any>(this.url + '/user/profile', { headers });
  }

  public userRegister(user: User): Observable<any> {
    return this.http.post<any>(this.url + '/user/register', user, {
      headers: this.header,
    });
  }
  public getAllUsers(): Observable<User[]> {
      const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<User[]>(this.url + '/user/getall', {
      headers
    });
  }
  public userLogIn(email: string, password: string): Observable<any> {
    const body = { email, password };
    return this.http.post<any>(this.url + '/user/login', body, {
      headers: this.header,
    });
  }

  public getAllTicket(id: number): Observable<Ticket[]> {
       const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Ticket[]>(this.url + '/ticket/get/' + id, {
      headers
    });
  }
  public createTicket(ticket: Ticket): Observable<any> {
       const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<any>(this.url + '/ticket/create', ticket, { headers });
  }
  public addComment(comment: Comment): Observable<any> {
          const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<any>(this.url + '/comment/create', comment, {
      headers
    });
  }
  public getComment(id: number): Observable<Comment[]> {
          const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Comment[]>(this.url + '/comment/get/' + id, {
      headers
    });
  }

  public getTicketByCsr(id: number): Observable<Ticket[]> {
          const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<Ticket[]>(this.url + '/ticket/csr/get/' + id, {
      headers
    });
  }

  public updateProfile(user:User,mail:string):Observable<any>{
    const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.put<Ticket[]>(this.url + '/user/update/' +mail,user,{
      headers
    });
  }

  public getTicketByStatus(id:number,status:string):Observable<any>{
     const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<any>(this.url+'/ticket/'+id+'/'+status,{headers});
  }

  public getUserByDate(start : Date , end : Date):Observable<any>{
     const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<any>(this.url+`/user/filter/${start}/${end}`,{headers});
  }

  public getTicketByDate(start : Date , end : Date):Observable<any>{
     const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<any>(this.url+`/ticket/filter/${start}/${end}`,{headers});
  }

  public getCommentByDate(start : Date , end : Date):Observable<any>{
     const token = localStorage.getItem('jwtToken');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.get<any>(this.url+`/comment/filter/${start}/${end}`,{headers});
  }



    public assignTicket(ticket: Ticket): Observable<any> {
       const token = localStorage.getItem('jwtToken');

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post<any>(this.url + '/ticket/assign', ticket, { headers });
  }

}


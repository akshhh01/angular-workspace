import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Login } from '../interfaces/login';
import { Register } from '../interfaces/register';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private http: HttpClient) {}
  header = new HttpHeaders().set('content-type', 'application/json');
  url = "http://localhost:1111/api/auth";

  sendOtp(email: string) {
    return this.http.get<any>(`${this.url}/otp/${email}`, { headers: this.header });
  }

  register(register: Register) {
    return this.http.post(this.url + "/register", register, {
        headers: this.header,
        responseType: 'text'
    });
  }

  verifyOtp(email: string, otp: string) {
    return this.http.post(this.url + "/verify-otp", { email, otp }, {
      headers: this.header,
      responseType: 'text'
    });
  }

  login(login: Login) {
    return this.http.post<any>(`${this.url}/login`, login, { headers: this.header });
  }

  changePassword(login: Login) {
    return this.http.post<any>(`${this.url}/forgot/${login.email}/${login.password}`, { headers: this.header });
  }
}

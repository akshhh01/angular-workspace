import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { User } from "../contract/User";
import { UserServiceService } from "../services/user-service.service";


@Component({
  selector: 'app-customer-nav',
  imports: [],
  templateUrl: './customer-nav.component.html',
  styleUrl: './customer-nav.component.css'
})
export class CustomerNavComponent {
  user: User = {
    id: null,
    name: '',
    email: '',
    password: '',
    mobile: '',
    joinedAt: new Date,
    role: '',
  };

  constructor(private serv: UserServiceService, private router: Router) { }
 ngOnInit() {
    const userData = localStorage.getItem('customer');
    console.log('dash->userdata', userData);
    if (userData) {
      this.user = JSON.parse(userData);
      localStorage.setItem('user', JSON.stringify(this.user))
    } else {
      this.router.navigate(['/log-in']);
    }
  }
  isanalysis: boolean = false
 changeDash() {
    console.log("admin nav", this.user);
    this.isanalysis = !this.isanalysis;
    if (!this.isanalysis) {
      this.router.navigate(['user-dash']);
    } else {
      localStorage.setItem('jwtToken', localStorage.getItem('customerToken') ?? '');
      this.router.navigate(['analysis']);
    }
  }
  profile() {
    localStorage.setItem('jwtToken', localStorage.getItem('customerToken') ?? '');
    this.router.navigate(['/profile']);
  }
}


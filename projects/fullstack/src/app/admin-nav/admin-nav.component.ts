import { Component } from '@angular/core';
import { User } from '../contract/User';
import { UserServiceService } from '../services/user-service.service';
import { Router } from '@angular/router';
import { ProfileComponent } from "../profile/profile.component";
import { Location } from '@angular/common';

@Component({
  selector: 'app-admin-nav',
  templateUrl: './admin-nav.component.html',
  styleUrls: ['./admin-nav.component.css'],
  imports: []
})
export class AdminNavComponent {

  user: User = {
    id: null,
    name: '',
    email: '',
    password: '',
    mobile: '',
    joinedAt: new Date,
    role: '',
  };
  isanalysis: boolean = false;

  constructor(private router: Router , private serv: UserServiceService,private location : Location) {}

  ngOnInit() {
    const userData = localStorage.getItem('admin');
    if (userData) {
      this.user = JSON.parse(userData);
      localStorage.setItem('user', JSON.stringify(this.user))
      if (this.user?.role !== 'ADMIN') {
        alert('Unauthorized person');
        this.router.navigate(['/home']);
      }
    }
  }

  changeDash() {
    this.isanalysis = !this.isanalysis;

    if (!this.isanalysis) {
      this.router.navigate(['admin-dash']);
    } else {
      localStorage.setItem('jwtToken' , localStorage.getItem('adminToken') ?? '');
      this.router.navigate(['analysis']);
    }
  }
  profile(){
   localStorage.setItem('jwtToken' , localStorage.getItem('adminToken') ?? '');
          this.router.navigate(['/profile']);
  }
  back(){
    this.location.back()
  }
}

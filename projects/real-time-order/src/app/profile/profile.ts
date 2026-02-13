import { Address } from './../interfaces/address';
import { Order } from './../interfaces/order';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../interfaces/user';
import { UserService } from '../services/user-service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class Profile {

  @Output() closeProfile = new EventEmitter<void>();

  user : User = {
    id: 0,
    username: '',
    email: '',
    password: '',
    createAt : new Date(),
    role: '',
    orders:[],
    addresses:[]
  };

  constructor(private serv : UserService){
    this.getMe();
  }

  getMe(){
    this.serv.getMe().subscribe({
      next:(data : User)=>{
        this.user=data;
      },
      error:(err)=>{
        console.log(err);
      }
    });
  }

  updateProfile() {
    this.serv.updateProfile(this.user).subscribe({
      next:(data:any)=>{
        alert('Profile Updated Successfully');
        console.log(data)
        this.user=data
        console.log(this.user)
        localStorage.setItem('user' ,JSON.stringify(this.user))
        this.closeProfile.emit();
      },
      error:(err)=>{
        alert(err.error.message);
      }
    });
  }

  close() {
    this.closeProfile.emit();
  }
}

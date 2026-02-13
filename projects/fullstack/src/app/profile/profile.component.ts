import { Component } from '@angular/core';
import { User } from '../contract/User';
import { UserServiceService } from '../services/user-service.service';
import { AdminNavComponent } from '../admin-nav/admin-nav.component';
import { Router } from '@angular/router';
import { FormsModule, NgModel } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { CsrNavComponent } from '../csr-nav/csr-nav.component';
import { CustomerNavComponent } from '../customer-nav/customer-nav.component';

@Component({
  selector: 'app-profile',
  imports: [AdminNavComponent , CommonModule,FormsModule,CsrNavComponent,CustomerNavComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent {
message : string =''
  user: User = {
    id: null,
    name: '',
    email: '',
    password: '',
    mobile: '',
    joinedAt: new Date,
    role: '',
  };

mail:string=''

  constructor(private serv : UserServiceService,private router : Router,private location: Location){
    this.getCurrentUser();
  }

  done(){
    this.location.back();
  }

  saveChange(){
    this.serv.updateProfile(this.user,this.mail).subscribe({
      next:(data)=>{
        this.user=data;
        console.log(this.user)
        window.location.reload();
      },
      error:(err)=>{
        console.log(err.message)
        console.log(err.error.message)
          this.message=err
      }
    })
  }

  getCurrentUser(){
     this.serv.getprofile().subscribe({
      next:(data) =>{
        this.user=data;
        this.mail=this.user.email
      }
     })
  }

  isEditMode:boolean=false;
  editMode(){
    this.isEditMode=!this.isEditMode;
  }

}

import { Component, OnInit } from '@angular/core';
import { User } from '../contract/User';
import { CommonModule, Location } from '@angular/common';
import { UserServiceService } from '../services/user-service.service';
import { Ticket } from '../contract/ticket';
import { Router } from '@angular/router';
import { AdminNavComponent } from "../admin-nav/admin-nav.component";

@Component({
  selector: 'app-view-user',
  imports: [CommonModule, AdminNavComponent],
  templateUrl: './view-user.component.html',
  styleUrl: './view-user.component.css'
})
export class ViewUserComponent implements OnInit{
  customer: User[] = [];
  tickets : Ticket[]=[];
  user:User | null=null
  constructor(private serv : UserServiceService , private router : Router,private location : Location){
    this.getCurrent();
  }
  ngOnInit(){

   console.log(this.user)

  }

getAll(){
this.serv.getAllUsers().subscribe({
  next : (data : User[]) => {
    // this.users=data;
    // console.log(this.users)
    for(let user of data){
     if(user.role==='CUSTOMER'){
        this.customer.push(user);
      }
    }
  },
  error:(err)=>{
     console.log(err)
}
});
 }




  getCurrent(){
  this.serv.getprofile().subscribe({
      next:(data)=>{
        if (data) {
          this.user=data;
          if(this.user?.role==='ADMIN'){
  this.getAll();
   }else{
     alert('unauthorize access');
     this.location.back();
    }
    }else{
      this.router.navigate(['/home']);
    }
      }
    });
  }

  getTicket(id : number){
    console.log('customerId' , id);
      // this.serv.getAllTicket(id).subscribe({
      //   next :(data : Ticket[])=>{
      //     console.log('===' , data);
      //     this.tickets=data;
      //      console.log('customerTickets' , this.tickets);
      //     localStorage.setItem('customerTickets' , JSON.stringify(this.tickets));
      //   this.router.navigate(['view-ticket-by-user'])
      //   }
      // })
      this.router.navigate(['/view-ticket-by-user'],{state : {'customerId' : id}});
  }





}

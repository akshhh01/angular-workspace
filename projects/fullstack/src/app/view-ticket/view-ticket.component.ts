import { Admin } from './../../../../flipkart01/src/app/contract/admin';
import { Component, OnInit} from '@angular/core';
import { Ticket } from '../contract/ticket';
import { CommonModule } from '@angular/common';
import { NgModel } from '@angular/forms';
import { User } from '../contract/User';
import { CustomerNavComponent } from "../customer-nav/customer-nav.component";
import { RouterLink, Router } from '@angular/router';
import { UserServiceService } from '../services/user-service.service';
import { AdminNavComponent } from '../admin-nav/admin-nav.component';
import { CsrNavComponent } from '../csr-nav/csr-nav.component';

@Component({
  selector: 'app-view-ticket',
  templateUrl: './view-ticket.component.html',
  styleUrl: './view-ticket.component.css',
  imports: [CommonModule, RouterLink,CustomerNavComponent,AdminNavComponent,CsrNavComponent]
})
export class ViewTicketComponent implements OnInit{

  tickets : Ticket[]=[];
  constructor(private router : Router ,private serv : UserServiceService){}

user : User|null=null;

  i : number=0;
  ngOnInit(): void {
         this.serv.getprofile().subscribe({
          next:(data)=>{
          if (data) {
      this.user = data;
      console.log(this.user)
      this.getTickets(data.id);
    }else{
      this.router.navigate(['/home']);
    }
          }
         })
  }

  getTickets(id:number){
  this.serv.getAllTicket(id).subscribe({
    next:(data : Ticket[])=>{
         this.tickets=data;
    },
    error:(err)=>{
      const keys = Object.keys(err.error);
      }})
 }



    assignTo(assignTicket : Ticket): void{
         localStorage.setItem('assignTicket' , JSON.stringify(assignTicket));
          this.router.navigate(['/assignTo']);
  }

  addComment(ticket : Ticket){
    localStorage.setItem('commentTicket' , JSON.stringify(ticket));
this.router.navigate(['/add-comment']);
  }

  logout(){
    this.router.navigate(['/logout']);
  }


}

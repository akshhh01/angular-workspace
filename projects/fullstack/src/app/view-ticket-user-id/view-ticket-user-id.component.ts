import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserServiceService } from '../services/user-service.service';
import { Ticket } from '../contract/ticket';
import { User } from '../contract/User';
import { AssignToComponent } from '../assign-to/assign-to.component';
import { CommonModule } from '@angular/common';
import { AdminNavComponent } from "../admin-nav/admin-nav.component";

@Component({
  selector: 'app-view-ticket-user-id',
  imports: [CommonModule, AdminNavComponent],
  templateUrl: './view-ticket-user-id.component.html',
  styleUrl: './view-ticket-user-id.component.css',
  providers: [UserServiceService]
})
export class ViewTicketUserIdComponent implements OnInit{
  constructor(private router: Router, private serv: UserServiceService) {
      const navigation = this.router.getCurrentNavigation();
  const state = navigation?.extras.state as { customerId: number };
   this.getTicket(state?.customerId)
  }
  tickets : Ticket[] =[];
  user: User = {
    id: null,
    name: '',
    email: '',
    password: '',
    mobile: '',
    joinedAt: new Date,
    role: '',
  };
  ngOnInit(): void {
     const userData = localStorage.getItem('user');
    console.log('userData' , userData);
    if (userData) {
      this.user = JSON.parse(userData);
       console.log('userData' , userData);
    }else{
      this.router.navigate(['/log-in']);
    }
  }

  assignTo(assignTicket : Ticket): void{
         localStorage.setItem('assignTicket' , JSON.stringify(assignTicket));
          this.router.navigate(['/assignTo']);
  }
 addComment(ticket : Ticket){
    console.log('qqqqqqqqqqqq' , ticket);
    localStorage.setItem('commentTicket' , JSON.stringify(ticket));
this.router.navigate(['/add-comment']);
  }


  getTicket(id : number){
    console.log('customerId' , id);
      this.serv.getAllTicket(id).subscribe({
        next :(data : Ticket[])=>{
          this.tickets=data;
        }
      })
  }

}

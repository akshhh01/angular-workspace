import { Component, OnInit } from '@angular/core';
import { Ticket } from '../contract/ticket';
import { CommonModule } from '@angular/common';
import { User } from '../contract/User';
import { CustomerNavComponent } from '../customer-nav/customer-nav.component';
import { Router } from '@angular/router';
import { UserServiceService } from '../services/user-service.service';
import { AdminNavComponent } from '../admin-nav/admin-nav.component';
import { CsrNavComponent } from '../csr-nav/csr-nav.component';

@Component({
  selector: 'app-view-pandding',
  imports: [CommonModule,  CustomerNavComponent,AdminNavComponent,CsrNavComponent],
  templateUrl: './view-pandding.component.html',
  styleUrl: './view-pandding.component.css'
})
export class ViewPanddingComponent{
  pandding : Ticket[]=[];
  tickets : Ticket[]=[];
  user : User | null=null;
  i : number=0;

  constructor(private router : Router , private serv : UserServiceService){
    this.getCurrent();
  }



  getCurrent(){
    this.serv.getprofile().subscribe({
      next:(data)=>{
        console.log(data);
        if (data) {
          this.user=data;
          this.getTicketByStatus(data.id,'PENDDING');
    }else{
      this.router.navigate(['/home']);
    }
      }
    })
  }



  getTicketByStatus(id:number , status:string){
    this.serv.getTicketByStatus(id,status).subscribe({
      next:(data)=>{
        console.log('getTicketByStatus' , data)
              this.pandding=data;
      }});
  }

    addComment(ticket : Ticket){
    // console.log('qqqqqqqqqqqq' , ticket);
    localStorage.setItem('commentTicket' , JSON.stringify(ticket));
this.router.navigate(['/add-comment']);
  }

    assignTo(assignTicket : Ticket): void{
         localStorage.setItem('assignTicket' , JSON.stringify(assignTicket));
          this.router.navigate(['/assignTo']);
  }
}

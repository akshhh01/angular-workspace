import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { User } from "../contract/User";
import { UserServiceService } from "../services/user-service.service";


@Component({
  selector: 'app-csr-nav',
  imports: [],
  templateUrl: './csr-nav.component.html',
  styleUrl: './csr-nav.component.css'
})
export class CsrNavComponent {

   user: User = {
    id: null,
    name: '',
    email: '',
    password: '',
    mobile: '',
    joinedAt: new Date,
    role: '',
  };

   constructor(private serv: UserServiceService,private router : Router) {}


 ngOnInit(){
      const userData = localStorage.getItem('csr');
     console.log('dash->userdata' , userData);
     if (userData) {
       this.user = JSON.parse(userData);
       localStorage.setItem('user', JSON.stringify(this.user))
     }else{
       this.router.navigate(['/home']);
     }
   }
    isanalysis : boolean=false



          changeDash() {
    console.log("admin nav", this.user);
    this.isanalysis = !this.isanalysis;

    if (!this.isanalysis) {
          this.router.navigate(['csr-dash']);
    } else {
      // ✅ Pass user via state
localStorage.setItem('jwtToken' , localStorage.getItem('csrToken') ?? '');

      this.router.navigate(['analysis']);
    }
  }
   profile(){
 this.serv.setUser(this.user);
localStorage.setItem('jwtToken' , localStorage.getItem('csrToken') ?? '');

          this.router.navigate(['/profile']);
  }
}

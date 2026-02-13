import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-logout-component',
  imports: [],
  templateUrl: './logout-component.html',
  styleUrl: './logout-component.css'
})
export class LogoutComponent {

  constructor(private router: Router){
    localStorage.clear();
    router.navigate(['/home'])
  }

}

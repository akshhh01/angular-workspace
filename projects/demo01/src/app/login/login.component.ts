import { Component } from '@angular/core';
import { CaptureService } from '../../../services/capture.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
    public code:string="";
    constructor(private serv:CaptureService){}
    ngOnInit(){
      this.code=this.serv.generateCode();
    }
    public newCode():void{
      this.code=this.serv.generateCode();
    }
}


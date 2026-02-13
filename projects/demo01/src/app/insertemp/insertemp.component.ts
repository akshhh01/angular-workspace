import { Component } from '@angular/core';
import { Employee } from '../contract/employee.contract';
import { EmployeeService } from '../employee.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-insertemp',
  imports: [FormsModule,CommonModule],
  templateUrl: './insertemp.component.html',
  styleUrl: './insertemp.component.css'
})
export class InsertempComponent {
public employee : Employee ={
id:0,
name:"",
salary:0,
address:""
} ;
response : string | null = null;
constructor(private serv:EmployeeService){}
saveEmployee(emp:Employee){
  this.serv.insertEmployee(emp).subscribe(data=>{this.response=data});
  console.log(emp);
}
}

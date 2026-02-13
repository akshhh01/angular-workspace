import { myEmployee } from './../contract/myEmployee.contract';
import { Component } from '@angular/core';
import { MyEmployeeService } from '../../../services/my-employee.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-my-employee',
  imports: [FormsModule,CommonModule],
  templateUrl: './my-employee.component.html',
  styleUrl: './my-employee.component.css'
})
export class MyEmployeeComponent {

  public employe : myEmployee ={
    id:0,
  name:"",
  eMail:"",
  password:"",
  salary:0,
  mobile:"",
  address:"",
  derpartment:""
  }

  response : string | null = null;
  myEmp : any ;

  constructor(private serv : MyEmployeeService){}
  saveEmployee(emp : myEmployee){
    this.serv.insertStudent(emp).subscribe(data => {console.log(data);});

  }

}

import { Component } from '@angular/core';
import { StudentserviceService } from '../../../services/studentservice.service';
import { Student } from '../contract/student.contract';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-student-get-by-id',
  imports: [FormsModule,CommonModule],
  templateUrl: './student-get-by-id.component.html',
  styleUrl: './student-get-by-id.component.css'
})
export class StudentGetByIdComponent {
// id : number | null=null ;
  public student: Student = {
      id: 0,
      name: '',
      mobile: '',
      fees: 0,
      address: '',
    };
show: boolean=false;

  constructor(private serv : StudentserviceService){}
  error : string | null = null;

  getById(){
    this.serv.getStudentById(this.student.id).subscribe({
      next : (data) => {
        this.student=data;
        this.show=true;
      },
      error : (err)=>{
       this.error='this student is not exist = '+this.student.id;
       console.error(err);
      },
    });
  }






}

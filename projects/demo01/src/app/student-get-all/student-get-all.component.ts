import { Component, OnInit } from '@angular/core';
import { Student } from '../contract/student.contract';
import { StudentserviceService } from '../../../services/studentservice.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-student-get-all',
  imports: [FormsModule,CommonModule],
  templateUrl: './student-get-all.component.html',
  styleUrl: './student-get-all.component.css'
})
export class StudentGetAllComponent {
ngOnInit(){
this.getAllStudents();
}
  constructor(private serv : StudentserviceService){}

  students : Student[] = [];

  public student: Student = {
    id: 0,
    name: '',
    mobile: '',
    fees: 0,
    address: '',
  };


  getAllStudents(){
    this.serv.getStudents().subscribe({next : (data : Student[]) => { this.students = data; },
     error : (error : any) => {
      console.error(` Error fetching students :`, error);
     },
  });
  }
}

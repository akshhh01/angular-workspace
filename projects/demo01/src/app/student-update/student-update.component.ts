import { Component } from '@angular/core';
import { Student } from '../contract/student.contract';
import { StudentserviceService } from '../../../services/studentservice.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-student-update',
  imports: [FormsModule,CommonModule],
  templateUrl: './student-update.component.html',
  styleUrl: './student-update.component.css'
})
export class StudentUpdateComponent {

  constructor(private serv : StudentserviceService){}
  error: string | null = null;
  public student : Student ={
    id: 0,
    name: '',
    mobile: '',
    fees: 0,
    address: '',
  };
  updateStudents(){
    if (this.student.id !== null && this.student.id !== undefined) {
    this.serv.updateStudent(this.student.id,this.student).subscribe({next : (response) =>{
      alert("update Student Successfully :");
    },
    error : (err)=>{
     this.error="failed to update student !";
     console.error(err);
    },
    });
    }
  }

}

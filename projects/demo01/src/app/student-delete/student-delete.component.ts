import { Component } from '@angular/core';
import { StudentserviceService } from '../../../services/studentservice.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-delete',
  imports: [CommonModule,FormsModule],
  templateUrl: './student-delete.component.html',
  styleUrl: './student-delete.component.css'
})
export class StudentDeleteComponent {
id: any;
   isdelete : boolean = true;
  constructor(private serv : StudentserviceService){}
  error: string | null = null;
  deleteStudent(id : number){
    if(confirm('Are you sure if want to delete this student')){
      this.serv.deleteStudent(id).subscribe({next :(response) => {
      alert('student delete succesfully :');
    this.isdelete = false;
      },
      error: (err) => {
        this.error = "student not exists:";
        console.error(err); // Optional: for debugging
      },
      })
    }
  }
}

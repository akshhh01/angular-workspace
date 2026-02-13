import { StudentserviceService } from './../../../services/studentservice.service';
import { Component, OnInit } from '@angular/core';
import { Student } from '../contract/student.contract';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './student.component.html',
  styleUrl: './student.component.css',
})
export class StudentComponent  {
  // [x: string]: any;
  // students: Student[] = [];

  public student: Student = {
    id: 0,
    name: '',
    mobile: '',
    fees: 0,
    address: '',
  };

  isCreateMode: boolean = true;
  // isEditMode: boolean = false;
  // isShowMode: boolean = true;

  response: string | null = null;
  StudentserviceService: any;
  error: string | null = null;
  constructor(private serv: StudentserviceService) {}
  saveStudents() {
    this.serv.insertStudent(this.student).subscribe({
      next: (data) => {
        this.response = data;
        alert('student create successfull :');
        this.resetForm();
        this.isCreateMode=false;
     },
      error: (err) => {
        this.error = "ID already exists.";
        console.error(err); // Optional: for debugging
      },
    });
  }

  // ngOnInit() {
  //   this.getStudents();
  // }

  // showCreateForm() {
  //   this.resetForm();
  //   this.isCreateMode = true;
  //   this.isEditMode = false;
  //   this.isShowMode = false;
  // }

  // getStudents() {
  //   this.serv.getStudents().subscribe({
  //     next: (data: Student[]) => {
  //       this.students = data;
  //     },
  //     error: (error: any) => {
  //       console.error(` Error fetching students :`, error);
  //     },
  //   });
  // }
  // getById(id:number){
  //   if(id !== null){
  //     this.serv.getStudentById(id).subscribe({data })
  //   }
  // }

  // editStudent(student: Student) {
  //   this.student = { ...student };
  //   this.isCreateMode = false;
  //   this.isEditMode = true;
  //   this.isShowMode = false;
  // }

  // updateStudent() {
  //   console.log(this.student);
  //   if (this.student.id !== null && this.student.id !== undefined) {
  //     this.serv.updateStudent(this.student.id, this.student).subscribe({
  //       next: (response) => {
  //         alert('Student updated successfully!');
  //         this.resetForm();
  //         // this.getStudents();
  //         this.isCreateMode = false;
  //         this.isEditMode = false;
  //         this.isShowMode = true;
  //         // this.getStudents();
  //       },
  //       error: (error: any) => {
  //         alert('Failed to update student');
  //         console.error(error);
  //       },
  //     });
  //   } else {
  //     alert('Cannot update student: ID is null or undefined');
  //   }
  // }

  // deleteStudent(id: number) {
  //   if (confirm('Are you sure you want to delete this student?')) {
  //     this.serv.deleteStudent(id).subscribe({
  //       next: (response) => {
  //         alert('Student deleted successfully!');
  //         // this.getStudents();
  //       },
  //       // error: (error) => {
  //       //   console.error('Deletion failed:', error);
  //       //   alert('Failed to delete student.');
  //       // }
  //     });
  //   }
  // }

  resetForm() {
    this.student = {
      id: 0,
      name: '',
      mobile: '',
      fees: 0,
      address: '',
    };

  }
}

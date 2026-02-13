import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-directive',
  standalone:true,
  imports: [CommonModule, FormsModule],
  templateUrl: './directive.component.html',
  styleUrl: './directive.component.css'
})
export class DirectiveComponent {
  selectedCourse:string='';
  //courses=["java","python","mern","Data-Science","c++"];
  fruits:string[]=["Apple","mango","Banana","orange"];
   courses=[
     {
       name:'java',
       price:100,
       description:"course of java programming"
     },
     {
       name:'python',
       price:102,
       description:"course of python programming"
     },
     {
       name:'mern',
       price:103,
       description:"course of mern programing"
     },
     {
       name:'Data-Science',
       price:104,
       description:"course of Data-sciense"
     },
     {
       name:'c++',
       price:105,
       description:"course of c++"
     }
   ];
 }



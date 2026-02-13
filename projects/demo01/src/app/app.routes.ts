import { InsertempComponent } from './insertemp/insertemp.component';
import { LoginComponent } from './login/login.component';
import { StudentDeleteComponent } from './student-delete/student-delete.component';
import { StudentGetAllComponent } from './student-get-all/student-get-all.component';
import { StudentGetByIdComponent } from './student-get-by-id/student-get-by-id.component';
import { StudentUpdateComponent } from './student-update/student-update.component';
import { StudentComponent } from './student/student.component';
import { Routes } from '@angular/router';

export const routes: Routes = [

  {path:'save',component:StudentComponent},
  {path:'update',component:StudentUpdateComponent},
  {path:'delete',component:StudentDeleteComponent},
  {path:'getAll',component:StudentGetAllComponent},
  {path:'getid',component:StudentGetByIdComponent}
];

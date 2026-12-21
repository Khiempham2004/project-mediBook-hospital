import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DoctorsComponent } from './doctors.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: DoctorsComponent }]),
  ],
  declarations: [DoctorsComponent]
})
export class DoctorsModule { }

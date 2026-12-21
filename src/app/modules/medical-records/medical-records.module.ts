import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MedicalRecordsComponent } from './medical-records.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: MedicalRecordsComponent }]),
  ],
  declarations: [MedicalRecordsComponent]
})
export class MedicalRecordsModule { }

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppointmentsComponent } from './appointments.component';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { SpecialtySelect } from './component/specialty-select/specialty-select';
import { DoctorSelect } from './component/doctor-select/doctor-select';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    RouterModule.forChild([{ path: '', component: AppointmentsComponent }]),
  ],
  declarations: [
    AppointmentsComponent,
    SpecialtySelect,
    DoctorSelect
  ],
})
export class AppointmentsModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppointmentsComponent } from './appointments.component';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { SpecialtySelect } from './component/specialty-select/specialty-select';
import { DoctorSelect } from './component/doctor-select/doctor-select';
import { TimeSlotSelect } from './component/time-slot-select/time-slot-select';
import { DateSelect } from './component/date-select/date-select';
import { PatientIntformation } from './component/patient-intformation/patient-intformation';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NzDatePickerModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    ReactiveFormsModule,
    RouterModule.forChild([{ path: '', component: AppointmentsComponent }]),
  ],
  declarations: [
    AppointmentsComponent,
    SpecialtySelect,
    DoctorSelect,
    DateSelect,
    TimeSlotSelect,
    PatientIntformation
  ],
})
export class AppointmentsModule {}

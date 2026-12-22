import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppointmentsComponent } from './appointments.component';
import { AppointmentService } from '../../cors/services/appointment.service';
import { DateSelect } from './component/date-select/date-select';
import { DoctorSelect } from './component/doctor-select/doctor-select';
import { PatientIntformation } from './component/patient-intformation/patient-intformation';
import { SpecialtySelect } from './component/specialty-select/specialty-select';
import { TimeSlotSelect } from './component/time-slot-select/time-slot-select';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { Booking } from './pages/booking/booking';
import { BookingSuccess } from './pages/booking-success/booking-success';
import { MyAppointments } from './pages/my-appointments/my-appointments';
import { DoctorVisitsComponent } from './pages/doctor-visits/doctor-visits.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NzButtonModule,
    NzDatePickerModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    RouterModule.forChild([{ path: '', component: AppointmentsComponent }]),
  ],
  declarations: [
    AppointmentsComponent,
    DateSelect,
    DoctorSelect,
    PatientIntformation,
    SpecialtySelect,
    TimeSlotSelect,
    Booking,
    BookingSuccess,
    MyAppointments,
  ],
  providers: [AppointmentService],
})
export class AppointmentsModule {}

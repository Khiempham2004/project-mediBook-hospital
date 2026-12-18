import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppointmentsComponent } from './appointments.component';
import { AppointmentService } from '../../cors/services/appointment.service';
import { DateSelect } from './component/date-select/date-select';
import { DoctorSelect } from './component/doctor-select/doctor-select';
import { PatientIntformation } from './component/patient-intformation/patient-intformation';
import { SpecialtySelect } from './component/specialty-select/specialty-select';
import { TimeSlotSelect } from './component/time-slot-select/time-slot-select';
import { Booking } from './pages/booking/booking';
import { BookingSuccess } from './pages/booking-success/booking-success';
import { MyAppointments } from './pages/my-appointments/my-appointments';

@NgModule({
  imports: [CommonModule],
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

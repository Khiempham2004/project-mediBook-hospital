import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppointmentItem, AppointmentService } from '../../cors/services/appointment.service';
import { DoctorOption } from '../../cors/services/appointment.service';
import { PatientsService, PatientOption } from '../../cors/services/patients.service';

@Component({
  selector: 'app-receptionist-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './receptionist-dashboard.component.html',
  styleUrl: './staff-dashboard.css',
})
export class ReceptionistDashboardComponent implements OnInit {
  private api = inject(AppointmentService);
  private patientsApi = inject(PatientsService);
  appointments: AppointmentItem[] = [];
  patients: PatientOption[] = [];
  doctors: DoctorOption[] = [];
  loading = false;
  saving = false;
  error = '';
  message = '';
  showBooking = false;
  form = { patientId: '', doctorId: '', date: '', time: '', reason: '' };
  private readonly cdr = inject(ChangeDetectorRef);
  ngOnInit() {
    this.load();
    this.patientsApi.list().subscribe({ next: (r) => (this.patients = r.data || []) });
    this.api.getDoctors().subscribe({ next: (r) => (this.doctors = r.data || []) });
  }
  load() {
    this.loading = true;
    this.cdr.detectChanges();
    this.api.getAppointments(1, 100).subscribe({
      next: (r) => {
        this.appointments = r.data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tải lịch hẹn.';
        this.loading = false;
      },
    });
  }
  checkIn(item: AppointmentItem) {
    this.saving = true;
    this.error = '';
    this.api.updateStatus(item._id, 'checked_in').subscribe({
      next: () => {
        this.message = `Đã tiếp nhận ${item.patient.name}.`;
        this.saving = false;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tiếp nhận bệnh nhân.';
        this.saving = false;
      },
    });
  }
  book() {
    this.saving = true;
    this.error = '';
    this.api.createFrontDeskAppointment(this.form).subscribe({
      next: () => {
        this.message = 'Đã tạo lịch khám tại quầy.';
        this.showBooking = false;
        this.form = { patientId: '', doctorId: '', date: '', time: '', reason: '' };
        this.saving = false;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể đặt lịch tại quầy.';
        this.saving = false;
      },
    });
  }
  label(s: string) {
    return (
      (
        {
          pending: 'Chờ xác nhận',
          confirmed: 'Đã xác nhận',
          checked_in: 'Đã tiếp nhận',
          completed: 'Hoàn tất',
          cancelled: 'Đã hủy',
          no_show: 'Vắng mặt',
        } as Record<string, string>
      )[s] || s
    );
  }
}

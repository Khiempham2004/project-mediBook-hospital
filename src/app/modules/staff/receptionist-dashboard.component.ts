import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AppointmentItem,
  AppointmentService,
  DoctorOption,
  TimeSlot,
} from '../../cors/services/appointment.service';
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
  availableSlots: TimeSlot[] = [];
  slotsLoading = false;
  slotsError = '';
  minDate = this.localToday();
  private availabilityRequestId = 0;
  loading = false;
  saving = false;
  error = '';
  message = '';
  showBooking = false;
  form = { patientId: '', doctorId: '', date: '', time: '', reason: '' };
  private readonly cdr = inject(ChangeDetectorRef);

  private localToday(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private isSunday(date: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day).getDay() === 0;
  }

  onBookingSelectionChange() {
    this.form.time = '';
    this.availableSlots = [];
    this.slotsError = '';
    const requestId = ++this.availabilityRequestId;

    if (!this.form.date) {
      this.slotsLoading = false;
      return;
    }
    if (this.form.date < this.minDate) {
      this.slotsLoading = false;
      this.slotsError = 'Không thể chọn ngày khám trong quá khứ.';
      return;
    }
    if (this.isSunday(this.form.date)) {
      this.slotsLoading = false;
      this.slotsError = 'Chủ nhật là ngày nghỉ của bác sĩ. Vui lòng chọn từ thứ Hai đến thứ Bảy.';
      return;
    }
    if (!this.form.doctorId) {
      this.slotsLoading = false;
      return;
    }

    this.slotsLoading = true;
    this.api.getAvailability(this.form.doctorId, this.form.date).subscribe({
      next: (r) => {
        if (requestId !== this.availabilityRequestId) return;
        this.availableSlots = (r.data || []).filter((slot) => slot.available);
        this.slotsLoading = false;
        this.cdr.detectChanges();
      },
      error: (e) => {
        if (requestId !== this.availabilityRequestId) return;
        this.slotsError = e?.error?.message || 'Không thể tải giờ khám trống.';
        this.slotsLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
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
    this.error = '';
    this.message = '';
    if (!this.form.date || this.form.date < this.minDate) {
      this.error = 'Vui lòng chọn ngày khám từ hôm nay trở đi.';
      return;
    }
    if (this.isSunday(this.form.date)) {
      this.error = 'Chủ nhật là ngày nghỉ của bác sĩ. Vui lòng chọn từ thứ Hai đến thứ Bảy.';
      return;
    }
    if (!this.availableSlots.some((slot) => slot.time === this.form.time && slot.available)) {
      this.error = 'Vui lòng chọn khung giờ khám còn trống.';
      return;
    }
    this.saving = true;
    this.api.createFrontDeskAppointment(this.form).subscribe({
      next: (res) => {
        this.message = res?.message || 'Đã tạo và xác nhận lịch khám tại quầy.';
        this.showBooking = false;
        this.form = { patientId: '', doctorId: '', date: '', time: '', reason: '' };
        this.availableSlots = [];
        this.slotsError = '';
        this.saving = false;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể đặt lịch tại quầy.';
        this.saving = false;
        if (e?.status === 409) {
          this.onBookingSelectionChange();
        }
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

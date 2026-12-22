import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppointmentItem, AppointmentService } from '../../cors/services/appointment.service';

@Component({
  standalone: true,
  selector: 'app-doctor-clinic',
  imports: [CommonModule, FormsModule],
  templateUrl: './doctor-clinic.component.html',
  styleUrl: './doctor-clinic.component.css',
})
export class DoctorClinicComponent implements OnInit {
  private appointmentsApi = inject(AppointmentService);
  today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
  appointments: AppointmentItem[] = [];
  selected?: AppointmentItem;
  history: any[] = [];
  loading = false;
  saving = false;
  error = '';
  message = '';
  form: Record<string, any> = this.blankForm();

  ngOnInit() { this.load(); }
  private blankForm() { return { visitReason: '', symptoms: '', medicalHistory: '', bloodPressure: '', heartRate: '', temperature: '', weight: '', clinicalFindings: '', diagnosis: '', treatmentPlan: '', conclusion: '', followUpDate: '' }; }

  load() {
    this.loading = true;
    this.appointmentsApi.getAppointments(1, 100, '', '', this.today).subscribe({
      next: (response) => { this.appointments = response.data; this.loading = false; },
      error: () => { this.error = 'Không thể tải lịch khám. Vui lòng thử lại.'; this.loading = false; },
    });
  }

  updateStatus(item: AppointmentItem, status: 'checked_in' | 'cancelled') {
    this.error = ''; this.message = '';
    this.appointmentsApi.updateStatus(item._id, status).subscribe({
      next: () => { this.message = status === 'checked_in' ? 'Đã xác nhận bắt đầu khám.' : 'Đã hủy buổi khám.'; this.load(); },
      error: (e) => { this.error = e.error?.message || 'Không thể cập nhật lịch khám.'; },
    });
  }

  openVisit(item: AppointmentItem) {
    this.selected = item;
    this.form = { ...this.blankForm(), visitReason: item.reason || '' };
    this.history = [];
    this.appointmentsApi.getPatientHistory(item.patient._id).subscribe({ next: (r) => this.history = r.data, error: () => this.history = [] });
  }

  finishVisit() {
    if (!this.selected || this.saving) return;
    this.saving = true; this.error = '';
    const { bloodPressure, heartRate, temperature, weight, ...fields } = this.form;
    const vitalSigns = { bloodPressure, heartRate: heartRate === '' ? undefined : Number(heartRate), temperature: temperature === '' ? undefined : Number(temperature), weight: weight === '' ? undefined : Number(weight) };
    this.appointmentsApi.completeVisit(this.selected._id, { ...fields, vitalSigns }).subscribe({
      next: () => { this.message = `Đã hoàn tất buổi khám của ${this.selected?.patient.name} và lưu hồ sơ.`; this.selected = undefined; this.saving = false; this.load(); },
      error: (e) => { this.error = e.error?.message || 'Không thể lưu kết quả khám.'; this.saving = false; },
    });
  }

  statusLabel(status: string) { return ({ pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', checked_in: 'Đang khám', cancelled: 'Đã hủy', completed: 'Hoàn tất' } as Record<string, string>)[status] || status; }
}

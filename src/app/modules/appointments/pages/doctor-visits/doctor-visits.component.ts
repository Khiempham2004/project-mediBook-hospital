import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AppointmentItem,
  AppointmentService,
  AppointmentStatus,
} from '../../../../cors/services/appointment.service';

@Component({
  standalone: true,
  imports : [CommonModule,FormsModule],
  selector: 'app-doctor-visits',
  templateUrl: './doctor-visits.component.html',
  styleUrl: './doctor-visits.component.css',
})
export class DoctorVisitsComponent implements OnInit {
  private api = inject(AppointmentService);
  appointments: AppointmentItem[] = [];
  selected?: AppointmentItem;
  loading = false;
  busy = false;
  error = '';
  notice = '';
  form = this.emptyForm();
  today = this.localToday();

  ngOnInit(): void {
    this.load();
  }
  private localToday(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  private emptyForm() {
    return {
      visitReason: '',
      symptoms: '',
      medicalHistory: '',
      bloodPressure: '',
      heartRate: '',
      temperature: '',
      weight: '',
      clinicalFindings: '',
      diagnosis: '',
      treatmentPlan: '',
      conclusion: '',
      followUpDate: '',
      prescriptions: [] as Array<{ name: string; strength: string; dosage: string; frequency: string; duration: string; instructions: string }>,
    };
  }
  load(): void {
    this.loading = true;
    this.error = '';
    this.api.getAppointments(1, 100, '', '', this.today).subscribe({
      next: (r) => {
        this.appointments = r.data || [];
        this.loading = false;
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tải lịch khám.';
        this.loading = false;
      },
    });
  }
  start(item: AppointmentItem): void {
    this.busy = true;
    this.error = '';
    this.notice = '';
    this.api.updateStatus(item._id, 'checked_in').subscribe({
      next: () => {
        this.notice = 'Đã xác nhận bắt đầu khám.';
        this.busy = false;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể bắt đầu buổi khám.';
        this.busy = false;
      },
    });
  }
  cancel(item: AppointmentItem): void {
    if (!window.confirm(`Hủy buổi khám của ${item.patient?.name || 'bệnh nhân'}?`)) return;
    this.busy = true;
    this.error = '';
    this.api.updateStatus(item._id, 'cancelled').subscribe({
      next: () => {
        this.notice = 'Đã hủy buổi khám.';
        this.busy = false;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể hủy buổi khám.';
        this.busy = false;
      },
    });
  }
  open(item: AppointmentItem): void {
    this.selected = item;
    this.form = { ...this.emptyForm(), visitReason: item.reason || '' };
    this.error = '';
    this.notice = '';
  }
  close(): void {
    this.selected = undefined;
  }
  addPrescription(): void {
    this.form.prescriptions.push({ name: '', strength: '', dosage: '', frequency: '', duration: '', instructions: '' });
  }
  removePrescription(index: number): void {
    this.form.prescriptions.splice(index, 1);
  }
  canMarkNoShow(item: AppointmentItem): boolean {
    return item.status === 'confirmed' && new Date(`${item.date}T${item.time}:00+07:00`).getTime() <= Date.now();
  }
  markNoShow(item: AppointmentItem): void {
    this.busy = true;
    this.error = '';
    this.api.updateStatus(item._id, 'no_show').subscribe({
      next: () => { this.notice = 'Đã ghi nhận bệnh nhân vắng mặt.'; this.busy = false; this.load(); },
      error: (e) => { this.error = e?.error?.message || 'Không thể ghi nhận vắng mặt.'; this.busy = false; },
    });
  }
  complete(): void {
    if (!this.selected) return;
    this.busy = true;
    this.error = '';
    const f = this.form;
    const data = {
      visitReason: f.visitReason,
      symptoms: f.symptoms,
      medicalHistory: f.medicalHistory,
      clinicalFindings: f.clinicalFindings,
      diagnosis: f.diagnosis,
      treatmentPlan: f.treatmentPlan,
      conclusion: f.conclusion,
      followUpDate: f.followUpDate,
      prescriptions: f.prescriptions.filter((item) => item.name.trim()),
      vitalSigns: {
        bloodPressure: f.bloodPressure,
        heartRate: f.heartRate,
        temperature: f.temperature,
        weight: f.weight,
      },
    };
    this.api.completeVisit(this.selected._id, data).subscribe({
      next: () => {
        this.notice = 'Đã hoàn tất buổi khám và lưu hồ sơ y tế.';
        this.selected = undefined;
        this.busy = false;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể lưu hồ sơ khám.';
        this.busy = false;
      },
    });
  }
  statusLabel(status: AppointmentStatus): string {
    return {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      checked_in: 'Đang khám',
      cancelled: 'Đã hủy',
      completed: 'Hoàn tất',
      no_show: 'Vắng mặt',
    }[status];
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MedicalRecordService } from '../../cors/services/medical-record.service';

@Component({
  selector: 'app-patient-medical-records',
  templateUrl: './patient-medical-records.component.html',
  styleUrls: ['./patient-medical-records.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class PatientMedicalRecordsComponent implements OnInit {
  private readonly api = inject(MedicalRecordService);
  profile: any = null;
  visits: any[] = [];
  prescriptions: any[] = [];
  labResults: any[] = [];
  selectedRecord: any = null;
  section: 'visits' | 'prescriptions' | 'labs' = 'visits';
  loading = true;
  saving = false;
  editing = false;
  error = '';
  message = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.api.getPatientProfile().subscribe({ next: r => { this.profile = r.data; this.loading = false; }, error: e => { this.error = e?.error?.message || 'Không thể tải hồ sơ bệnh nhân.'; this.loading = false; } });
    this.api.getPatientVisits().subscribe({ next: r => this.visits = r.data || [], error: () => this.error = 'Không thể tải lịch sử khám.' });
    this.api.getPatientPrescriptions().subscribe({ next: r => this.prescriptions = r.data || [] });
    this.api.getPatientLabResults().subscribe({ next: r => this.labResults = r.data || [] });
  }

  saveProfile(): void {
    if (!this.profile || this.saving) return;
    this.saving = true;
    const { name, phone, dateOfBirth, gender, address } = this.profile;
    this.api.updatePatientProfile({ name, phone, dateOfBirth, gender, address }).subscribe({
      next: r => { this.profile = r.data; this.editing = false; this.saving = false; this.message = 'Đã cập nhật thông tin cá nhân.'; },
      error: e => { this.error = e?.error?.message || 'Không thể cập nhật thông tin.'; this.saving = false; },
    });
  }

  openRecord(visit: any): void {
    if (!visit.medicalRecord?._id) return;
    this.api.getPatientRecord(visit.medicalRecord._id).subscribe({ next: r => this.selectedRecord = r.data, error: e => this.error = e?.error?.message || 'Không thể tải chi tiết hồ sơ.' });
  }

  statusLabel(status: string): string {
    return ({ pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', checked_in: 'Đang khám', completed: 'Đã khám', cancelled: 'Đã hủy' } as Record<string, string>)[status] || status;
  }

  formatDate(value?: string): string {
    if (!value) return '—';
    const [year, month, day] = value.slice(0, 10).split('-');
    return `${day}/${month}/${year}`;
  }
}

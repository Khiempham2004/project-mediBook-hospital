import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Doctor } from '../../models/doctor.model';
import {
  MedicalRecordAdminStatus,
  MedicalRecordDetail,
  MedicalRecordListItem,
  MedicalRecordQuery,
  MedicalRecordSummary,
} from '../../models/medical-records.model';
import { DoctorsService } from '../../cors/services/doctors.service';
import { MedicalRecordService } from '../../cors/services/medical-record.service';

@Component({
  selector: 'app-medical-records',
  templateUrl: './medical-records.component.html',
  styleUrls: ['./medical-records.component.css'],
  standalone: false,
})
export class MedicalRecordsComponent implements OnInit, OnDestroy {
  private readonly recordsApi = inject(MedicalRecordService);
  private readonly doctorsApi = inject(DoctorsService);
  private searchTimer?: ReturnType<typeof setTimeout>;

  records: MedicalRecordListItem[] = [];
  doctors: Doctor[] = [];
  summary: MedicalRecordSummary = { total: 0, draft: 0, signed: 0, archived: 0 };
  query: MedicalRecordQuery = { page: 1, limit: 10, search: '', doctorId: '', date: '', status: '' };
  totalRecords = 0;
  totalPages = 1;
  loading = false;
  detailLoading = false;
  statusSaving = false;
  errorMessage = '';
  detailError = '';
  statusError = '';
  successMessage = '';
  selectedRecord: MedicalRecordDetail | null = null;
  detailOpen = false;
  statusDialogOpen = false;
  statusReason = '';
  statusRecordId = '';
  statusTarget: MedicalRecordAdminStatus = 'archived';

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  ngOnInit(): void {
    this.loadRecords();
    this.doctorsApi.getManagedDoctors(1, 100).subscribe({
      next: (response) => (this.doctors = response.data || []),
      error: () => (this.doctors = []),
    });
  }

  ngOnDestroy(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
  }

  loadRecords(): void {
    this.loading = true;
    this.errorMessage = '';
    this.recordsApi.getRecords(this.query).subscribe({
      next: (response) => {
        this.records = response.data || [];
        this.summary = response.summary || this.summary;
        this.totalRecords = response.pagination?.total ?? this.records.length;
        this.totalPages = Math.max(1, response.pagination?.totalPages ?? 1);
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error?.name === 'TimeoutError'
          ? 'Máy chủ phản hồi quá lâu. Vui lòng thử tải lại.'
          : error?.error?.message || 'Không thể tải hồ sơ y tế. Kiểm tra kết nối và quyền quản trị.';
        this.loading = false;
      },
    });
  }

  onSearchChanged(value: string): void {
    this.query.search = value;
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.applyFilters(), 300);
  }

  applyFilters(): void {
    this.query.page = 1;
    this.loadRecords();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.query.page || this.loading) return;
    this.query.page = page;
    this.loadRecords();
  }

  openDetail(record: MedicalRecordListItem): void {
    this.detailOpen = true;
    this.detailLoading = true;
    this.detailError = '';
    this.selectedRecord = null;
    this.recordsApi.getRecord(record._id).subscribe({
      next: (response) => {
        this.selectedRecord = response.data;
        this.detailLoading = false;
      },
      error: (error) => {
        this.detailError = error?.error?.message || 'Không thể tải chi tiết hồ sơ.';
        this.detailLoading = false;
      },
    });
  }

  closeDetail(): void {
    if (!this.statusSaving) this.detailOpen = false;
  }

  openStatusDialog(record: MedicalRecordListItem | MedicalRecordDetail): void {
    if (record.clinicalStatus === 'draft' && record.adminStatus !== 'archived') {
      this.errorMessage = 'Chỉ có thể lưu trữ hồ sơ chuyên môn đã ký.';
      return;
    }
    this.statusRecordId = record._id;
    this.statusTarget = record.adminStatus === 'archived' ? 'active' : 'archived';
    this.statusReason = '';
    this.statusError = '';
    this.statusDialogOpen = true;
  }

  closeStatusDialog(): void {
    if (!this.statusSaving) this.statusDialogOpen = false;
  }

  saveAdminStatus(): void {
    if (!this.statusRecordId || this.statusSaving) return;
    const reason = this.statusReason.trim();
    if (reason.length < 5 || reason.length > 500) {
      this.statusError = 'Lý do cần từ 5 đến 500 ký tự.';
      return;
    }
    this.statusSaving = true;
    this.statusError = '';
    this.successMessage = '';
    const recordId = this.statusRecordId;
    this.recordsApi.updateAdminStatus(recordId, this.statusTarget, reason).subscribe({
      next: (response) => {
        this.successMessage = response.message || 'Đã cập nhật trạng thái hồ sơ.';
        this.statusSaving = false;
        this.statusDialogOpen = false;
        if (this.selectedRecord?._id === recordId) this.selectedRecord = response.data;
        this.loadRecords();
      },
      error: (error) => {
        this.statusError = error?.error?.message || 'Không thể cập nhật trạng thái hồ sơ.';
        this.statusSaving = false;
      },
    });
  }

  recordStatusLabel(record: Pick<MedicalRecordListItem, 'clinicalStatus' | 'adminStatus'>): string {
    if (record.adminStatus === 'archived') return 'Đã lưu trữ';
    return record.clinicalStatus === 'signed' ? 'Đã ký' : 'Bản nháp';
  }

  statusClass(record: Pick<MedicalRecordListItem, 'clinicalStatus' | 'adminStatus'>): string {
    if (record.adminStatus === 'archived') return 'archived';
    return record.clinicalStatus;
  }

  formatDate(value: string): string {
    if (!value) return '—';
    const [year, month, day] = value.slice(0, 10).split('-');
    return `${day}/${month}/${year}`;
  }
}

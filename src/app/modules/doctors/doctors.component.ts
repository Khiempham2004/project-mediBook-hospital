import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { finalize } from 'rxjs';
import { DoctorsService } from '../../cors/services/doctors.service';
import { CreateDoctorPayload, Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-doctors',
  templateUrl: './doctors.component.html',
  styleUrls: ['./doctors.component.css'],
  standalone: false,
})
export class DoctorsComponent implements OnInit {
  private doctorsApi = inject(DoctorsService);

  doctors: Doctor[] = [];
  currentPage = 1;
  pageSize = 10;
  totalDoctors = 0;
  totalPages = 1;
  searchTerm = '';
  specialtyFilter = '';
  statusFilter = '';
  loading = false;
  submitting = false;
  busyDoctorId = '';
  modalOpen = false;
  errorMessage = '';
  successMessage = '';
  form: CreateDoctorPayload = this.emptyForm();
  private readonly cdr = inject(ChangeDetectorRef);

  get specialties(): string[] {
    return [...new Set(this.doctors.map((doctor) => doctor.specialty).filter(Boolean))].sort();
  }

  get activeCount(): number {
    return this.doctors.filter((doctor) => doctor.isActive).length;
  }

  get inactiveCount(): number {
    return this.doctors.length - this.activeCount;
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get filteredDoctors(): Doctor[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.doctors.filter((doctor) => {
      const matchesQuery = !query || [doctor.name, doctor.email, doctor.phone]
        .some((value) => value?.toLowerCase().includes(query));
      const matchesSpecialty = !this.specialtyFilter || doctor.specialty === this.specialtyFilter;
      const matchesStatus = !this.statusFilter || String(doctor.isActive) === this.statusFilter;
      return matchesQuery && matchesSpecialty && matchesStatus;
    });
  }

  ngOnInit(): void {
    this.loadDoctors();
    this.cdr.detectChanges();
  }

  loadDoctors(): void {
    this.loading = true;
    this.errorMessage = '';
    this.doctorsApi.getManagedDoctors(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.doctors = response.data || [];
        this.totalDoctors = response.pagination?.total ?? this.doctors.length;
        this.totalPages = Math.max(1, response.pagination?.totalPages ?? 1);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || (error?.name === 'TimeoutError'
          ? 'Máy chủ phản hồi quá lâu. Vui lòng tải lại.'
          : 'Không thể tải danh sách bác sĩ. Kiểm tra kết nối và quyền quản trị.');
        this.loading = false;
      },
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.currentPage = page;
    this.loadDoctors();
  }

  openCreateForm(): void {
    this.form = this.emptyForm();
    this.errorMessage = '';
    this.modalOpen = true;
  }

  closeCreateForm(): void {
    if (!this.submitting) this.modalOpen = false;
  }

  createDoctor(): void {
    if (this.submitting) return;
    this.errorMessage = '';
    this.successMessage = '';
    const missingFields = [
      ['Họ và tên', this.form.name],
      ['Email đăng nhập', this.form.email],
      ['Mật khẩu khởi tạo', this.form.password],
      ['Chuyên khoa', this.form.specialty],
    ].filter(([, value]) => !String(value ?? '').trim()).map(([label]) => label);

    if (missingFields.length) {
      this.errorMessage = `Vui lòng nhập ${missingFields.join(', ')}.`;
      return;
    }
    if (this.form.name.trim().length < 2) {
      this.errorMessage = 'Họ và tên cần có ít nhất 2 ký tự.';
      return;
    }
    if (this.form.password.length < 8) {
      this.errorMessage = 'Mật khẩu khởi tạo cần có ít nhất 8 ký tự.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email.trim())) {
      this.errorMessage = 'Vui lòng nhập email hợp lệ.';
      return;
    }
    const payload = {
      ...this.form,
      name: this.form.name.trim(),
      email: this.form.email.trim().toLowerCase(),
      phone: this.form.phone.trim(),
      specialty: this.form.specialty.trim(),
      bio: this.form.bio.trim(),
      consultationFee: Number(this.form.consultationFee) || 0,
    };
    this.submitting = true;
    this.doctorsApi.createDoctor(payload).pipe(
      finalize(() => (this.submitting = false)),
    ).subscribe({
      next: (response) => {
        this.currentPage = 1;
        this.loadDoctors();
        this.successMessage = response.message || 'Đã thêm bác sĩ.';
        this.modalOpen = false;
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Không thể tạo tài khoản bác sĩ.';
      },
    });
  }

  toggleDoctorStatus(doctor: Doctor): void {
    if (this.busyDoctorId) return;
    const nextStatus = !doctor.isActive;
    const action = nextStatus ? 'kích hoạt' : 'tạm ngưng';
    if (!window.confirm(`Bạn muốn ${action} bác sĩ ${doctor.name}?`)) return;
    this.errorMessage = '';
    this.successMessage = '';
    this.busyDoctorId = doctor._id;
    this.doctorsApi.setDoctorStatus(doctor._id, nextStatus).subscribe({
      next: (response) => {
        this.loadDoctors();
        this.successMessage = response.message || 'Đã cập nhật trạng thái bác sĩ.';
        this.busyDoctorId = '';
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Không thể cập nhật trạng thái bác sĩ.';
        this.busyDoctorId = '';
      },
    });
  }

  private emptyForm(): CreateDoctorPayload {
    return { name: '', email: '', password: '', phone: '', specialty: '', consultationFee: 0, bio: '' };
  }
}

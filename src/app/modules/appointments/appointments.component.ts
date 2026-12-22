import { Component, OnInit, inject } from '@angular/core';
import { AppointmentItem, AppointmentService, AppointmentStatus, DoctorOption } from '../../cors/services/appointment.service';
import { AuthService } from '../../cors/services/auth.service';

@Component({
  selector: 'app-appointments',
  templateUrl: './appointments.component.html',
  styleUrls: ['./appointments.component.css'],
  standalone: false,
})
export class AppointmentsComponent implements OnInit {
  private searchTimer?: ReturnType<typeof setTimeout>;
  private appointmentsApi = inject(AppointmentService);
  private auth = inject(AuthService);

  appointments: AppointmentItem[] = [];
  currentPage = 1;
  pageSize = 10;
  totalAppointments = 0;
  totalPages = 1;
  doctors: DoctorOption[] = [];
  availableSlots: { time: string; available: boolean }[] = [];
  selectedDoctorId = '';
  selectedDate: Date | null = null;
  calendarOpen = false;
  calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  readonly weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  readonly monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  selectedTime = '';
  reason = '';
  searchTerm = '';
  statusFilter = '';
  dateFilter: Date | null = null;
  loading = false;
  submitting = false;
  availabilityLoading = false;
  doctorsLoading = false;
  busyAppointmentId = '';
  errorMessage = '';
  successMessage = '';

  get isAdmin(): boolean {
    return this.auth.getCurrentUser()?.role === 'admin';
  }
  get isDoctor(): boolean {
    return this.auth.getCurrentUser()?.role === 'doctor';
  }

  get pendingCount(): number { return this.appointments.filter((item) => item.status === 'pending').length; }
  get confirmedCount(): number { return this.appointments.filter((item) => item.status === 'confirmed').length; }
  get completedCount(): number { return this.appointments.filter((item) => item.status === 'completed').length; }
  get pageNumbers(): number[] { return Array.from({ length: this.totalPages }, (_, index) => index + 1); }
  get calendarCells(): Date[] {
    const firstDay = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), 1).getDay();
    const offset = (firstDay + 6) % 7;
    return Array.from({ length: 42 }, (_, index) => new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), index - offset + 1));
  }
  get selectedDateLabel(): string {
    return this.selectedDate ? `${String(this.selectedDate.getDate()).padStart(2, '0')}/${String(this.selectedDate.getMonth() + 1).padStart(2, '0')}/${this.selectedDate.getFullYear()}` : '';
  }

  changeCalendarMonth(offset: number): void {
    this.calendarMonth = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + offset, 1);
  }

  changeCalendarYear(offset: number): void {
    this.calendarMonth = new Date(this.calendarMonth.getFullYear() + offset, this.calendarMonth.getMonth(), 1);
  }

  isCurrentCalendarMonth(date: Date): boolean {
    return date.getMonth() === this.calendarMonth.getMonth();
  }

  selectCalendarDate(date: Date): void {
    if (this.disablePastDates(date)) return;
    this.selectedDate = date;
    this.calendarOpen = false;
    this.onDoctorOrDateChanged();
  }

  selectToday(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    this.selectCalendarDate(today);
  }

  isSelectedCalendarDate(date: Date): boolean {
    return !!this.selectedDate && this.localDateString(date) === this.localDateString(this.selectedDate);
  }

  ngOnInit(): void {
    this.loadAppointments();
    if (!this.isAdmin) this.loadDoctors();
  }

  loadAppointments(): void {
    this.loading = true;
    this.errorMessage = '';
    this.appointmentsApi.getAppointments(this.currentPage, this.pageSize, this.searchTerm, this.statusFilter, this.dateFilter ? this.localDateString(this.dateFilter) : '').subscribe({
      next: (response) => {
        this.appointments = response.data || [];
        this.totalAppointments = response.pagination?.total ?? this.appointments.length;
        this.totalPages = Math.max(1, response.pagination?.totalPages ?? 1);
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error?.name === 'TimeoutError'
          ? 'Máy chủ phản hồi quá lâu. Vui lòng thử tải lại.'
          : error?.error?.message || 'Không thể tải lịch khám. Kiểm tra kết nối máy chủ và đăng nhập.';
        this.loading = false;
      },
    });
  }

  onSearchChanged(value: string): void {
    this.searchTerm = value;
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.currentPage = 1;
      this.loadAppointments();
    }, 300);
  }

  onStatusChanged(status: string): void {
    this.statusFilter = status;
    this.currentPage = 1;
    this.loadAppointments();
  }

  onDateChanged(date: Date | null): void {
    this.dateFilter = date;
    this.currentPage = 1;
    this.loadAppointments();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) return;
    this.currentPage = page;
    this.loadAppointments();
  }

  private loadDoctors(): void {
    this.doctorsLoading = true;
    this.appointmentsApi.getDoctors().subscribe({
      next: (response) => { this.doctors = response.data || []; this.doctorsLoading = false; },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Không thể tải danh sách bác sĩ. Kiểm tra kết nối máy chủ.';
        this.doctorsLoading = false;
      },
    });
  }

  onDoctorOrDateChanged(): void {
    this.availableSlots = [];
    this.selectedTime = '';
    this.errorMessage = '';
    if (!this.selectedDoctorId || !this.selectedDate) return;
    this.availabilityLoading = true;
    this.appointmentsApi.getAvailability(this.selectedDoctorId, this.localDateString(this.selectedDate)).subscribe({
      next: (response) => { this.availableSlots = response.data || []; this.availabilityLoading = false; },
      error: (error) => {
        this.errorMessage = error?.error?.message || (error?.name === 'TimeoutError' ? 'Máy chủ phản hồi quá lâu khi tải giờ khám.' : 'Không thể tải giờ khám.');
        this.availabilityLoading = false;
      },
    });
  }

  bookAppointment(): void {
    this.errorMessage = '';
    this.successMessage = '';
    if (!this.selectedDoctorId || !this.selectedDate || !this.selectedTime) {
      this.errorMessage = 'Vui lòng chọn bác sĩ, ngày và giờ khám.';
      return;
    }
    this.submitting = true;
    this.appointmentsApi.createAppointment({
      doctorId: this.selectedDoctorId,
      date: this.localDateString(this.selectedDate),
      time: this.selectedTime,
      reason: this.reason.trim(),
    }).subscribe({
      next: (response) => {
        this.successMessage = response.message || 'Đặt lịch khám thành công.';
        this.selectedDoctorId = '';
        this.selectedDate = null;
        this.selectedTime = '';
        this.availableSlots = [];
        this.reason = '';
        this.submitting = false;
        this.currentPage = 1;
        this.loadAppointments();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Không thể đặt lịch khám.';
        this.submitting = false;
        if (error?.status === 409) this.onDoctorOrDateChanged();
      },
    });
  }

  cancelAppointment(item: AppointmentItem): void {
    if (this.busyAppointmentId || !window.confirm('Bạn muốn hủy lịch khám này?')) return;
    this.busyAppointmentId = item._id;
    this.appointmentsApi.cancelAppointment(item._id).subscribe({
      next: () => { this.busyAppointmentId = ''; this.loadAppointments(); },
      error: (error) => { this.errorMessage = error?.error?.message || 'Không thể hủy lịch khám.'; this.busyAppointmentId = ''; },
    });
  }

  setStatus(item: AppointmentItem, status: AppointmentStatus): void {
    if (this.busyAppointmentId) return;
    this.busyAppointmentId = item._id;
    this.appointmentsApi.updateStatus(item._id, status).subscribe({
      next: () => { this.busyAppointmentId = ''; this.loadAppointments(); },
      error: (error) => { this.errorMessage = error?.error?.message || 'Không thể cập nhật lịch khám.'; this.busyAppointmentId = ''; },
    });
  }

  statusLabel(status: AppointmentStatus): string {
    return ({
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      checked_in: 'Bệnh nhân đã đến',
      cancelled: 'Đã hủy',
      completed: 'Hoàn tất',
      no_show: 'Vắng mặt',
    })[status];
  }

  disablePastDates = (date: Date): boolean =>
    this.localDateString(date) < this.localDateString(new Date());

  private localDateString(date: Date): string {
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 10);
  }
}

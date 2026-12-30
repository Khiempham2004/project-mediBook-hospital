import { ChangeDetectorRef, Component, OnInit, ViewChild, inject } from '@angular/core';
import {
  AppointmentItem,
  AppointmentService,
  AppointmentStatus,
  DoctorOption,
  TimeSlot,
} from '../../cors/services/appointment.service';
import { AuthService } from '../../cors/services/auth.service';
import { MedicalRecordService } from '../../cors/services/medical-record.service';
import {
  PatientInformationData,
  PatientIntformation,
} from './component/patient-intformation/patient-intformation';
import { finalize } from 'rxjs';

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
  private medicalRecordsApi = inject(MedicalRecordService);

  @ViewChild(PatientIntformation) patientInformationComponent?: PatientIntformation;

  patientInfovalid = false;
  private profileDefaults: Partial<PatientInformationData> = {};
  patientInfoData: PatientInformationData = {
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    reason: '',
  };
  specialties: string[] = [];
  filterSpecialty: DoctorOption[] = [];
  selectedSpecialty = '';
  appointments: AppointmentItem[] = [];
  currentPage = 1;
  pageSize = 10;
  totalAppointments = 0;
  totalPages = 1;
  doctors: DoctorOption[] = [];
  availableSlots: TimeSlot[] = [];
  selectedDoctorId = '';
  selectedDate: Date | null = null;

  selectedTime = '';
  reason = '';
  searchTerm = '';
  statusFilter = '';
  dateFilter: Date | null = null;
  loading = false;
  submitting = false;
  availabilityLoading = false;
  doctorsLoading = false;
  doctorsError = '';
  availabilityError = '';
  busyAppointmentId = '';
  errorMessage = '';
  successMessage = '';
  // Ngăn response cũ ghi đè dữ liệu mới
  private availabilityRequestId = 0;
  private readonly cdr = inject(ChangeDetectorRef);
  get isAdmin(): boolean {
    return this.auth.getCurrentUser()?.role === 'admin';
  }
  get isDoctor(): boolean {
    return this.auth.getCurrentUser()?.role === 'doctor';
  }

  get pendingCount(): number {
    return this.appointments.filter((item) => item.status === 'pending').length;
  }
  get confirmedCount(): number {
    return this.appointments.filter((item) => item.status === 'confirmed').length;
  }
  get completedCount(): number {
    return this.appointments.filter((item) => item.status === 'completed').length;
  }
  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }
  get selectedDateLabel(): string {
    return this.selectedDate
      ? `${String(this.selectedDate.getDate()).padStart(2, '0')}/${String(this.selectedDate.getMonth() + 1).padStart(2, '0')}/${this.selectedDate.getFullYear()}`
      : '';
  }

  ngOnInit(): void {
    this.loadAppointments();
    this.cdr.detectChanges();
    if (!this.isAdmin && !this.isDoctor) {
      this.loadDoctors();
    }
    const user = this.auth.getCurrentUser();
    this.profileDefaults = {
      name: user?.name || '',
      email: user?.email || '',
    };
    this.patientInfoData = {
      ...this.patientInfoData,
      ...this.profileDefaults,
    };
    if (!this.isAdmin && !this.isDoctor) {
      this.medicalRecordsApi.getPatientProfile().subscribe({
        next: (response) => {
          const profile = response?.data;
          if (!profile) return;
          this.profileDefaults = {
            name: profile.name || user?.name || '',
            email: profile.email || user?.email || '',
            phone: profile.phone || '',
            dateOfBirth: profile.dateOfBirth || '',
            gender: profile.gender || '',
          };
          this.patientInfoData = {
            ...this.patientInfoData,
            ...this.profileDefaults,
          };
          this.cdr.detectChanges();
        },
        error: () => {
          // Keep basic name/email from current login session when profile request fails.
        },
      });
    }
  }
  onPatientInfoChanged(data: PatientInformationData): void {
    this.patientInfoData = data;
    this.reason = data.reason;
  }

  onPatientInfoValidityChanged(valid: boolean): void {
    this.patientInfovalid = valid;
  }
  private loadDoctors(): void {
    this.doctorsLoading = true;
    this.doctorsError = '';

    this.appointmentsApi.getDoctors().subscribe({
      next: (response) => {
        this.doctors = response.data || [];

        this.specialties = [
          ...new Set(
            this.doctors
              .map((doctor) => doctor.specialty?.trim())
              .filter((specialty): specialty is string => !!specialty),
          ),
        ];
        this.doctorsLoading = false;
      },
      error: (error) => {
        this.doctorsError = error?.error?.message || 'Không thể tải danh sách bác sĩ.';
        this.doctorsLoading = false;
      },
    });
  }

  loadAppointments(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();
    this.appointmentsApi
      .getAppointments(
        this.currentPage,
        this.pageSize,
        this.searchTerm,
        this.statusFilter,
        this.dateFilter ? this.localDateString(this.dateFilter) : '',
      )
      .subscribe({
        next: (response) => {
          this.appointments = response.data || [];
          this.totalAppointments = response.pagination?.total ?? this.appointments.length;
          this.totalPages = Math.max(1, response.pagination?.totalPages ?? 1);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.errorMessage =
            error?.name === 'TimeoutError'
              ? 'Máy chủ phản hồi quá lâu. Vui lòng thử tải lại.'
              : error?.error?.message ||
                'Không thể tải lịch khám. Kiểm tra kết nối máy chủ và đăng nhập.';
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

  onSpecialtyChanged(specialty: string) {
    this.selectedSpecialty = specialty;
    this.filterSpecialty = this.doctors.filter((doctor) => doctor.specialty?.trim() === specialty);
    this.selectedDoctorId = '';
    this.selectedDate = null;
    this.selectedTime = '';
    this.availableSlots = [];
    this.availabilityError = '';
    this.availabilityLoading = false;
    this.availabilityRequestId++;
  }

  onDoctorChanged(doctorId: string): void {
    this.selectedDoctorId = doctorId;
    // Bác sĩ thay đổi thì reset ngày và giờ
    this.selectedDate = null;
    this.selectedTime = '';
    this.availableSlots = [];
    this.availabilityError = '';
    this.availabilityLoading = false;
    // Không sử dụng kết quả tải giờ của bác sĩ cũ
    this.availabilityRequestId++;
  }
  onBookingDateChanged(date: Date | null): void {
    this.selectedDate = date;
    this.selectedTime = '';
    this.availableSlots = [];
    this.availabilityError = '';
    if (!this.selectedDoctorId || !date) {
      this.availabilityRequestId++;
      this.availabilityLoading = false;
      return;
    }
    this.onDoctorOrDateChanged();
  }

  onDoctorOrDateChanged(): void {
    if (!this.selectedDoctorId || !this.selectedDate) {
      return;
    }
    const doctorId = this.selectedDoctorId;
    const date = this.localDateString(this.selectedDate);

    const requestId = ++this.availabilityRequestId;

    this.availabilityLoading = true;
    this.availabilityError = '';
    this.availableSlots = [];
    this.selectedTime = '';

    this.appointmentsApi.getAvailability(doctorId, date).subscribe({
      next: (response) => {
        if (requestId !== this.availabilityRequestId) return;

        this.availableSlots = (response.data || []).filter((slot) => slot.available);

        this.availabilityLoading = false;
      },
      error: (error) => {
        if (requestId !== this.availabilityRequestId) return;
        this.availabilityError =
          error?.name === 'TimeoutError'
            ? 'Máy chủ phản hồi quá lâu khi tải giờ khám.'
            : error?.error?.message || 'Không thể tải giờ khám.';

        this.availabilityLoading = false;
      },
    });
  }

  bookAppointment(): void {
    if (this.submitting) return;

    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.selectedSpecialty ||
      !this.selectedDoctorId ||
      !this.selectedDate ||
      !this.selectedTime
    ) {
      this.errorMessage = 'Vui lòng chọn đầy đủ chuyên khoa, bác sĩ, ngày và giờ khám.';
      return;
    }

    if (!this.patientInfovalid) {
      this.patientInformationComponent?.markAllAsTouched();
      this.errorMessage = 'Vui lòng kiểm tra và điền đầy đủ thông tin bệnh nhân.';
      return;
    }

    if (this.availabilityLoading) {
      this.errorMessage = 'Đang kiểm tra khung giờ khám. Vui lòng thử lại.';
      return;
    }

    const selectedSlot = this.availableSlots.find(
      (slot) => slot.time === this.selectedTime && slot.available,
    );

    if (!selectedSlot) {
      this.errorMessage = 'Khung giờ đã chọn không còn khả dụng.';
      return;
    }

    const submittedPhone = this.patientInfoData.phone.trim();
    const submittedDob = this.patientInfoData.dateOfBirth.trim();
    const submittedGender = this.patientInfoData.gender.trim();

    this.submitting = true;
    this.cdr.detectChanges();
    this.appointmentsApi
      .createAppointment({
        doctorId: this.selectedDoctorId,
        date: this.localDateString(this.selectedDate),
        time: this.selectedTime,
        reason: this.patientInfoData.reason.trim(),
        phone: submittedPhone,
        dateOfBirth: submittedDob,
        gender: submittedGender,
      })
      .pipe(
        finalize(() => {
          this.submitting = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.successMessage =
            response.message || 'Đặt lịch khám thành công. Vui lòng chờ admin xác nhận.';

          this.profileDefaults = {
            ...this.profileDefaults,
            name: this.patientInfoData.name.trim() || this.profileDefaults.name || '',
            email: this.patientInfoData.email.trim() || this.profileDefaults.email || '',
            phone: submittedPhone,
            dateOfBirth: submittedDob,
            gender: submittedGender,
          };
          this.selectedSpecialty = '';
          this.filterSpecialty = [];
          this.selectedDoctorId = '';
          this.selectedDate = null;
          this.selectedTime = '';
          this.availableSlots = [];
          this.availabilityError = '';
          this.availabilityLoading = false;
          this.patientInfoData = {
            name: this.profileDefaults.name || '',
            email: this.profileDefaults.email || '',
            phone: this.profileDefaults.phone || '',
            dateOfBirth: this.profileDefaults.dateOfBirth || '',
            gender: this.profileDefaults.gender || '',
            reason: '',
          };

          this.patientInformationComponent?.resetForm(this.patientInfoData);
          this.reason = '';
          this.currentPage = 1;
          this.loadAppointments();
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || 'Không thể đặt lịch khám.';

          if (error?.status === 409) {
            this.onDoctorOrDateChanged();
          }
        },
      });
  }

  cancelAppointment(item: AppointmentItem): void {
    if (this.busyAppointmentId || !window.confirm('Bạn muốn hủy lịch khám này?')) return;
    this.busyAppointmentId = item._id;
    this.appointmentsApi.cancelAppointment(item._id).subscribe({
      next: () => {
        this.busyAppointmentId = '';
        this.loadAppointments();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Không thể hủy lịch khám.';
        this.busyAppointmentId = '';
      },
    });
  }

  setStatus(item: AppointmentItem, status: AppointmentStatus): void {
    if (this.busyAppointmentId) return;
    this.busyAppointmentId = item._id;
    this.appointmentsApi.updateStatus(item._id, status).subscribe({
      next: () => {
        this.busyAppointmentId = '';
        this.loadAppointments();
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Không thể cập nhật lịch khám.';
        this.busyAppointmentId = '';
      },
    });
  }

  statusLabel(status: AppointmentStatus): string {
    return {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      checked_in: 'Bệnh nhân đã đến',
      cancelled: 'Đã hủy',
      completed: 'Hoàn tất',
      no_show: 'Vắng mặt',
    }[status];
  }

  disablePastDates = (date: Date): boolean =>
    this.localDateString(date) < this.localDateString(new Date()) || date.getDay() === 0;

  private localDateString(date: Date): string {
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 10);
  }
}

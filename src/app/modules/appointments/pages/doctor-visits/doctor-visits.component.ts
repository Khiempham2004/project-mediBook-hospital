import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AppointmentItem,
  AppointmentService,
  AppointmentStatus,
} from '../../../../cors/services/appointment.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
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

  currentPage = 1;
  currentPageSize = 10;
  totalAppointment = 0;
  totalPage = 0;
  pageNumber: number[] = [];

  searchItems = '';
  statusFilter = '';
  dateFilter: string | null = null;
  private readonly cdr = inject(ChangeDetectorRef);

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
      prescriptions: [] as Array<{
        name: string;
        strength: string;
        dosage: string;
        frequency: string;
        duration: string;
        instructions: string;
      }>,
    };
  }
  load(): void {
    this.loading = true;
    this.error = '';
    this.api
      .getAppointments(
        this.currentPage,
        this.currentPageSize,
        this.searchItems,
        this.statusFilter,
        this.dateFilter || '',
      )
      .subscribe({
        next: (res) => {
          this.appointments = res.data || [];
          this.totalAppointment = res.pagination?.total || 0;
          this.totalPage = res.pagination?.totalPages || 0;

          this.pageNumber = Array.from({ length: this.totalPage }, (_, index) => index + 1);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (e) => {
          this.error = e?.error?.message || 'Không thể tải lịch khám.';
          this.loading = false;
        },
      });
  }

  private formatDate(value: string | Date) {
    const date = new Date(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  onSearchChanged(value: string): void {
    this.searchItems = value;
    this.currentPage = 1;
    this.load();
  }

  onStatusChanged(value: string): void {
    this.statusFilter = value;
    this.currentPage = 1;
    this.load();
  }

  onDateChanged(value: Date | null): void {
    this.dateFilter = value ? this.formatDate(value) : null;
    this.currentPage = 1;
    this.load();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPage || page === this.currentPage || this.loading) {
      return;
    }

    this.currentPage = page;
    this.load();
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
    this.form.prescriptions.push({
      name: '',
      strength: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
    });
  }
  removePrescription(index: number): void {
    this.form.prescriptions.splice(index, 1);
  }
  canMarkNoShow(item: AppointmentItem): boolean {
    return (
      item.status === 'confirmed' &&
      new Date(`${item.date}T${item.time}:00+07:00`).getTime() <= Date.now()
    );
  }
  markNoShow(item: AppointmentItem): void {
    this.busy = true;
    this.error = '';
    this.api.updateStatus(item._id, 'no_show').subscribe({
      next: () => {
        this.notice = 'Đã ghi nhận bệnh nhân vắng mặt.';
        this.busy = false;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể ghi nhận vắng mặt.';
        this.busy = false;
      },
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

  calendarOpen = false;

  monthNames = [
    'Tháng 1',
    'Tháng 2',
    'Tháng 3',
    'Tháng 4',
    'Tháng 5',
    'Tháng 6',
    'Tháng 7',
    'Tháng 8',
    'Tháng 9',
    'Tháng 10',
    'Tháng 11',
    'Tháng 12',
  ];
  weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  calendarMonth = new Date();

  get selectedDateLabel(): string {
    if (!this.dateFilter) {
      return '';
    }
    const [year, month, day] = this.dateFilter.split('-');
    return `${day}/${month}/${year}`;
  }

  get calendarCells(): Date[] {
    const year = this.calendarMonth.getFullYear();
    const month = this.calendarMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const startDay = (firstDay.getDay() + 6) % 7;

    const startDate = new Date(year, month, 1 - startDay);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);
      return date;
    });
  }

  changeCalendarMonth(amount: number): void {
    this.calendarMonth = new Date(
      this.calendarMonth.getFullYear(),
      this.calendarMonth.getMonth() + amount,
      1,
    );
  }

  changeCalendarYear(amount: number): void {
    this.calendarMonth = new Date(
      this.calendarMonth.getFullYear() + amount,
      this.calendarMonth.getMonth(),
      1,
    );
  }

  isCurrentCalendarMonth(date: Date): boolean {
    return (
      date.getMonth() === this.calendarMonth.getMonth() &&
      date.getFullYear() === this.calendarMonth.getFullYear()
    );
  }

  
  isSelectedCalendarDate(date: Date): boolean {
    return !!this.dateFilter && this.formatDate(date) === this.dateFilter;
  }

  disablePastDates(date: Date): boolean {
   return this.loading;
  }

  selectCalendarDate(date: Date): void {
    if (this.disablePastDates(date)) return;

    this.dateFilter = this.formatDate(date);
    this.currentPage = 1;
    this.calendarOpen = false;
    this.load();
  }

  selectToday(): void {
    this.selectCalendarDate(new Date());
  }

  toggleCalendar(): void {
    if (this.loading) return;

    if (!this.calendarOpen) {
      const date = this.dateFilter ? new Date(`${this.dateFilter}T00:00:00`) : new Date();

      this.calendarMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    }

    this.calendarOpen = !this.calendarOpen;
  }

  clearDateFilter(): void {
  this.dateFilter = null;
  this.currentPage = 1;
  this.load();
}
}

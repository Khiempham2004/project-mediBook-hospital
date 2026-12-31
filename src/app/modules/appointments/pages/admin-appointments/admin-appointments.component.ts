import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AppointmentItem,
  AppointmentService,
  AppointmentStatus,
} from '../../../../cors/services/appointment.service';
import { StaffService } from '../../../../cors/services/staff.service';
import { StaffUser } from '../../../../models/staff.model';

@Component({
  standalone: true,
  selector: 'app-admin-appointments',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-appointments.component.html',
  styleUrl: './admin-appointments.component.css',
})
export class AdminAppointmentsComponent implements OnInit {
  private api = inject(AppointmentService);
  private staffApi = inject(StaffService);
  appointments: AppointmentItem[] = [];
  loading = false;
  busyId = '';
  error = '';
  message = '';
  nurses: StaffUser[] = [];
  nurseSelection: Record<string, string[]> = {};
  status = '';
  date = '';
  dateFilter: Date | null = null;
  calendarOpen = false;
  calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  readonly weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  readonly monthNames = [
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
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.load();
    this.staffApi.list().subscribe({
      next: (r) => (this.nurses = (r.data || []).filter((s) => s.role === 'nurse' && s.isActive)),
    });
  }

  load(): void {
    this.error = '';
    const cached = this.api.getCachedAppointments(1, 100, '', this.status, this.date);

    // 2. Có cache thì hiển thị ngay, không chờ API
    if (cached) {
      this.appointments = cached.data || [];
      this.syncNurseSelection();
    }
    this.cdr.detectChanges();
    this.api.getAppointments(1, 100, '', this.status, this.date).subscribe({
      next: (response) => {
        this.appointments = response.data || [];
        for (const item of this.appointments)
          this.nurseSelection[item._id] = (item.assignedNurses || []).map((n) => n._id);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tải danh sách lịch hẹn.';
        this.loading = false;
      },
    });
  }
  private syncNurseSelection(): void {
    for (const item of this.appointments) {
      this.nurseSelection[item._id] = (item.assignedNurses || []).map((n) => n._id);
    }
  }
  assignNurses(item: AppointmentItem): void {
    this.busyId = item._id;
    this.error = '';
    this.api.assignNurses(item._id, this.nurseSelection[item._id] || []).subscribe({
      next: () => {
        this.message = 'Đã cập nhật phân công điều dưỡng.';
        this.busyId = '';
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể phân công điều dưỡng.';
        this.busyId = '';
      },
    });
  }
  isNurseSelected(item: AppointmentItem, nurseId: string): boolean {
    return (this.nurseSelection[item._id] || []).includes(nurseId);
  }
  toggleNurse(item: AppointmentItem, nurseId: string, event: Event): void {
    const selected = new Set(this.nurseSelection[item._id] || []);
    if ((event.target as HTMLInputElement).checked) selected.add(nurseId);
    else selected.delete(nurseId);
    this.nurseSelection[item._id] = [...selected];
  }
  selectedNurseNames(item: AppointmentItem): string[] {
    const selected = new Set(this.nurseSelection[item._id] || []);
    return this.nurses.filter((nurse) => selected.has(nurse._id)).map((nurse) => nurse.name);
  }
  get calendarTitle(): string {
    return `${this.monthNames[this.calendarMonth.getMonth()]} ${this.calendarMonth.getFullYear()}`;
  }
  get calendarDays(): { date: Date; day: number; currentMonth: boolean }[] {
    const first = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(first.getFullYear(), first.getMonth(), index - offset + 1);
      return { date, day: date.getDate(), currentMonth: date.getMonth() === first.getMonth() };
    });
  }
  moveCalendarMonth(amount: number): void {
    this.calendarMonth = new Date(
      this.calendarMonth.getFullYear(),
      this.calendarMonth.getMonth() + amount,
      1,
    );
  }
  moveCalendarYear(amount: number): void {
    this.calendarMonth = new Date(
      this.calendarMonth.getFullYear() + amount,
      this.calendarMonth.getMonth(),
      1,
    );
  }
  chooseCalendarDate(date: Date): void {
    this.dateFilter = date;
    this.date = this.localDateString(date);
    this.calendarOpen = false;
    this.load();
  }
  clearCalendarDate(): void {
    this.dateFilter = null;
    this.date = '';
    const toDay = new Date();
    this.calendarMonth = new Date(
      toDay.getFullYear(),
      toDay.getMonth(),
    )
    this.calendarOpen = false;
    this.load();
  }
  selectToday(): void {
    const today = new Date();
    this.calendarMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );
    this.dateFilter = today;
    this.date = this.localDateString(today);
    this.calendarOpen = false;
    
    this.chooseCalendarDate(new Date());
  }
  isSelectedCalendarDate(date: Date): boolean {
    return (
      !!this.dateFilter && this.localDateString(this.dateFilter) === this.localDateString(date)
    );
  }
  isToday(date: Date): boolean {
    return this.localDateString(date) === this.localDateString(new Date());
  }
  formatDate(value: string): string {
    if (!value) return '';
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }
  private localDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  update(item: AppointmentItem, status: 'confirmed' | 'cancelled'): void {
    this.busyId = item._id;
    this.error = '';
    this.message = '';
    this.api.updateStatus(item._id, status).subscribe({
      next: () => {
        this.message = status === 'confirmed' ? 'Đã xác nhận lịch khám.' : 'Đã hủy lịch khám.';
        this.busyId = '';
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể cập nhật lịch khám.';
        this.busyId = '';
      },
    });
  }
  canMarkNoShow(item: AppointmentItem): boolean {
    return (
      item.status === 'confirmed' &&
      new Date(`${item.date}T${item.time}:00+07:00`).getTime() <= Date.now()
    );
  }
  markNoShow(item: AppointmentItem): void {
    this.busyId = item._id;
    this.api.updateStatus(item._id, 'no_show').subscribe({
      next: () => {
        this.message = 'Đã ghi nhận bệnh nhân vắng mặt.';
        this.busyId = '';
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể ghi nhận vắng mặt.';
        this.busyId = '';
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

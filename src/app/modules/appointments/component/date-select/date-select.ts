import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { form } from '@angular/forms/signals';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
  selector: 'app-date-select',
  styleUrl: './date-select.css',
  templateUrl: './date-select.html',
  standalone: false,
})
export class DateSelect {
  @Input() value: Date | null = null;
  @Input() disabled = false;
  @Input() loading = false;

  @Output() valueChange = new EventEmitter<Date | null>();

  calendarOpen = false;
  private readonly notifiCation = inject(NzNotificationService);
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
    return this.value ? this.value.toLocaleDateString('vi-VN') : '';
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
    return !!this.value && this.isSameDate(date, this.value);
  }

  isSunday(date: Date): boolean {
    return date.getDay() === 0;
  }

  get isTodayDisabled(): boolean {
    return this.disabled || this.loading || this.isSunday(new Date());
  }

  disablePastDates(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    return compareDate < today;
  }

  selectCalendarDate(date: Date): void {
    if (this.disablePastDates(date)) return;

    if (date.getDay() === 0) {
      this.notifiCation.warning(
        'Không thể đặt lịch khám',
        'Bệnh viện không hỗ trợ đặt lịch khám vào Chủ nhật. Vui lòng chọn ngày khác.',
      );
      return;
    }
    const selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    this.value = selectedDate;

    this.valueChange.emit(selectedDate);
    this.calendarMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    this.calendarOpen = false;
  }

  selectToday(): void {
    this.selectCalendarDate(new Date());
  }
  removeToday(): void {
    this.value = null;
    this.valueChange.emit(null);
    this.calendarOpen = true;
    this.calendarMonth = new Date();
  }
  private isSameDate(date1: Date, date2: Date): boolean {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  }
}

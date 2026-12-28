import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';

export interface PatientInformationData {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  reason: string;
}
@Component({
  selector: 'app-patient-intformation',
  styleUrl: './patient-intformation.css',
  templateUrl: './patient-intformation.html',
  standalone: false,
})
export class PatientIntformation implements OnInit, OnChanges {
  private destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  @Input() initialData: Partial<PatientInformationData> | null = null;

  @Output() valueChange = new EventEmitter<PatientInformationData>();
  @Output() validityChange = new EventEmitter<boolean>();

  maxDate = new Date().toISOString().split('T')[0];

  form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    }),

    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),

    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^(0|\+84)(3|5|7|8|9)[0-9]{8}$/)],
    }),

    dateOfBirth: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    gender: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),

    reason: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      this.form.patchValue(
        {
          name: this.initialData.name ?? '',
          email: this.initialData.email ?? '',
          phone: this.initialData.phone ?? '',
          dateOfBirth: this.initialData.dateOfBirth ?? '',
          gender: this.initialData.gender ?? '',
          reason: this.initialData.reason ?? '',
        },
        { emitEvent: false },
      );

      this.validityChange.emit(this.form.valid);
    }
  }

  ngOnInit(): void {
    this.validityChange.emit(this.form.valid);

    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.valueChange.emit(this.form.getRawValue());
      this.validityChange.emit(this.form.valid);
    });
  }

  getError(field: keyof PatientInformationData): string {
    const control = this.form.get(field);

    if (!control || !control.touched || control.valid) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Vui lòng nhập thông tin này.';
    }

    if (control.hasError('email')) {
      return 'Email không đúng định dạng.';
    }

    if (control.hasError('pattern')) {
      return 'Số điện thoại không hợp lệ.';
    }

    if (control.hasError('minlength')) {
      return 'Họ tên phải có ít nhất 2 ký tự.';
    }

    if (control.hasError('maxlength')) {
      return field === 'reason'
        ? 'Lý do khám tối đa 1000 ký tự.'
        : 'Thông tin vượt quá độ dài cho phép.';
    }

    return 'Thông tin không hợp lệ.';
  }

  markAllAsTouched(): void {
    this.form.markAllAsTouched();
  }
  resetForm(): void {
    this.form.reset({
      name: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      reason: '',
    });

    // Reset trạng thái validate
    this.form.markAsPristine();
    this.form.markAsUntouched();

    // Reset lịch ngày sinh
    this.value = null;
    this.calendarOpen = false;
    this.calendarMonth = new Date();

    // Cập nhật trạng thái cho component cha
    this.valueChange.emit(this.form.getRawValue());
    this.validityChange.emit(this.form.valid);
  }

  @Input() value: Date | null = null;
  @Input() disabled = false;
  @Input() loading = false;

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

  disablePastDates(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    return compareDate < today;
  }

  selectCalendarDate(date: Date): void {
    if (this.disablePastDates(date)) return;

    const selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    this.value = selectedDate;

    const fortmattedDate = [
      selectedDate.getFullYear(),
      String(selectedDate.getMonth() + 1).padStart(2, '0'),
      String(selectedDate.getDate()).padStart(2, '0'),
    ].join('-');
    this.form.controls.dateOfBirth.setValue(fortmattedDate);
    this.form.controls.dateOfBirth.markAsTouched();
    this.calendarMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    this.calendarOpen = false;
  }

  selectToday(): void {
    this.selectCalendarDate(new Date());
  }

  private isSameDate(date1: Date, date2: Date): boolean {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  }
}

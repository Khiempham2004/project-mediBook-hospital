import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { AppointmentItem, AppointmentService } from '../../cors/services/appointment.service';
import {
  BankTransferInfo,
  BankTransferPayment,
  Payment,
  PaymentStatus,
  PaymentsService,
} from '../../cors/services/payments.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css',
})
export class PaymentsComponent implements OnInit, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private api = inject(PaymentsService);
  private appointmentsApi = inject(AppointmentService);
  role =
    JSON.parse(localStorage.getItem('currentUser') || '{}').role ||
    localStorage.getItem('userRole') ||
    '';
  payments: Payment[] = [];
  appointments: AppointmentItem[] = [];
  consultationAmount: Record<string, number> = {};
  medicationAmount: Record<string, number> = {};
  loading = true;
  error = '';
  message = '';
  busy = '';
  activePayment: Payment | null = null;
  private paymentPoll: ReturnType<typeof setInterval> | null = null;
  private staffPaymentPoll: ReturnType<typeof setInterval> | null = null;
  private paymentsLoaded = false;
  private paymentsRequestInFlight = false;
  momoReady = false;
  momoSetupMessage = '';
  bankInfo: BankTransferInfo | null = null;
  activeBankTransfer: BankTransferPayment | null = null;

  get isAdmin() {
    return this.role === 'admin';
  }
  get isPatient() {
    return this.role === 'patient';
  }
  get isBillingStaff() {
    return this.role === 'doctor' || this.role === 'nurse';
  }
  get awaitingApproval() {
    return this.payments.filter(
      (p) => p.approvalStatus === 'awaiting_approval' && p.status === 'pending',
    );
  }
  get payableAppointments() {
    const existing = new Set(this.payments.map((p) => p.appointment?._id).filter(Boolean));
    return this.appointments.filter(
      (a) => !existing.has(a._id) && ['confirmed', 'checked_in', 'completed'].includes(a.status),
    );
  }
  ngOnInit() {
    const cachedPayments = this.api.getCachedPayments();
    if (cachedPayments) {
      this.payments = cachedPayments;
      this.loading = false;
      this.paymentsLoaded = true;
    }
    this.load();
    this.api.momoStatus().subscribe({
      next: (r) => {
        this.momoReady = r.ready;
        this.momoSetupMessage = r.ready
          ? ''
          : `Chưa cấu hình MoMo. Backend còn thiếu: ${r.missing.join(', ')}.`;
          this.cdr.detectChanges();
      },
      error: () => (this.momoSetupMessage = 'Không kết nối được API kiểm tra cấu hình MoMo.'),
    });
    this.api
      .bankTransferInfo()
      .subscribe({ next: (r) => (this.bankInfo = r.ready ? r.data : null) });
    if (this.isBillingStaff) this.loadAppointments();
    if (this.isAdmin || this.isPatient || this.role === 'doctor')
      this.staffPaymentPoll = setInterval(() => this.load(false), 5000);
  }
  ngOnDestroy() {
    if (this.paymentPoll) clearInterval(this.paymentPoll);
    if (this.staffPaymentPoll) clearInterval(this.staffPaymentPoll);
  }

  payByBank(payment: Payment) {
    this.busy = payment._id;
    this.error = '';

    this.api.startBankTransfer(payment._id).subscribe({
      next: (res) => {
        this.activeBankTransfer = res.data;
        this.busy = '';
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tạo QR ngân hàng.';
        this.busy = '';
      },
    });
  }

  closeBankModal() {
    this.activeBankTransfer = null;
    this.load();
  }
  loadAppointments() {
    this.appointmentsApi.getAppointments(1, 100).subscribe({
      next: (r) => {
        this.appointments = r.data || [];
        for (const a of this.appointments) {
          if (this.consultationAmount[a._id] === undefined)
            this.consultationAmount[a._id] = Number(a.doctor.consultationFee) || 0;
          if (this.medicationAmount[a._id] === undefined) this.medicationAmount[a._id] = 0;
        }
      },
      error: (e) => (this.error = e?.error?.message || 'Không thể tải lịch hẹn.'),
    });
  }
  load(showLoading = true) {
    if (this.paymentsRequestInFlight) return;
    this.paymentsRequestInFlight = true;
    if (showLoading) this.loading = true;
    this.cdr.detectChanges();
    this.api
      .list()
      .pipe(
        finalize(() => {
          this.paymentsRequestInFlight = false;
          this.loading = false;
        }),
      )
      .subscribe({
        next: (r) => {
          const previous = new Map(this.payments.map((p) => [p._id, p.status]));
          const pendingEdits = new Map(
            this.payments
              .filter((p) => p.approvalStatus === 'awaiting_approval')
              .map((p) => [
                p._id,
                { consultationAmount: p.consultationAmount, medicationAmount: p.medicationAmount },
              ]),
          );
          this.payments = (r.data || []).map((p) => {
            const edit = pendingEdits.get(p._id);
            return edit && p.approvalStatus === 'awaiting_approval' ? { ...p, ...edit } : p;
          });
          const newlyPaid = this.payments.find(
            (p) => previous.get(p._id) !== 'paid' && p.status === 'paid',
          );
          if (this.paymentsLoaded && newlyPaid && (this.isAdmin || this.role === 'doctor'))
            this.message = `MoMo đã xác nhận thanh toán ${this.money(newlyPaid.amount)} · ${newlyPaid.transactionCode}.`;
          this.paymentsLoaded = true;
          this.cdr.detectChanges();
        },
        error: (e) => {
          this.error = e?.error?.message || 'Không thể tải thanh toán.';
        },
      });
  }
  refresh() {
    this.load();
    if (this.isBillingStaff) this.loadAppointments();
  }
  create(appointment: AppointmentItem) {
    this.busy = appointment._id;
    this.error = '';
    this.api
      .createForAppointment(
        appointment._id,
        this.consultationAmount[appointment._id],
        this.medicationAmount[appointment._id],
      )
      .subscribe({
        next: (r) => {
          this.busy = '';
          this.message = r.message || 'Đã gửi hóa đơn đề xuất cho admin duyệt.';
          this.load();
          this.loadAppointments();
        },
        error: (e) => {
          this.error = e?.error?.message || 'Không thể tạo hóa đơn.';
          this.busy = '';
        },
      });
  }
  approve(payment: Payment) {
    this.busy = payment._id;
    this.api.approve(payment._id, payment.consultationAmount, payment.medicationAmount).subscribe({
      next: () => {
        this.busy = '';
        this.message = `Đã duyệt hóa đơn ${payment.transactionCode}. Bệnh nhân có thể thanh toán.`;
        this.load();
      },
      error: (e) => {
        this.busy = '';
        this.error = e?.error?.message || 'Không thể duyệt hóa đơn.';
      },
    });
  }
  pay(payment: Payment) {
    this.busy = payment._id;
    this.error = '';
    this.api.startMomo(payment._id).subscribe({
      next: (r) => {
        this.busy = '';
        this.activePayment = { ...r.data, checkoutUrl: r.checkoutUrl, qrCodeUrl: r.qrCodeUrl };
        this.startPaymentPolling(r.data._id);
      },
      error: (e) => {
        this.busy = '';
        this.error = e?.error?.message || 'Không thể tạo giao dịch MoMo.';
      },
    });
  }
  get paymentQrUrl() {
    const value = this.activePayment?.qrCodeUrl || this.activePayment?.checkoutUrl;
    return value
      ? `https://api.qrserver.com/v1/create-qr-code/?size=280x280&margin=12&data=${encodeURIComponent(value)}`
      : '';
  }
  closePaymentModal() {
    this.activePayment = null;
    if (this.paymentPoll) clearInterval(this.paymentPoll);
    this.paymentPoll = null;
    this.load();
  }
  private startPaymentPolling(id: string) {
    if (this.paymentPoll) clearInterval(this.paymentPoll);
    this.paymentPoll = setInterval(() => {
      this.api.get(id).subscribe({
        next: (r) => {
          this.activePayment = { ...this.activePayment!, ...r.data };
          if (r.data.status !== 'pending') {
            if (this.paymentPoll) clearInterval(this.paymentPoll);
            this.paymentPoll = null;
            this.load();
          }
        },
      });
    }, 3000);
  }
  setStatus(payment: Payment, status: PaymentStatus) {
    if (status === 'pending') return;
    this.busy = payment._id;
    this.api.updateStatus(payment._id, status).subscribe({
      next: () => {
        this.message = 'Đã cập nhật trạng thái giao dịch.';
        this.busy = '';
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể cập nhật giao dịch.';
        this.busy = '';
      },
    });
  }
  label(status: PaymentStatus) {
    return {
      pending: 'Đang chờ',
      paid: 'Đã thanh toán',
      failed: 'Thất bại',
      refunded: 'Đã hoàn tiền',
    }[status];
  }
  money(value: number) {
    return new Intl.NumberFormat('vi-VN').format(value) + ' ₫';
  }
}

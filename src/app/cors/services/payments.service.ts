import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap, timeout } from 'rxjs';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export interface Payment {
  _id: string;
  transactionCode: string;
  amount: number;
  consultationAmount: number;
  medicationAmount: number;
  approvalStatus: 'awaiting_approval' | 'approved';
  currency: string;
  method: 'cash' | 'bank_transfer' | 'card' | 'momo';
  provider: 'manual' | 'momo';
  status: PaymentStatus;
  appointment: { _id: string; date: string; time: string; status: string };
  patient: { _id: string; name: string; email: string };
  doctor: { _id: string; name: string };
  paidAt?: string | null;
  notes?: string;
  checkoutUrl?: string | null;
  qrCodeUrl?: string | null;
}
export interface BankTransferInfo {
  bankName: string;
  accountNumber: string;
  accountName: string;
  branch?: string;
}

export interface BankTransferPayment {
  paymentId: string;
  amount: number;
  transactionCode: string;
  qrDataURL: string;
  transferContent: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
}
@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:3001/api/payments';
  private cachedPayments: Payment[] | null = null;

  getCachedPayments(): Payment[] | null {
    return this.cachedPayments;
  }
  momoStatus() {
    return this.http.get<{ success: boolean; ready: boolean; missing: string[] }>(
      `${this.url}/momo/status`,
    );
  }
  bankTransferInfo() {
    return this.http.get<{ success: boolean; ready: boolean; data: BankTransferInfo }>(
      `${this.url}/bank-transfer/info`,
      this.options(),
    );
  }
  private options() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }
  list() {
    return this.http.get<{ success: boolean; data: Payment[] }>(this.url, this.options()).pipe(
      timeout({ first: 15000 }),
      tap((response) => {
        this.cachedPayments = response.data || [];
      }),
    );
  }
  get(id: string) {
    return this.http
      .get<{ success: boolean; data: Payment }>(`${this.url}/${id}`, this.options())
      .pipe(timeout({ first: 15000 }));
  }
  createForAppointment(
    appointmentId: string,
    consultationAmount: number,
    medicationAmount: number,
  ) {
    return this.http
      .post<{ success: boolean; data: Payment; message?: string }>(
        `${this.url}/appointments`,
        { appointmentId, consultationAmount, medicationAmount },
        this.options(),
      )
      .pipe(timeout({ first: 45000 }));
  }
  approve(id: string, consultationAmount: number, medicationAmount: number) {
    return this.http
      .patch<{ success: boolean; data: Payment }>(
        `${this.url}/${id}/approve`,
        { consultationAmount, medicationAmount },
        this.options(),
      )
      .pipe(timeout({ first: 15000 }));
  }
  startMomo(id: string) {
    return this.http
      .post<{ success: boolean; data: Payment; checkoutUrl: string; qrCodeUrl?: string }>(
        `${this.url}/${id}/momo`,
        {},
        this.options(),
      )
      .pipe(timeout({ first: 45000 }));
  }
  updateStatus(id: string, status: Exclude<PaymentStatus, 'pending'>, notes = '') {
    return this.http
      .patch<{ success: boolean; data: Payment }>(
        `${this.url}/${id}/status`,
        { status, notes },
        this.options(),
      )
      .pipe(timeout({ first: 15000 }));
  }

  startBankTransfer(id: string) {
    return this.http.post<{
      success: boolean;
      data: BankTransferPayment;
    }>(`${this.url}/${id}/bank-transfer`, {});
  }
}

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { LabOrder, LabOrderStatus } from '../../models/lab-order.model';

@Injectable({ providedIn: 'root' })
export class LabOrderService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:3001/api/lab-orders';
  private options() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }
  list() {
    return this.http.get<{ success: boolean; data: LabOrder[] }>(this.url, this.options());
  }
  create(data: {
    appointmentId: string;
    medicalRecordId?: string;
    testType: string;
    requestNotes: string;
  }) {
    return this.http.post<{ success: boolean; data: LabOrder }>(this.url, data, this.options());
  }
  updateResult(
    id: string,
    data: { result: string; attachmentUrl: string; performedAt: string; status: LabOrderStatus },
  ) {
    return this.http.patch<{ success: boolean; data: LabOrder }>(
      `${this.url}/${id}/result`,
      data,
      this.options(),
    );
  }
  updateStatus(id: string, status: LabOrderStatus) {
    return this.http.patch<{ success: boolean; data: LabOrder }>(
      `${this.url}/${id}/status`,
      { status },
      this.options(),
    );
  }
}

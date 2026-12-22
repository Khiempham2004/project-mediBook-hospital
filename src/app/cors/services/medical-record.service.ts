import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import {
  MedicalRecordDetail,
  MedicalRecordListItem,
  MedicalRecordQuery,
  MedicalRecordSummary,
} from '../../models/medical-records.model';

export interface MedicalRecordApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  summary?: MedicalRecordSummary;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

@Injectable({ providedIn: 'root' })
export class MedicalRecordService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001/api/medical-records';
  private readonly requestTimeoutMs = 15000;

  getPatientProfile() {
    return this.http.get<any>(`${this.apiUrl}/patient/me`, this.authOptions());
  }
  updatePatientProfile(data: {
    name: string;
    phone: string;
    dateOfBirth: string;
    gender: string;
    address: string;
  }) {
    return this.http.patch<any>(`${this.apiUrl}/patient/me`, data, this.authOptions());
  }
  getPatientVisits() {
    return this.http.get<any>(`${this.apiUrl}/patient/me/visits`, this.authOptions());
  }
  getPatientRecord(id: string) {
    return this.http.get<any>(
      `${this.apiUrl}/patient/me/records/${encodeURIComponent(id)}`,
      this.authOptions(),
    );
  }
  getPatientPrescriptions() {
    return this.http.get<any>(`${this.apiUrl}/patient/me/prescriptions`, this.authOptions());
  }
  getPatientLabResults() {
    return this.http.get<any>(`${this.apiUrl}/patient/me/lab-results`, this.authOptions());
  }

  private authOptions() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }

  getRecords(
    query: MedicalRecordQuery,
  ): Observable<MedicalRecordApiResponse<MedicalRecordListItem[]>> {
    let params = new HttpParams().set('page', query.page).set('limit', query.limit);
    if (query.search.trim()) params = params.set('search', query.search.trim());
    if (query.doctorId) params = params.set('doctorId', query.doctorId);
    if (query.date) params = params.set('date', query.date);
    if (query.status) params = params.set('status', query.status);
    return this.http
      .get<MedicalRecordApiResponse<MedicalRecordListItem[]>>(this.apiUrl, {
        ...this.authOptions(),
        params,
      })
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  getRecord(id: string): Observable<MedicalRecordApiResponse<MedicalRecordDetail>> {
    return this.http
      .get<MedicalRecordApiResponse<MedicalRecordDetail>>(
        `${this.apiUrl}/${id}`,
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  updateAdminStatus(
    id: string,
    status: 'active' | 'archived',
    reason: string,
  ): Observable<MedicalRecordApiResponse<MedicalRecordDetail>> {
    return this.http
      .patch<MedicalRecordApiResponse<MedicalRecordDetail>>(
        `${this.apiUrl}/${id}/admin-status`,
        { status, reason },
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }
}

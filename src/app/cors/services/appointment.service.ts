import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, timeout } from 'rxjs';

export interface TimeSlot {
  time : string,
  available : boolean,
}
export type AppointmentStatus =
  'pending' | 'confirmed' | 'checked_in' | 'cancelled' | 'completed' | 'no_show';

export interface DoctorOption {
  id: string;
  name: string;
  specialty: string;
  avatarUrl: string;
  consultationFee: number;
}

export interface AppointmentItem {
  _id: string;
  patient: { _id: string; name: string; email: string; phone?: string };
  doctor: { _id: string; name: string; specialty?: string; consultationFee?: number };
  date: string;
  time: string;
  specialty: string;
  reason: string;
  status: AppointmentStatus;
  createdAt: string;
  assignedNurses?: Array<{ _id: string; name: string }>;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3001/api';
  private readonly requestTimeoutMs = 15000;

  private authOptions() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }

  getDoctors(): Observable<ApiResponse<DoctorOption[]>> {
    return this.http
      .get<ApiResponse<DoctorOption[]>>(`${this.apiUrl}/doctors`)
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  getAvailability(
    doctorId: string,
    date: string,
  ): Observable<ApiResponse<TimeSlot[]>> {
    return this.http
      .get<ApiResponse<TimeSlot[]>>(
        `${this.apiUrl}/appointments/availability`,
        { 
          params: { doctorId, date },
          ...this.authOptions(), 
        },
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  getAppointments(
    page = 1,
    limit = 10,
    search = '',
    status = '',
    date = '',
  ): Observable<ApiResponse<AppointmentItem[]>> {
    return this.http
      .get<ApiResponse<AppointmentItem[]>>(`${this.apiUrl}/appointments`, {
        ...this.authOptions(),
        params: {
          page,
          limit,
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(status ? { status } : {}),
          ...(date ? { date } : {}),
        },
      })
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  createAppointment(data: {
    doctorId: string;
    date: string;
    time: string;
    reason: string;
  }): Observable<ApiResponse<AppointmentItem>> {
    return this.http
      .post<ApiResponse<AppointmentItem>>(`${this.apiUrl}/appointments`, data, this.authOptions())
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  createFrontDeskAppointment(data: {
    patientId: string;
    doctorId: string;
    date: string;
    time: string;
    reason: string;
  }) {
    return this.http
      .post<ApiResponse<AppointmentItem>>(
        `${this.apiUrl}/appointments/front-desk`,
        data,
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  cancelAppointment(id: string): Observable<ApiResponse<AppointmentItem>> {
    return this.http
      .patch<ApiResponse<AppointmentItem>>(
        `${this.apiUrl}/appointments/${id}/cancel`,
        {},
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  updateStatus(id: string, status: AppointmentStatus): Observable<ApiResponse<AppointmentItem>> {
    return this.http
      .patch<ApiResponse<AppointmentItem>>(
        `${this.apiUrl}/appointments/${id}/status`,
        { status },
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  assignNurses(id: string, nurseIds: string[]) {
    return this.http
      .patch<ApiResponse<AppointmentItem>>(
        `${this.apiUrl}/appointments/${id}/nurses`,
        { nurseIds },
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  completeVisit(id: string, data: Record<string, unknown>) {
    return this.http
      .post<ApiResponse<any>>(
        `${this.apiUrl}/medical-records/doctor/appointments/${id}/complete`,
        data,
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  getPatientHistory(patientId: string) {
    return this.http
      .get<ApiResponse<any[]>>(
        `${this.apiUrl}/medical-records/doctor/patients/${encodeURIComponent(patientId)}/history`,
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }
}

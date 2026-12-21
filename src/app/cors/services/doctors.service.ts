import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { CreateDoctorPayload, Doctor } from '../../models/doctor.model';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

@Injectable({ providedIn: 'root' })
export class DoctorsService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001/api/doctors';
  private readonly requestTimeoutMs = 15000;

  private authOptions() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }

  getManagedDoctors(page = 1, limit = 10): Observable<ApiResponse<Doctor[]>> {
    return this.http
      .get<ApiResponse<Doctor[]>>(`${this.apiUrl}/manage`, {
        ...this.authOptions(),
        params: { page, limit },
      })
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  createDoctor(payload: CreateDoctorPayload): Observable<ApiResponse<Doctor>> {
    return this.http
      .post<ApiResponse<Doctor>>(`${this.apiUrl}/manage`, payload, this.authOptions())
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }

  setDoctorStatus(id: string, isActive: boolean): Observable<ApiResponse<Doctor>> {
    return this.http
      .patch<ApiResponse<Doctor>>(
        `${this.apiUrl}/manage/${id}/status`,
        { isActive },
        this.authOptions(),
      )
      .pipe(timeout({ first: this.requestTimeoutMs }));
  }
}

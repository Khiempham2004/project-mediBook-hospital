import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { timeout } from 'rxjs';
export interface PatientOption {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}
@Injectable({ providedIn: 'root' })
export class PatientsService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:3001/api/patients';
  private options() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }
  list(search = '') {
    return this.http
      .get<{ success: boolean; data: PatientOption[] }>(this.url, {
        ...this.options(),
        params: search ? { search } : {},
      })
      .pipe(timeout({ first: 15000 }));
  }
}

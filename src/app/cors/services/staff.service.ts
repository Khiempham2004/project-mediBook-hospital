import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { timeout } from 'rxjs';
import { StaffUser } from '../../models/staff.model';

@Injectable({
  providedIn: 'root',
})
export class StaffService {
  constructor() {}
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:3001/api/staff';

  private options() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }

  list() {
    return this.http
      .get<{ success: boolean; data: StaffUser[] }>(this.url, this.options())
      .pipe(timeout({ first: 15000 }));
  }

  create(data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'nurse' | 'receptionist';
  }) {
    return this.http.post(this.url, data, this.options()).pipe(timeout({ first: 15000 }));
  }
}

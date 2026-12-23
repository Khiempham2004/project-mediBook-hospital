import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { timeout } from 'rxjs';

export interface NurseTask {
  _id: string;
  date: string;
  time: string;
  status: string;
  reason: string;
  patient: { 
    _id: string; 
    name: string; 
    email: string; 
    phone?: string 
  };
  medicalRecord?: {
    _id: string;
    recordCode: string;
    diagnosis?: string;
    clinicalStatus: string;
    adminStatus: string;
  } | null;
  doctor: { 
    _id: string; 
    name: string; 
    specialty?: string 
  };
  careNotes: Array<{
    nurse: { 
      name: string 
    };
    vitalSigns: Record<string, string | number>;
    careNotes: string;
    createdAt: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class NursingService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:3001/api/nurse';
  private options() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }
  getTasks() {
    return this.http
      .get<{ success: boolean; data: NurseTask[] }>(`${this.url}/tasks`, this.options())
      .pipe(timeout({ first: 15000 }));
  }
  addCare(
    appointmentId: string,
    data: { vitalSigns: Record<string, string | number>; careNotes: string },
  ) {
    return this.http
      .post(`${this.url}/appointments/${appointmentId}/care`, data, this.options())
      .pipe(timeout({ first: 15000 }));
  }
}

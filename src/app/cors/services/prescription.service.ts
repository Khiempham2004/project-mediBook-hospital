import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Prescription, PrescriptionItem } from '../../models/prescription.model';

@Injectable({ providedIn: 'root' })
export class PrescriptionService {
  private http = inject(HttpClient);
  private readonly url = 'http://localhost:3001/api/prescriptions';
  private options() {
    const token = localStorage.getItem('accessToken');
    return {
      headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders(),
    };
  }
  list(medicalRecordId?: string) {
    let params = new HttpParams();
    if (medicalRecordId) params = params.set('medicalRecordId', medicalRecordId);
    return this.http.get<{ success: boolean; data: Prescription[] }>(this.url, {
      ...this.options(),
      params,
    });
  }
  get(id: string) {
    return this.http.get<{ success: boolean; data: Prescription }>(
      `${this.url}/${id}`,
      this.options(),
    );
  }
  create(medicalRecordId: string, items: PrescriptionItem[], patientNotes: string) {
    return this.http.post<{ success: boolean; data: Prescription }>(
      this.url,
      { medicalRecordId, items, patientNotes },
      this.options(),
    );
  }
  createForNurse(medicalRecordId: string, items: PrescriptionItem[], patientNotes: string) {
    return this.http.post<{ success: boolean; data: Prescription }>(
      `${this.url}/nurse`,
      { medicalRecordId, items, patientNotes },
      this.options(),
    );
  }
  update(id: string, items: PrescriptionItem[], patientNotes: string) {
    return this.http.patch<{ success: boolean; data: Prescription }>(
      `${this.url}/${id}`,
      { items, patientNotes },
      this.options(),
    );
  }
  delete(id: string) {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.url}/${id}`,
      this.options(),
    );
  }
}

export type MedicalRecordClinicalStatus = 'draft' | 'signed';
export type MedicalRecordAdminStatus = 'active' | 'archived';
export type MedicalRecordStatus = MedicalRecordClinicalStatus | 'archived';

export interface MedicalRecordPerson {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  specialty?: string;
}

export interface MedicalRecordPrescription {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface MedicalRecordAdminHistoryItem {
  _id: string;
  actor: Pick<MedicalRecordPerson, '_id' | 'name' | 'email'>;
  from: MedicalRecordAdminStatus;
  to: MedicalRecordAdminStatus;
  reason: string;
  changedAt: string;
}

export interface MedicalRecordListItem {
  _id: string;
  recordCode: string;
  patient: MedicalRecordPerson;
  doctor: MedicalRecordPerson;
  visitDate: string;
  diagnosis: string;
  clinicalStatus: MedicalRecordClinicalStatus;
  adminStatus: MedicalRecordAdminStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MedicalRecordDetail extends MedicalRecordListItem {
  appointment: { _id: string; date: string; time: string; status: string; specialty: string };
  conclusion: string;
  treatmentPlan: string;
  prescriptions: MedicalRecordPrescription[];
  adminStatusHistory: MedicalRecordAdminHistoryItem[];
}

export interface MedicalRecordSummary {
  total: number;
  draft: number;
  signed: number;
  archived: number;
}

export interface MedicalRecordQuery {
  page: number;
  limit: number;
  search: string;
  doctorId: string;
  date: string;
  status: string;
}

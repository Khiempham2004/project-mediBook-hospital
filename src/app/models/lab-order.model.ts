export type LabOrderStatus = 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';

export interface LabOrder {
  _id: string;
  patient: { _id: string; name: string; email?: string; phone?: string };
  doctor: { _id: string; name: string; specialty?: string };
  appointment: { _id: string; date: string; time: string; status: string; specialty?: string };
  medicalRecord?: { _id: string; recordCode: string; visitDate: string; diagnosis?: string } | null;
  testType: string;
  requestNotes: string;
  status: LabOrderStatus;
  result: string;
  performedAt?: string | null;
  attachmentUrl: string;
  orderedBy: { _id: string; name: string; role: string };
  resultEnteredBy?: { _id: string; name: string; role: string } | null;
  createdAt: string;
}

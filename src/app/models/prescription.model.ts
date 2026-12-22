export interface PrescriptionItem {
  _id?: string;
  name: string;
  strength: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  _id: string;
  medicalRecord: { _id: string; recordCode: string; visitDate: string; diagnosis: string };
  patient: { _id: string; name: string; email?: string; phone?: string };
  doctor: { _id: string; name: string; specialty?: string };
  items: PrescriptionItem[];
  patientNotes: string;
  createdAt: string;
}

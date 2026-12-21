export interface Doctor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialty: string;
  avatarUrl: string;
  consultationFee: number;
  bio: string;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateDoctorPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  specialty: string;
  consultationFee: number;
  bio: string;
}

export interface StaffUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'nurse' | 'receptionist';
  isActive: boolean;
}
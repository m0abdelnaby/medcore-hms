export type DoctorDepartment =
  | 'Cardiology'
  | 'Pediatrics'
  | 'Dermatology'
  | 'Orthopedics'
  | 'Ophthalmology';

export const DOCTOR_DEPARTMENTS: DoctorDepartment[] = [
  'Cardiology',
  'Pediatrics',
  'Dermatology',
  'Orthopedics',
  'Ophthalmology',
];

export interface Doctor {
  id: number;
  name: string;
  phone: string;
  department: DoctorDepartment;
  joined_at: string;
}

export interface DoctorPayload {
  name: string;
  phone: string;
  department: DoctorDepartment;
}

export type PatientSex = 'male' | 'female';

export interface Patient {
  id: number;
  name: string;
  age: number | null;
  sex: PatientSex | null;
  phone: string;
  joined_at: string;
}

export interface PatientPayload {
  name: string;
  age: number;
  sex: PatientSex;
  phone: string;
}

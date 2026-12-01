export interface Appointment {
  id?: number;
  doctor: number;
  patient: number;
  appointment_date: string;
  appointment_time: string;
}

export interface AppointmentPayload {
  doctor: number;
  patient: number;
  appointment_date: string;
  appointment_time: string;
}

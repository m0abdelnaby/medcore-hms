import { axiosClient } from './axiosClient';
import { PaginatedResponse } from '../types/pagination.types';
import { Appointment, AppointmentPayload } from '../types/appointment.types';
import { normalizeDrfUrl } from '../utils/urlNormalizer';

export const appointmentService = {
  async list(pageUrl?: string | null): Promise<PaginatedResponse<Appointment>> {
    const endpoint = normalizeDrfUrl(pageUrl ?? null, '/appointments/');
    const response = await axiosClient.get<PaginatedResponse<Appointment>>(endpoint);
    return response.data;
  },

  async getById(id: number): Promise<Appointment> {
    const response = await axiosClient.get<Appointment>(`/appointments/${id}/`);
    return response.data;
  },

  async create(payload: AppointmentPayload): Promise<Appointment> {
    const response = await axiosClient.post<Appointment>('/appointments/add/', payload);
    return response.data;
  },

  async update(id: number, payload: Partial<AppointmentPayload>): Promise<Appointment> {
    const response = await axiosClient.patch<Appointment>(`/appointments/${id}/`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`/appointments/${id}/`);
  },
};

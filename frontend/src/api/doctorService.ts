import { axiosClient } from './axiosClient';
import { PaginatedResponse } from '../types/pagination.types';
import { Doctor, DoctorPayload } from '../types/doctor.types';
import { normalizeDrfUrl } from '../utils/urlNormalizer';

export const doctorService = {
  async list(pageUrl?: string | null): Promise<PaginatedResponse<Doctor>> {
    const endpoint = normalizeDrfUrl(pageUrl ?? null, '/doctors/');
    const response = await axiosClient.get<PaginatedResponse<Doctor>>(endpoint);
    return response.data;
  },

  async listAll(): Promise<Doctor[]> {
    const items: Doctor[] = [];
    let nextUrl: string | null = '/doctors/';
    let guard = 0;

    while (nextUrl && guard < 100) {
      const page = await this.list(nextUrl);
      items.push(...page.results);
      nextUrl = page.next;
      guard += 1;
    }

    return items;
  },

  async getById(id: number): Promise<Doctor> {
    const response = await axiosClient.get<Doctor>(`/doctors/${id}/`);
    return response.data;
  },

  async create(payload: DoctorPayload): Promise<Doctor> {
    const response = await axiosClient.post<Doctor>('/doctors/add/', payload);
    return response.data;
  },

  async update(id: number, payload: Partial<DoctorPayload>): Promise<Doctor> {
    const response = await axiosClient.patch<Doctor>(`/doctors/${id}/`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`/doctors/${id}/`);
  },
};

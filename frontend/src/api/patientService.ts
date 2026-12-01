import { axiosClient } from './axiosClient';
import { PaginatedResponse } from '../types/pagination.types';
import { Patient, PatientPayload } from '../types/patient.types';
import { normalizeDrfUrl } from '../utils/urlNormalizer';

export const patientService = {
  async list(pageUrl?: string | null): Promise<PaginatedResponse<Patient>> {
    const endpoint = normalizeDrfUrl(pageUrl ?? null, '/patients/');
    const response = await axiosClient.get<PaginatedResponse<Patient>>(endpoint);
    return response.data;
  },

  async listAll(): Promise<Patient[]> {
    const items: Patient[] = [];
    let nextUrl: string | null = '/patients/';
    let guard = 0;

    while (nextUrl && guard < 100) {
      const page = await this.list(nextUrl);
      items.push(...page.results);
      nextUrl = page.next;
      guard += 1;
    }

    return items;
  },

  async getById(id: number): Promise<Patient> {
    const response = await axiosClient.get<Patient>(`/patients/${id}/`);
    return response.data;
  },

  async create(payload: PatientPayload): Promise<Patient> {
    const response = await axiosClient.post<Patient>('/patients/create/', payload);
    return response.data;
  },

  async update(id: number, payload: Partial<PatientPayload>): Promise<Patient> {
    const response = await axiosClient.patch<Patient>(`/patients/${id}/`, payload);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await axiosClient.delete(`/patients/${id}/`);
  },
};

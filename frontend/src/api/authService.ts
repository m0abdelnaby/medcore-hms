import { axiosClient } from './axiosClient';
import { LoginCredentials, LoginResponse } from '../types/auth.types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ token: string; username: string }> {
    const response = await axiosClient.post<LoginResponse>('/login/', credentials);
    const token = response.data?.token;

    if (!token) {
      throw new Error('Authentication token was not returned by the server.');
    }

    return {
      token,
      username: credentials.username,
    };
  },

  async logout(): Promise<void> {
    await axiosClient.post('/logout/');
  },
};

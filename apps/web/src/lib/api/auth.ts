import { apiRequest } from './client';

export const authApi = {
  login: (data: any) => apiRequest<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) => apiRequest<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  logout: (token: string) => apiRequest<any>('/auth/logout', { method: 'POST' }, token),
};

import { apiRequest } from './client';

export const usersApi = {
  getAll: (token: string) => apiRequest<any>('/users', {}, token),
  create: (data: any, token: string) => apiRequest<any>('/users', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (id: string, data: any, token: string) => apiRequest<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (id: string, token: string) => apiRequest<any>(`/users/${id}`, { method: 'DELETE' }, token),
};

import { apiRequest } from './client';

export const suppliersApi = {
  getAll: (token: string) => apiRequest<any>('/suppliers', {}, token),
  create: (data: any, token: string) => apiRequest<any>('/suppliers', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (id: string, data: any, token: string) => apiRequest<any>(`/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (id: string, token: string) => apiRequest<any>(`/suppliers/${id}`, { method: 'DELETE' }, token),
};

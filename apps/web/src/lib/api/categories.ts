import { apiRequest } from './client';

export const categoriesApi = {
  getAll: (token: string) => apiRequest<any>('/categories', {}, token),
  create: (data: any, token: string) => apiRequest<any>('/categories', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (id: string, data: any, token: string) => apiRequest<any>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  delete: (id: string, token: string) => apiRequest<any>(`/categories/${id}`, { method: 'DELETE' }, token),
};

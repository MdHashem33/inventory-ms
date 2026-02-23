import { apiRequest } from './client';

export const itemsApi = {
  getAll: (token: string, params?: Record<string, string>) => {
    const q = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiRequest<any>(`/items${q}`, {}, token);
  },
  getOne: (id: string, token: string) => apiRequest<any>(`/items/${id}`, {}, token),
  getLowStock: (token: string) => apiRequest<any>('/items/low-stock', {}, token),
  create: (data: any, token: string) => apiRequest<any>('/items', { method: 'POST', body: JSON.stringify(data) }, token),
  update: (id: string, data: any, token: string) => apiRequest<any>(`/items/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),
  updateQuantity: (id: string, data: any, token: string) => apiRequest<any>(`/items/${id}/quantity`, { method: 'PATCH', body: JSON.stringify(data) }, token),
  bulkStatus: (data: any, token: string) => apiRequest<any>('/items/bulk/status', { method: 'PATCH', body: JSON.stringify(data) }, token),
  delete: (id: string, token: string) => apiRequest<any>(`/items/${id}`, { method: 'DELETE' }, token),
};

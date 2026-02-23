import { apiRequest } from './client';

export const aiApi = {
  getInsights: (token: string) => apiRequest<any>('/ai/insights', {}, token),
  getRestock: (token: string) => apiRequest<any>('/ai/restock', {}, token),
  categorize: (data: { name: string; description?: string }, token: string) =>
    apiRequest<any>('/ai/categorize', { method: 'POST', body: JSON.stringify(data) }, token),
};

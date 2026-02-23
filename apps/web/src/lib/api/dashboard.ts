import { apiRequest } from './client';
export const dashboardApi = { getStats: (token: string) => apiRequest<any>('/dashboard', {}, token) };

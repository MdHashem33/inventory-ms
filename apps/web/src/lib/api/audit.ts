import { apiRequest } from './client';
export const auditApi = { getAll: (token: string) => apiRequest<any>('/audit', {}, token) };

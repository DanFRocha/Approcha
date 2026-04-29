import { api } from './client';
import { Account } from '@approcha/shared';

export const accountsApi = {
  list: () => api.get<Account[]>('/accounts').then(r => r.data),
  get: (id: string) => api.get<Account>(`/accounts/${id}`).then(r => r.data),
  create: (name: string) => api.post<Account>('/accounts', { name }).then(r => r.data),
  update: (id: string, name: string) => api.put<Account>(`/accounts/${id}`, { name }).then(r => r.data),
  delete: (id: string) => api.delete(`/accounts/${id}`),
  connect: (id: string) => api.post(`/accounts/${id}/connect`),
  disconnect: (id: string) => api.post(`/accounts/${id}/disconnect`),
  logout: (id: string) => api.post(`/accounts/${id}/logout`),
};

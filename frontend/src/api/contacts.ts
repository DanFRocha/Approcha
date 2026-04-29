import { api } from './client';
import { Contact } from '@approcha/shared';

export const contactsApi = {
  list: (accountId: string) =>
    api.get<Contact[]>(`/accounts/${accountId}/contacts`).then(r => r.data),
  create: (accountId: string, data: Partial<Contact>) =>
    api.post<Contact>(`/accounts/${accountId}/contacts`, data).then(r => r.data),
  update: (accountId: string, id: string, data: Partial<Contact>) =>
    api.put<Contact>(`/accounts/${accountId}/contacts/${id}`, data).then(r => r.data),
  delete: (accountId: string, id: string) =>
    api.delete(`/accounts/${accountId}/contacts/${id}`),
};

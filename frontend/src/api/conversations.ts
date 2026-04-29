import { api } from './client';
import { Conversation } from '@approcha/shared';

export const conversationsApi = {
  list: (accountId: string) =>
    api.get<Conversation[]>(`/accounts/${accountId}/conversations`).then(r => r.data),
  get: (accountId: string, jid: string) =>
    api.get<Conversation>(`/accounts/${accountId}/conversations/${encodeURIComponent(jid)}`).then(r => r.data),
  markRead: (accountId: string, jid: string) =>
    api.post(`/accounts/${accountId}/conversations/${encodeURIComponent(jid)}/read`),
};

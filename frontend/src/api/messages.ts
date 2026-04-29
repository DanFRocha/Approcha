import { api } from './client';
import { Message } from '@approcha/shared';

export const messagesApi = {
  list: (accountId: string, jid: string, params?: { limit?: number; before?: number }) =>
    api.get<Message[]>(
      `/accounts/${accountId}/conversations/${encodeURIComponent(jid)}/messages`,
      { params }
    ).then(r => r.data),
  send: (accountId: string, jid: string, text: string) =>
    api.post<{ id: string }>(
      `/accounts/${accountId}/conversations/${encodeURIComponent(jid)}/messages`,
      { text }
    ).then(r => r.data),
};

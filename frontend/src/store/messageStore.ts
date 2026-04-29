import { create } from 'zustand';
import { Message } from '@approcha/shared';

type Key = string; // `${accountId}:${jid}`

interface MessageStore {
  messages: Record<Key, Message[]>;
  setMessages: (accountId: string, jid: string, msgs: Message[]) => void;
  appendMessage: (accountId: string, jid: string, msg: Message) => void;
  updateMessageStatus: (accountId: string, msgId: string, status: string) => void;
}

const key = (accountId: string, jid: string) => `${accountId}:${jid}`;

export const useMessageStore = create<MessageStore>((set) => ({
  messages: {},
  setMessages: (accountId, jid, msgs) =>
    set((s) => ({ messages: { ...s.messages, [key(accountId, jid)]: msgs } })),
  appendMessage: (accountId, jid, msg) =>
    set((s) => {
      const k = key(accountId, jid);
      const existing = s.messages[k] || [];
      if (existing.find((m) => m.id === msg.id)) return s;
      return { messages: { ...s.messages, [k]: [...existing, msg] } };
    }),
  updateMessageStatus: (accountId, msgId, status) =>
    set((s) => {
      const updated: Record<Key, Message[]> = {};
      for (const [k, msgs] of Object.entries(s.messages)) {
        if (k.startsWith(accountId)) {
          updated[k] = msgs.map((m) => (m.id === msgId ? { ...m, status: status as Message['status'] } : m));
        } else {
          updated[k] = msgs;
        }
      }
      return { messages: { ...s.messages, ...updated } };
    }),
}));

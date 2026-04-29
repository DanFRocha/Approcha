import { create } from 'zustand';
import { Conversation } from '@approcha/shared';

interface ConversationStore {
  conversations: Record<string, Conversation[]>; // accountId -> list
  activeJid: string | null;
  searchQuery: string;
  setConversations: (accountId: string, list: Conversation[]) => void;
  upsertConversation: (accountId: string, conv: Conversation) => void;
  setActiveJid: (jid: string | null) => void;
  setSearchQuery: (q: string) => void;
}

export const useConversationStore = create<ConversationStore>((set) => ({
  conversations: {},
  activeJid: null,
  searchQuery: '',
  setConversations: (accountId, list) =>
    set((s) => ({ conversations: { ...s.conversations, [accountId]: list } })),
  upsertConversation: (accountId, conv) =>
    set((s) => {
      const existing = s.conversations[accountId] || [];
      const idx = existing.findIndex((c) => c.id === conv.id);
      const updated =
        idx >= 0
          ? existing.map((c, i) => (i === idx ? conv : c))
          : [conv, ...existing];
      return {
        conversations: {
          ...s.conversations,
          [accountId]: updated.sort(
            (a, b) => (b.last_message_at || 0) - (a.last_message_at || 0)
          ),
        },
      };
    }),
  setActiveJid: (jid) => set({ activeJid: jid }),
  setSearchQuery: (q) => set({ searchQuery: q }),
}));

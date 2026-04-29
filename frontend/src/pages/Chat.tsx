import { useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConversationList } from '../components/conversations/ConversationList';
import { MessageList } from '../components/messages/MessageList';
import { MessageInput } from '../components/messages/MessageInput';
import { useConversationStore } from '../store/conversationStore';
import { useAccountStore } from '../store/accountStore';
import { conversationsApi } from '../api/conversations';
import { displayName } from '../utils/jid';
import { Avatar } from '../components/ui/Avatar';
import { socket, SOCKET_EVENTS } from '../socket/client';

export function Chat() {
  const { accountId, jid } = useParams<{ accountId: string; jid: string }>();
  const decodedJid = jid ? decodeURIComponent(jid) : '';
  const { conversations, activeJid } = useConversationStore();
  const { accounts } = useAccountStore();

  const account = accounts.find((a) => a.id === accountId);
  const convList = accountId ? conversations[accountId] || [] : [];
  const activeConv = convList.find((c) => c.id === decodedJid);

  // Join socket room for this account
  useEffect(() => {
    if (accountId) {
      socket.emit(SOCKET_EVENTS.ROOM_JOIN, { accountId });
    }
    return () => {
      if (accountId) socket.emit(SOCKET_EVENTS.ROOM_LEAVE, { accountId });
    };
  }, [accountId]);

  const markReadMutation = useMutation({
    mutationFn: () => conversationsApi.markRead(accountId!, decodedJid),
  });

  useEffect(() => {
    if (accountId && decodedJid && activeConv?.unread_count) {
      markReadMutation.mutate();
    }
  }, [decodedJid]);

  return (
    <div className="flex h-full">
      {/* Conversation list panel */}
      <ConversationList />

      {/* Chat panel */}
      {decodedJid ? (
        <div className="flex-1 flex flex-col bg-whatsapp-bg">
          {/* Chat header */}
          <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm">
            <Avatar
              name={displayName(activeConv?.name || null, decodedJid)}
              avatarUrl={activeConv?.avatar_url}
              size="md"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">
                {displayName(activeConv?.name || null, decodedJid)}
              </p>
              {account && (
                <p className="text-xs text-gray-400 truncate">via {account.name}</p>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <MessageList accountId={accountId!} jid={decodedJid} />
            <MessageInput accountId={accountId!} jid={decodedJid} />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-500 text-sm">Selecione uma conversa para começar</p>
          </div>
        </div>
      )}
    </div>
  );
}

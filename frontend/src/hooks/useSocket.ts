import { useEffect } from 'react';
import { socket, SOCKET_EVENTS } from '../socket/client';
import { useAccountStore } from '../store/accountStore';
import { useConversationStore } from '../store/conversationStore';
import { useMessageStore } from '../store/messageStore';
import { useUIStore } from '../store/uiStore';
import {
  AccountStatusEvent,
  QREvent,
  NewMessageEvent,
  MessageStatusEvent,
  ConversationUpdateEvent,
} from '@approcha/shared';

export function useSocket() {
  const { updateAccount, activeAccountId } = useAccountStore();
  const { upsertConversation } = useConversationStore();
  const { appendMessage, updateMessageStatus } = useMessageStore();
  const { setQrData, qrAccountId } = useUIStore();

  useEffect(() => {
    if (activeAccountId) {
      socket.emit(SOCKET_EVENTS.ROOM_JOIN, { accountId: activeAccountId });
    }
    return () => {
      if (activeAccountId) {
        socket.emit(SOCKET_EVENTS.ROOM_LEAVE, { accountId: activeAccountId });
      }
    };
  }, [activeAccountId]);

  useEffect(() => {
    socket.on(SOCKET_EVENTS.ACCOUNT_STATUS, (event: AccountStatusEvent) => {
      updateAccount({ id: event.accountId, status: event.status, phone: event.phone });
    });

    socket.on(SOCKET_EVENTS.ACCOUNT_QR, (event: QREvent) => {
      if (event.accountId === qrAccountId) {
        setQrData(event.qr);
      }
    });

    socket.on(SOCKET_EVENTS.MESSAGE_NEW, (event: NewMessageEvent) => {
      appendMessage(event.accountId, event.message.conversation_id, event.message);
    });

    socket.on(SOCKET_EVENTS.MESSAGE_STATUS, (event: MessageStatusEvent) => {
      updateMessageStatus(event.accountId, event.messageId, event.status);
    });

    socket.on(SOCKET_EVENTS.CONVERSATION_UPDATE, (event: ConversationUpdateEvent) => {
      upsertConversation(event.accountId, event.conversation);
    });

    return () => {
      socket.off(SOCKET_EVENTS.ACCOUNT_STATUS);
      socket.off(SOCKET_EVENTS.ACCOUNT_QR);
      socket.off(SOCKET_EVENTS.MESSAGE_NEW);
      socket.off(SOCKET_EVENTS.MESSAGE_STATUS);
      socket.off(SOCKET_EVENTS.CONVERSATION_UPDATE);
    };
  }, [qrAccountId]);
}

import type { AccountStatus } from './account';
import type { Message, Conversation } from './message';

export interface QREvent {
  accountId: string;
  qr: string;
}

export interface AccountStatusEvent {
  accountId: string;
  status: AccountStatus;
  phone?: string;
}

export interface NewMessageEvent {
  accountId: string;
  message: Message;
}

export interface MessageStatusEvent {
  accountId: string;
  messageId: string;
  status: string;
}

export interface ConversationUpdateEvent {
  accountId: string;
  conversation: Conversation;
}

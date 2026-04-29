export type MessageStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
export type MediaType = 'image' | 'video' | 'audio' | 'document' | null;

export interface Message {
  id: string;
  account_id: string;
  conversation_id: string;
  from_jid: string;
  body: string | null;
  media_type: MediaType;
  media_url: string | null;
  is_from_me: boolean;
  status: MessageStatus;
  timestamp: number;
  created_at: number;
}

export interface Conversation {
  id: string;
  account_id: string;
  name: string | null;
  avatar_url: string | null;
  last_message_id: string | null;
  last_message_at: number | null;
  last_message_body: string | null;
  unread_count: number;
  is_group: boolean;
  pinned: boolean;
  archived: boolean;
  created_at: number;
  updated_at: number;
}

export const SOCKET_EVENTS = {
  // Server -> Client
  ACCOUNT_QR: 'account:qr',
  ACCOUNT_STATUS: 'account:status',
  MESSAGE_NEW: 'message:new',
  MESSAGE_STATUS: 'message:status',
  CONVERSATION_UPDATE: 'conversation:update',

  // Client -> Server
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
} as const;

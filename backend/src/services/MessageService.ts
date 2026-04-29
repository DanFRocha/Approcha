import { getDb } from '../db/client';
import { Message } from '@approcha/shared';

export class MessageService {
  getMessages(accountId: string, conversationId: string, limit = 50, before?: number): Message[] {
    const db = getDb();
    if (before) {
      return db.prepare(`
        SELECT * FROM messages
        WHERE account_id = ? AND conversation_id = ? AND timestamp < ?
        ORDER BY timestamp DESC LIMIT ?
      `).all(accountId, conversationId, before, limit) as Message[];
    }
    return db.prepare(`
      SELECT * FROM messages
      WHERE account_id = ? AND conversation_id = ?
      ORDER BY timestamp DESC LIMIT ?
    `).all(accountId, conversationId, limit) as Message[];
  }
}

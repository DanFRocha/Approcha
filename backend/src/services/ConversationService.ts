import { getDb } from '../db/client';
import { Conversation } from '@approcha/shared';

export class ConversationService {
  list(accountId: string): Conversation[] {
    return getDb().prepare(`
      SELECT * FROM conversations
      WHERE account_id = ? AND archived = 0
      ORDER BY pinned DESC, last_message_at DESC
    `).all(accountId) as Conversation[];
  }

  findById(accountId: string, jid: string): Conversation | null {
    return (getDb().prepare(
      'SELECT * FROM conversations WHERE account_id = ? AND id = ?'
    ).get(accountId, jid) as Conversation) || null;
  }

  markRead(accountId: string, jid: string): void {
    getDb().prepare(
      'UPDATE conversations SET unread_count = 0, updated_at = unixepoch() WHERE account_id = ? AND id = ?'
    ).run(accountId, jid);
  }
}

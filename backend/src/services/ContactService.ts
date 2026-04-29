import { getDb } from '../db/client';
import { Contact } from '@approcha/shared';
import { v4 as uuidv4 } from 'uuid';

export class ContactService {
  list(accountId: string): Contact[] {
    return getDb().prepare(
      'SELECT * FROM contacts WHERE account_id = ? ORDER BY name ASC'
    ).all(accountId) as Contact[];
  }

  create(accountId: string, data: Omit<Contact, 'id' | 'account_id' | 'created_at' | 'updated_at'>): Contact {
    const id = uuidv4();
    const db = getDb();
    db.prepare(`
      INSERT INTO contacts (id, account_id, jid, name, phone, avatar_url, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, accountId, data.jid, data.name, data.phone, data.avatar_url, data.notes);
    return db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as Contact;
  }

  update(id: string, data: Partial<Pick<Contact, 'name' | 'phone' | 'notes'>>): Contact | null {
    const db = getDb();
    db.prepare(`
      UPDATE contacts SET
        name = COALESCE(?, name),
        phone = COALESCE(?, phone),
        notes = COALESCE(?, notes),
        updated_at = unixepoch()
      WHERE id = ?
    `).run(data.name, data.phone, data.notes, id);
    return db.prepare('SELECT * FROM contacts WHERE id = ?').get(id) as Contact | null;
  }

  delete(id: string): void {
    getDb().prepare('DELETE FROM contacts WHERE id = ?').run(id);
  }
}

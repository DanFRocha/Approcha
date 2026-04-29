import { getDb } from '../db/client';
import { v4 as uuidv4 } from 'uuid';
import { Account } from '@approcha/shared';

export class AccountService {
  list(): Account[] {
    return getDb().prepare('SELECT * FROM accounts ORDER BY created_at DESC').all() as Account[];
  }

  findById(id: string): Account | null {
    return (getDb().prepare('SELECT * FROM accounts WHERE id = ?').get(id) as Account) || null;
  }

  create(name: string): Account {
    const id = uuidv4();
    getDb().prepare(`
      INSERT INTO accounts (id, name, status) VALUES (?, ?, 'disconnected')
    `).run(id, name);
    return this.findById(id)!;
  }

  update(id: string, name: string): Account | null {
    getDb().prepare(
      'UPDATE accounts SET name = ?, updated_at = unixepoch() WHERE id = ?'
    ).run(name, id);
    return this.findById(id);
  }

  delete(id: string): void {
    getDb().prepare('DELETE FROM accounts WHERE id = ?').run(id);
  }
}

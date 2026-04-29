import { AuthenticationState, SignalDataTypeMap, initAuthCreds, BufferJSON } from '@whiskeysockets/baileys';
import { getDb } from '../db/client';

export function useSQLiteAuthState(accountId: string): {
  state: AuthenticationState;
  saveCreds: () => void;
} {
  const db = getDb();

  const writeData = (key: string, data: unknown): void => {
    db.prepare(`
      INSERT INTO auth_state (account_id, key, value)
      VALUES (?, ?, ?)
      ON CONFLICT(account_id, key) DO UPDATE SET value = excluded.value
    `).run(accountId, key, JSON.stringify(data, BufferJSON.replacer));
  };

  const readData = (key: string): unknown | null => {
    const row = db.prepare(
      'SELECT value FROM auth_state WHERE account_id = ? AND key = ?'
    ).get(accountId, key) as { value: string } | undefined;
    if (!row) return null;
    return JSON.parse(row.value, BufferJSON.reviver);
  };

  const removeData = (key: string): void => {
    db.prepare('DELETE FROM auth_state WHERE account_id = ? AND key = ?').run(accountId, key);
  };

  const creds: AuthenticationState['creds'] =
    (readData('creds') as AuthenticationState['creds']) || initAuthCreds();

  return {
    state: {
      creds,
      keys: {
        get: (type, ids) => {
          const data: Record<string, SignalDataTypeMap[typeof type]> = {};
          for (const id of ids) {
            const val = readData(`${type}-${id}`);
            if (val) data[id] = val as SignalDataTypeMap[typeof type];
          }
          return data;
        },
        set: (data) => {
          for (const [type, values] of Object.entries(data)) {
            for (const [id, value] of Object.entries(values as Record<string, unknown>)) {
              if (value) {
                writeData(`${type}-${id}`, value);
              } else {
                removeData(`${type}-${id}`);
              }
            }
          }
        },
      },
    },
    saveCreds: () => writeData('creds', creds),
  };
}

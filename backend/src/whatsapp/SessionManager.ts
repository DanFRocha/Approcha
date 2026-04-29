import makeWASocket, {
  DisconnectReason,
  WASocket,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  proto,
  WAMessage,
  jidNormalizedUser,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import { Server as SocketIOServer } from 'socket.io';
import { useSQLiteAuthState } from './BaileysAuth';
import { getDb } from '../db/client';
import { SOCKET_EVENTS } from '@approcha/shared';
import { v4 as uuidv4 } from 'uuid';
import pino from 'pino';

const logger = pino({ level: 'silent' });

interface SessionEntry {
  socket: WASocket;
  retries: number;
  retryTimeout?: NodeJS.Timeout;
}

export class SessionManager {
  private sessions = new Map<string, SessionEntry>();
  private io: SocketIOServer;

  constructor(io: SocketIOServer) {
    this.io = io;
  }

  async startSession(accountId: string): Promise<void> {
    if (this.sessions.has(accountId)) {
      await this.stopSession(accountId);
    }

    this.updateAccountStatus(accountId, 'connecting');

    const { state, saveCreds } = useSQLiteAuthState(accountId);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
      version,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      printQRInTerminal: false,
      logger,
      syncFullHistory: false,
      generateHighQualityLinkPreview: false,
      getMessage: async (key) => {
        const db = getDb();
        const row = db.prepare(
          'SELECT raw_json FROM messages WHERE id = ?'
        ).get(key.id) as { raw_json: string } | undefined;
        if (row?.raw_json) {
          const msg = JSON.parse(row.raw_json) as proto.IWebMessageInfo;
          return msg.message || undefined;
        }
        return undefined;
      },
    });

    const entry: SessionEntry = { socket: sock, retries: 0 };
    this.sessions.set(accountId, entry);

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        this.updateAccountStatus(accountId, 'qr_pending');
        this.io.to(`account:${accountId}`).emit(SOCKET_EVENTS.ACCOUNT_QR, {
          accountId,
          qr,
        });
      }

      if (connection === 'open') {
        const phone = sock.user?.id ? jidNormalizedUser(sock.user.id) : undefined;
        this.updateAccountStatus(accountId, 'connected', phone);
        entry.retries = 0;
        if (phone) {
          const db = getDb();
          db.prepare('UPDATE accounts SET phone = ? WHERE id = ?').run(
            phone.replace('@s.whatsapp.net', ''),
            accountId
          );
        }
      }

      if (connection === 'close') {
        const boom = lastDisconnect?.error as Boom | undefined;
        const statusCode = boom?.output?.statusCode;

        if (statusCode === DisconnectReason.loggedOut) {
          this.clearAuthState(accountId);
          this.updateAccountStatus(accountId, 'disconnected');
          this.sessions.delete(accountId);
        } else if (statusCode === DisconnectReason.forbidden) {
          this.updateAccountStatus(accountId, 'banned');
          this.sessions.delete(accountId);
        } else {
          this.updateAccountStatus(accountId, 'connecting');
          entry.retries = (entry.retries || 0) + 1;
          if (entry.retries <= 5) {
            const delay = Math.min(3000 * Math.pow(2, entry.retries - 1), 60000);
            entry.retryTimeout = setTimeout(() => {
              this.startSession(accountId);
            }, delay);
          } else {
            this.updateAccountStatus(accountId, 'disconnected');
            this.sessions.delete(accountId);
          }
        }
      }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const msg of messages) {
        this.handleIncomingMessage(accountId, msg);
      }
    });

    sock.ev.on('messages.update', (updates) => {
      for (const update of updates) {
        if (update.update.status != null && update.key.id) {
          const statusMap: Record<number, string> = {
            0: 'pending',
            1: 'pending',
            2: 'sent',
            3: 'delivered',
            4: 'read',
          };
          const status = statusMap[update.update.status] || 'sent';
          const db = getDb();
          db.prepare('UPDATE messages SET status = ? WHERE id = ?').run(status, update.key.id);
          this.io.to(`account:${accountId}`).emit(SOCKET_EVENTS.MESSAGE_STATUS, {
            accountId,
            messageId: update.key.id,
            status,
          });
        }
      }
    });

    sock.ev.on('chats.upsert', (chats) => {
      const db = getDb();
      for (const chat of chats) {
        const name = chat.name || null;
        const isGroup = chat.id.endsWith('@g.us') ? 1 : 0;
        db.prepare(`
          INSERT INTO conversations (id, account_id, name, is_group, created_at, updated_at)
          VALUES (?, ?, ?, ?, unixepoch(), unixepoch())
          ON CONFLICT(id, account_id) DO UPDATE SET
            name = COALESCE(excluded.name, conversations.name),
            updated_at = unixepoch()
        `).run(chat.id, accountId, name, isGroup);
      }
    });
  }

  async stopSession(accountId: string): Promise<void> {
    const entry = this.sessions.get(accountId);
    if (!entry) return;
    if (entry.retryTimeout) clearTimeout(entry.retryTimeout);
    try {
      entry.socket.end(undefined);
    } catch {}
    this.sessions.delete(accountId);
    this.updateAccountStatus(accountId, 'disconnected');
  }

  async logoutSession(accountId: string): Promise<void> {
    const entry = this.sessions.get(accountId);
    if (entry) {
      if (entry.retryTimeout) clearTimeout(entry.retryTimeout);
      try {
        await entry.socket.logout();
      } catch {}
      this.sessions.delete(accountId);
    }
    this.clearAuthState(accountId);
    this.updateAccountStatus(accountId, 'disconnected');
  }

  async sendTextMessage(accountId: string, jid: string, text: string): Promise<string> {
    const entry = this.sessions.get(accountId);
    if (!entry) throw new Error('Account not connected');

    const result = await entry.socket.sendMessage(jid, { text });
    if (!result?.key.id) throw new Error('Failed to send message');

    const msgId = result.key.id;
    const db = getDb();

    const now = Math.floor(Date.now() / 1000);
    db.prepare(`
      INSERT OR IGNORE INTO messages
        (id, account_id, conversation_id, from_jid, body, is_from_me, status, timestamp, raw_json)
      VALUES (?, ?, ?, ?, ?, 1, 'sent', ?, ?)
    `).run(msgId, accountId, jid, `me@${accountId}`, text, now, JSON.stringify(result));

    this.upsertConversation(accountId, jid, text, now, msgId);

    return msgId;
  }

  isConnected(accountId: string): boolean {
    return this.sessions.has(accountId);
  }

  async restoreAllSessions(): Promise<void> {
    const db = getDb();
    const accounts = db.prepare(
      "SELECT id FROM accounts WHERE status = 'connected'"
    ).all() as { id: string }[];
    for (const account of accounts) {
      try {
        await this.startSession(account.id);
      } catch (e) {
        console.error(`[SessionManager] Failed to restore session ${account.id}:`, e);
      }
    }
  }

  private handleIncomingMessage(accountId: string, msg: WAMessage): void {
    if (!msg.message || msg.key.fromMe === null) return;

    const db = getDb();
    const msgId = msg.key.id!;
    const jid = msg.key.remoteJid!;
    const isFromMe = msg.key.fromMe ? 1 : 0;
    const fromJid = msg.key.participant || msg.key.remoteJid || '';
    const timestamp = typeof msg.messageTimestamp === 'number'
      ? msg.messageTimestamp
      : Number(msg.messageTimestamp || Math.floor(Date.now() / 1000));

    const body =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      msg.message.imageMessage?.caption ||
      msg.message.videoMessage?.caption ||
      null;

    const mediaType = msg.message.imageMessage ? 'image'
      : msg.message.videoMessage ? 'video'
      : msg.message.audioMessage ? 'audio'
      : msg.message.documentMessage ? 'document'
      : null;

    db.prepare(`
      INSERT OR IGNORE INTO messages
        (id, account_id, conversation_id, from_jid, body, media_type, is_from_me, status, timestamp, raw_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'sent', ?, ?)
    `).run(msgId, accountId, jid, fromJid, body, mediaType, isFromMe, timestamp, JSON.stringify(msg));

    this.upsertConversation(accountId, jid, body, timestamp, msgId, isFromMe === 0);

    const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(msgId);
    this.io.to(`account:${accountId}`).emit(SOCKET_EVENTS.MESSAGE_NEW, {
      accountId,
      message,
    });
  }

  private upsertConversation(
    accountId: string,
    jid: string,
    lastBody: string | null,
    timestamp: number,
    messageId: string,
    incrementUnread = false
  ): void {
    const db = getDb();
    const isGroup = jid.endsWith('@g.us') ? 1 : 0;
    db.prepare(`
      INSERT INTO conversations (id, account_id, is_group, last_message_id, last_message_at, last_message_body, unread_count, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, unixepoch(), unixepoch())
      ON CONFLICT(id, account_id) DO UPDATE SET
        last_message_id = excluded.last_message_id,
        last_message_at = excluded.last_message_at,
        last_message_body = excluded.last_message_body,
        unread_count = CASE WHEN ? THEN conversations.unread_count + 1 ELSE conversations.unread_count END,
        updated_at = unixepoch()
    `).run(jid, accountId, isGroup, messageId, timestamp, lastBody, incrementUnread ? 1 : 0, incrementUnread ? 1 : 0);

    const conv = db.prepare('SELECT * FROM conversations WHERE id = ? AND account_id = ?').get(jid, accountId);
    this.io.to(`account:${accountId}`).emit(SOCKET_EVENTS.CONVERSATION_UPDATE, {
      accountId,
      conversation: conv,
    });
  }

  private updateAccountStatus(accountId: string, status: string, phone?: string): void {
    const db = getDb();
    db.prepare('UPDATE accounts SET status = ?, updated_at = unixepoch() WHERE id = ?').run(status, accountId);
    this.io.to(`account:${accountId}`).emit(SOCKET_EVENTS.ACCOUNT_STATUS, {
      accountId,
      status,
      phone,
    });
  }

  private clearAuthState(accountId: string): void {
    const db = getDb();
    db.prepare('DELETE FROM auth_state WHERE account_id = ?').run(accountId);
  }
}

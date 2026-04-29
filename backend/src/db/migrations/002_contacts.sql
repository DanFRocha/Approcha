CREATE TABLE IF NOT EXISTS contacts (
  id          TEXT PRIMARY KEY,
  account_id  TEXT NOT NULL,
  jid         TEXT NOT NULL,
  name        TEXT,
  phone       TEXT,
  avatar_url  TEXT,
  notes       TEXT,
  created_at  INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at  INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE(account_id, jid),
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

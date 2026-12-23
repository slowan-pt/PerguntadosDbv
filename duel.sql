CREATE TABLE IF NOT EXISTS duels(code TEXT PRIMARY KEY, state TEXT NOT NULL, rev INTEGER DEFAULT 0, target INTEGER, expires INTEGER);
CREATE INDEX IF NOT EXISTS duels_invites ON duels(target,expires);
CREATE INDEX IF NOT EXISTS duels_expiry ON duels(expires);

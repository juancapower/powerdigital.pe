-- Base exclusiva para consultas, nunca compartida con reclamaciones o con otra marca.
CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  fingerprint TEXT NOT NULL,
  proof TEXT NOT NULL,
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  operator TEXT NOT NULL DEFAULT 'pending',
  consumer TEXT NOT NULL DEFAULT 'pending',
  contact TEXT NOT NULL DEFAULT 'pending',
  operator_key TEXT NOT NULL,
  consumer_key TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS expiry ON requests(expires);
CREATE TABLE IF NOT EXISTS limits (
  token TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires INTEGER NOT NULL
);

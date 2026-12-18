-- Base aislada por establecimiento. El sitio estático no incluye esta base.
CREATE TABLE IF NOT EXISTS sheets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL UNIQUE,
  fingerprint TEXT NOT NULL,
  created TEXT NOT NULL,
  sealed TEXT NOT NULL,
  consumer TEXT NOT NULL DEFAULT 'pending',
  operator TEXT NOT NULL DEFAULT 'pending',
  status TEXT NOT NULL DEFAULT 'received'
);
CREATE TABLE IF NOT EXISTS follow_up (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sheet_id INTEGER NOT NULL REFERENCES sheets(id),
  created TEXT NOT NULL,
  sealed TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'review' CHECK(kind IN ('review','response'))
);
CREATE TRIGGER IF NOT EXISTS record_progress AFTER INSERT ON follow_up
BEGIN
  UPDATE sheets SET status = CASE
    WHEN NEW.kind='response' OR status='responded' THEN 'responded'
    ELSE 'in_review' END
  WHERE id=NEW.sheet_id;
END;

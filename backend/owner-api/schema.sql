CREATE TABLE IF NOT EXISTS releases (
 id TEXT PRIMARY KEY,
 version TEXT NOT NULL,
 file_name TEXT NOT NULL,
 size INTEGER NOT NULL,
 object_key TEXT NOT NULL,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_releases_created_at ON releases(created_at);
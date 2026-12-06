CREATE TABLE IF NOT EXISTS releases (
  id TEXT PRIMARY KEY,
  version_name TEXT NOT NULL,
  version_code INTEGER NOT NULL,
  channel TEXT NOT NULL DEFAULT 'stable',
  release_notes TEXT NOT NULL DEFAULT '',
  package_id TEXT NOT NULL DEFAULT 'com.aadi.assistant',
  file_name TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  object_key TEXT NOT NULL,
  uploaded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_releases_uploaded_at ON releases(uploaded_at DESC);

 
-- Hashed client fingerprints and timestamps only; never store raw client IP addresses.
CREATE TABLE IF NOT EXISTS owner_login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_hash TEXT NOT NULL,
  attempted_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_owner_login_attempts_ip_time
  ON owner_login_attempts(ip_hash, attempted_at DESC);

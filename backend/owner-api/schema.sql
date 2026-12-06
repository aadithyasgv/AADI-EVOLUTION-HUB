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
Nยิ‘PUHS‘VQ“ีVTีศYÜ[X\ู\ืÝ\ุYYุ]ำ[X\ู\ส\ุYYุ]TะสNย
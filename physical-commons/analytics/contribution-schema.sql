CREATE TABLE IF NOT EXISTS contributions (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, author TEXT NOT NULL,
 project TEXT NOT NULL, license TEXT NOT NULL, status TEXT NOT NULL, report TEXT NOT NULL,
 files TEXT NOT NULL, receipt_hash TEXT NOT NULL, client_hash TEXT NOT NULL, created_at INTEGER NOT NULL,
 note TEXT NOT NULL DEFAULT '', reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS contributions_created ON contributions(created_at);
CREATE INDEX IF NOT EXISTS contributions_client ON contributions(client_hash,created_at);
CREATE TABLE IF NOT EXISTS contribution_chunks (
 submission_id TEXT NOT NULL REFERENCES contributions(id) ON DELETE CASCADE,
 file_id TEXT NOT NULL, part INTEGER NOT NULL, data BLOB NOT NULL,
 PRIMARY KEY(submission_id,file_id,part)
);

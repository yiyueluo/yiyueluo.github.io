CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, country TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_created_at ON sessions(created_at);
CREATE TABLE IF NOT EXISTS countries (country TEXT PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0, first_seen INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS count_new_session AFTER INSERT ON sessions BEGIN
 INSERT INTO countries(country,visits,first_seen) VALUES (NEW.country,1,NEW.created_at)
 ON CONFLICT(country) DO UPDATE SET visits=visits+1;
END;

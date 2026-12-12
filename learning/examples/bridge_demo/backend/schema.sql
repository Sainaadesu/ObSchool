BEGIN;
DO $$ BEGIN
  IF current_database() <> 'course_bridge_demo' THEN
    RAISE EXCEPTION 'Use the isolated course_bridge_demo database';
  END IF;
END $$;
CREATE SCHEMA bridge_demo;
CREATE TABLE bridge_demo.users (
  id text PRIMARY KEY,
  label text NOT NULL CHECK (length(label) BETWEEN 1 AND 40)
);
CREATE TABLE bridge_demo.preferences (
  owner_id text PRIMARY KEY REFERENCES bridge_demo.users(id) ON DELETE CASCADE,
  color text NOT NULL CHECK (color IN ('amber','blue','green'))
);
CREATE TABLE bridge_demo.sessions (
  token_hash text PRIMARY KEY CHECK (length(token_hash)=64),
  owner_id text NOT NULL REFERENCES bridge_demo.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);
COMMIT;

BEGIN;
DO $$ BEGIN
  IF current_database() <> 'course_auth_bridge' THEN
    RAISE EXCEPTION 'Use only the new isolated course_auth_bridge database';
  END IF;
END $$;
CREATE SCHEMA auth_bridge;
CREATE TABLE auth_bridge.accounts (
  id text PRIMARY KEY CHECK(id ~ '^[a-z][a-z0-9-]{0,31}$'),
  password_hash text NOT NULL,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE auth_bridge.sessions (
  jti text PRIMARY KEY,
  owner_id text NOT NULL REFERENCES auth_bridge.accounts(id),
  expires_at bigint NOT NULL,
  revoked boolean NOT NULL DEFAULT false
);
CREATE INDEX ON auth_bridge.sessions(expires_at);
CREATE TABLE auth_bridge.attempts (
  bucket text PRIMARY KEY,
  used integer NOT NULL CHECK(used > 0),
  reset_at bigint NOT NULL
);
CREATE TABLE auth_bridge.cards (
  owner_id text PRIMARY KEY REFERENCES auth_bridge.accounts(id),
  book text NOT NULL CHECK(length(book) BETWEEN 1 AND 80)
);
COMMIT;

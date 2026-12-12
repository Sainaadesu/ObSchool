-- Зөвхөн M09-ийн schema. public.users/projects/tasks өөрчлөхгүй.
CREATE SCHEMA IF NOT EXISTS m09_demo;
CREATE TABLE IF NOT EXISTS m09_demo.users (
  id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash jsonb NOT NULL,
  auth_version integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS m09_demo.tasks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES m09_demo.users(id) ON DELETE CASCADE,
  title text NOT NULL CONSTRAINT m09_tasks_title_limit CHECK (char_length(btrim(title)) BETWEEN 1 AND 80),
  done boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS m09_tasks_owner_idx ON m09_demo.tasks(owner_id);
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='m09_demo.tasks'::regclass AND conname='m09_tasks_title_limit') THEN
    ALTER TABLE m09_demo.tasks ADD CONSTRAINT m09_tasks_title_limit CHECK (char_length(btrim(title)) BETWEEN 1 AND 80);
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS m09_demo.auth_sessions (
  sid_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES m09_demo.users(id) ON DELETE CASCADE,
  revoked boolean NOT NULL DEFAULT false
);
-- Session хүснэгтийг connect-pg-simple m09_demo.sessions нэрээр үүсгэнэ.

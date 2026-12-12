-- Зөвхөн тусгаарласан course_c05 сургалтын санд ажиллуулна.
-- Schema аль хэдийн байвал CREATE алдана; байгаа өгөгдлийг дарж/устгахгүй.
BEGIN;
DO $$ BEGIN
  IF current_database() <> 'course_c05' THEN
    RAISE EXCEPTION 'Use the isolated course_c05 database';
  END IF;
END $$;
CREATE SCHEMA c05_backup_fixture;
CREATE TABLE c05_backup_fixture.book (
  id integer PRIMARY KEY,
  title text NOT NULL UNIQUE,
  copies integer NOT NULL CHECK (copies >= 0)
);
INSERT INTO c05_backup_fixture.book VALUES (1, 'Түүх', 2), (2, 'Өгүүллэг', 0), (3, 'Одон орон', 3);
COMMIT;
-- Жижиг additive migration: хуучин мөрүүдийг хадгалсан шинэ багана.
BEGIN;
ALTER TABLE c05_backup_fixture.book ADD COLUMN edition integer NOT NULL DEFAULT 1 CHECK (edition > 0);
COMMIT;
SELECT count(*) AS rows, sum(copies) AS copies, min(edition) AS edition FROM c05_backup_fixture.book;

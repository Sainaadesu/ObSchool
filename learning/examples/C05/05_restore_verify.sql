-- Зөвхөн restore хийсэн тусдаа course_c05_restore санд.
DO $$ BEGIN
  IF current_database() <> 'course_c05_restore' THEN
    RAISE EXCEPTION 'Use the isolated course_c05_restore database';
  END IF;
  IF (SELECT count(*) FROM c05_backup_fixture.book) <> 3
     OR (SELECT sum(copies) FROM c05_backup_fixture.book) <> 5
     OR (SELECT min(edition) FROM c05_backup_fixture.book) <> 1 THEN
    RAISE EXCEPTION 'Restored values differ';
  END IF;
  BEGIN
    INSERT INTO c05_backup_fixture.book VALUES (99, 'Түүх', 1, 1);
    RAISE EXCEPTION 'Duplicate constraint missing';
  EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'PASS restored UNIQUE'; END;
  BEGIN
    INSERT INTO c05_backup_fixture.book VALUES (99, 'Шинэ', -1, 1);
    RAISE EXCEPTION 'CHECK constraint missing';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PASS restored CHECK'; END;
END $$;
SELECT count(*) AS rows, sum(copies) AS copies, min(edition) AS edition FROM c05_backup_fixture.book;

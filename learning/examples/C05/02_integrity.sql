BEGIN;
CREATE TEMP TABLE author (id integer PRIMARY KEY, name text NOT NULL UNIQUE);
CREATE TEMP TABLE work (id integer PRIMARY KEY, author_id integer NOT NULL REFERENCES author(id), title text NOT NULL, copies integer NOT NULL CHECK (copies >= 0), UNIQUE(author_id, title));
INSERT INTO author VALUES (1, 'Зохиомол зохиогч');
INSERT INTO work VALUES (1, 1, 'Ном A', 2);
-- Хүлээгдсэн зөрчил бүрд subtransaction буцаж, гаднах transaction үргэлжилнэ.
DO $$
BEGIN
  BEGIN
    INSERT INTO work VALUES (2, 1, 'Ном A', 1);
    RAISE EXCEPTION 'test failed: duplicate accepted';
  EXCEPTION WHEN unique_violation THEN RAISE NOTICE 'PASS duplicate rejected'; END;
  BEGIN
    INSERT INTO work VALUES (2, 99, 'Ном B', 1);
    RAISE EXCEPTION 'test failed: missing author accepted';
  EXCEPTION WHEN foreign_key_violation THEN RAISE NOTICE 'PASS foreign key rejected'; END;
  BEGIN
    INSERT INTO work VALUES (2, 1, 'Ном B', -1);
    RAISE EXCEPTION 'test failed: negative accepted';
  EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PASS negative rejected'; END;
END $$;
SAVEPOINT before_move;
UPDATE work SET copies = copies - 1 WHERE id = 1;
ROLLBACK TO SAVEPOINT before_move;
SELECT copies = 2 AS rollback_preserved FROM work WHERE id = 1;
ROLLBACK;

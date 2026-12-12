-- PostgreSQL 18; зөвхөн нэг session-ийн TEMP хүснэгтүүд.
BEGIN;
CREATE TEMP TABLE shelf (id integer PRIMARY KEY, label text NOT NULL);
CREATE TEMP TABLE book (id integer PRIMARY KEY, title text NOT NULL, shelf_id integer REFERENCES shelf(id), copies integer NOT NULL CHECK (copies >= 0));
INSERT INTO shelf VALUES (1, 'Түүх'), (2, 'Шинжлэх ухаан'), (3, 'Хоосон');
INSERT INTO book VALUES (10, 'Монголын түүх', 1, 2), (11, 'Өгүүллэг', NULL, 0), (12, 'Одон орон', 2, 3);
SELECT title, copies FROM book WHERE copies > 0 ORDER BY copies DESC, id;
SELECT s.label, count(b.id) AS books, coalesce(sum(b.copies), 0) AS copies
FROM shelf AS s LEFT JOIN book AS b ON b.shelf_id = s.id
GROUP BY s.id, s.label ORDER BY s.id;
SELECT title FROM book WHERE shelf_id IS NULL;
ROLLBACK;

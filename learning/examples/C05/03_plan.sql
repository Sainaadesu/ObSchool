BEGIN;
CREATE TEMP TABLE course_lookup (id integer PRIMARY KEY, title text NOT NULL);
INSERT INTO course_lookup SELECT n, 'Book ' || n FROM generate_series(1, 10000) AS n;
ANALYZE course_lookup;
EXPLAIN (ANALYZE, BUFFERS) SELECT title FROM course_lookup WHERE id = 7654;
-- Нэрийн хайлт id index-ийг шууд ашиглахгүйг харьцуулна.
EXPLAIN SELECT title FROM course_lookup WHERE title = 'Book 7654';
ROLLBACK;

"""Optional psycopg3 fixture: зөвхөн LOCAL test connection, TEMP table, rollback."""
import os
import psycopg


def main() -> None:
    dsn = os.environ.get("COURSE_TEST_DSN")
    if not dsn:
        raise SystemExit("Set COURSE_TEST_DSN to an isolated local course database")
    with psycopg.connect(dsn) as connection:
        with connection.cursor() as cursor:
            cursor.execute("CREATE TEMP TABLE course_title (id integer PRIMARY KEY, title text NOT NULL)")
            title = "O'Reilly; DROP TABLE course_title; --"
            cursor.execute("INSERT INTO course_title VALUES (%s, %s)", (1, title))
            cursor.execute("SELECT title FROM course_title WHERE id = %s", (1,))
            assert cursor.fetchone() == (title,)
            print("PASS: punctuation remained data")
        connection.rollback()


if __name__ == "__main__":
    main()

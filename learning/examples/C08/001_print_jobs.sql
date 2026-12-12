BEGIN;
CREATE TABLE print_jobs (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id text NOT NULL,
    request_key text NOT NULL,
    pages integer NOT NULL CHECK (pages BETWEEN 1 AND 100),
    UNIQUE (owner_id, request_key)
);
COMMIT;

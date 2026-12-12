-- Fresh schema only. Never replace an existing schema or reset the main service.
CREATE SCHEMA a01_bridge;
CREATE TABLE a01_bridge.events (
    tenant text NOT NULL,
    event_id text NOT NULL,
    remaining integer NOT NULL CHECK(remaining >= 0),
    PRIMARY KEY(tenant,event_id)
);
CREATE TABLE a01_bridge.receipts (
    tenant text NOT NULL,
    user_id text NOT NULL,
    request_key text NOT NULL,
    event_id text NOT NULL,
    quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 3),
    result text NOT NULL CHECK(result IN('pending','confirmed','sold_out')),
    remaining_at_decision integer CHECK(remaining_at_decision >= 0),
    PRIMARY KEY(tenant,user_id,request_key),
    FOREIGN KEY(tenant,event_id) REFERENCES a01_bridge.events(tenant,event_id),
    CHECK((result='pending') = (remaining_at_decision IS NULL))
);
CREATE TABLE a01_bridge.bad_confirmations (user_id text PRIMARY KEY);
CREATE TABLE a01_bridge.counter (id integer PRIMARY KEY, value integer NOT NULL);

import { transaction } from './db.mjs';

export async function resetSeats(pool) {
  await pool.query(`CREATE TABLE IF NOT EXISTS demo_seats(id integer PRIMARY KEY, remaining integer NOT NULL CHECK(remaining>=0));
    CREATE TABLE IF NOT EXISTS demo_bookings(user_id integer PRIMARY KEY, seat_id integer REFERENCES demo_seats(id));
    TRUNCATE demo_bookings,demo_seats;
    INSERT INTO demo_seats VALUES(1,1);`);
}

export function twoReadersBarrier() {
  let readers = 0;
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  return async () => { readers += 1; if (readers === 2) release(); await gate; };
}

// БУРУУ хувилбар: transaction байгаа ч хоёр уншсан хуучин 1-ээс хоёул 0 бичнэ.
export async function unsafeReserve(pool, userId, afterRead) {
  return transaction(pool, async (client) => {
    const { rows } = await client.query('SELECT remaining FROM demo_seats WHERE id=1');
    await afterRead();
    if (rows[0].remaining < 1) return false;
    await client.query('UPDATE demo_seats SET remaining=$1 WHERE id=1', [rows[0].remaining - 1]);
    await client.query('INSERT INTO demo_bookings VALUES($1,1)', [userId]);
    return true;
  });
}

export async function atomicReserve(pool, userId) {
  return transaction(pool, async (client) => {
    const result = await client.query(
      'UPDATE demo_seats SET remaining=remaining-1 WHERE id=1 AND remaining>0 RETURNING remaining');
    if (result.rowCount === 0) return false;
    await client.query('INSERT INTO demo_bookings VALUES($1,1)', [userId]);
    return true;
  });
}

export async function serializableReserve(pool, userId, afterRead, onAttempt) {
  return transaction(pool, async (client) => {
    onAttempt();
    const { rows } = await client.query('SELECT remaining FROM demo_seats WHERE id=1');
    await afterRead();
    if (rows[0].remaining < 1) return false;
    await client.query('UPDATE demo_seats SET remaining=$1 WHERE id=1', [rows[0].remaining - 1]);
    await client.query('INSERT INTO demo_bookings VALUES($1,1)', [userId]);
    return true;
  }, { serializable: true, attempts: 3 });
}

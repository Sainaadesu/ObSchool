import { Pool } from 'pg';
import { createApp } from './app.mjs';
import { createRepository } from './repository.mjs';
import { fixtureConfig } from './fixture-config.mjs';

const pool = new Pool({ ...fixtureConfig(process.env.M08_DATABASE_URL), max: 5 });
pool.on('error', (error) => console.error({ event: 'idle_database_error', errorType: error.name }));
const server = createApp({ repository: createRepository(pool) }).listen(4188, '127.0.0.1', () => {
  console.log('M08 dummy read-only API http://127.0.0.1:4188 — no authentication; local example only');
});
async function shutdown() {
  server.close(async () => { await pool.end(); });
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

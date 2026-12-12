import { createSecurityDemo } from './app.mjs';
import { createDemoPool } from './db.mjs';

const pool = createDemoPool();
const demo = await createSecurityDemo({ pool });
const server = demo.app.listen(5179, '127.0.0.1', () => console.log('M09 local demo: http://127.0.0.1:5179'));
server.on('error', async () => { console.error('M09 сервер ассангүй.'); await demo.store.close(); await pool.end(); process.exitCode = 1; });
async function stop() { await new Promise((done) => server.close(done)); await demo.store.close(); await pool.end(); }
process.once('SIGINT', () => { stop().catch(() => { process.exitCode = 1; }); });
process.once('SIGTERM', () => { stop().catch(() => { process.exitCode = 1; }); });

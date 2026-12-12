// No screenshots, trace, video, raw error objects, tokens, or credentials emitted.
import {createRequire} from 'node:module';
const require = createRequire(new URL('../../bridge_demo/frontend/package.json', import.meta.url));
const {chromium} = require('@playwright/test');
let browser;
try {
  const base = process.env.AUTH_BROWSER_URL || 'http://127.0.0.1:8189';
  if (base !== 'http://127.0.0.1:8189') throw new Error('local target required');
  const a = process.env.AUTH_PASSWORD_A, b = process.env.AUTH_PASSWORD_B;
  if (!a || !b || a === b || a.length < 32 || b.length < 32) throw new Error('synthetic credentials required');
  browser = await chromium.launch({headless:true});
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(base + '/health/live', {waitUntil:'domcontentloaded', timeout:10000});
  const passed = await page.evaluate(async ({a,b}) => {
    const login = async (username,password) => {
      const response = await fetch('/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
      if(response.status !== 200) throw new Error('login gate');
      return (await response.json()).data.access_token;
    };
    const tokenA = await login('reader-a',a), tokenB = await login('reader-b',b);
    const call = (path,token,method='GET') => fetch(path,{method,headers:{Authorization:'Bearer '+token}});
    const statuses = [
      (await call('/me',tokenA)).status,
      (await call('/cards/reader-a',tokenA)).status,
      (await call('/cards/reader-b',tokenA)).status,
      (await call('/session',tokenA,'DELETE')).status,
      (await call('/me',tokenA)).status,
      (await call('/me',tokenB)).status,
    ];
    if(JSON.stringify(statuses) !== JSON.stringify([200,200,404,204,401,200])) return false;
    // Two successful logins already used the direct peer's IP budget. Nineteen
    // different account names + spoofed forwarded IPs must still hit ONE bucket.
    const attempts = [];
    for(let index=0; index<19; index++) {
      const response = await fetch('/login',{method:'POST',headers:{'Content-Type':'application/json','X-Forwarded-For':`198.51.100.${index+1}`},
        body:JSON.stringify({username:`missing-${index}`,password:'synthetic-wrong'})});
      attempts.push(response.status);
    }
    return attempts.slice(0,18).every(status=>status===401) && attempts[18]===429;
  },{a,b});
  if (!passed) throw new Error('browser contract gate');
  await context.close();
  process.stdout.write('PASS browser: actual login, owner denial, logout/replay, B valid, spoofed forwarded-IP denied\n');
} catch {
  process.stderr.write('Browser gate failed; inspect local service and synthetic fixture without printing credentials\n');
  process.exitCode=1;
} finally {
  if(browser) await browser.close();
}

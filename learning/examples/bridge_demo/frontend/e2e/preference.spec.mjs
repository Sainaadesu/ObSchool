import { test, expect } from '@playwright/test';

function credentials() {
  const a=process.env.BRIDGE_TOKEN_A;
  const b=process.env.BRIDGE_TOKEN_B;
  if(!a || !b) throw new Error('Set BRIDGE_TOKEN_A and BRIDGE_TOKEN_B to fresh isolated QA sessions');
  return {a,b};
}

async function connect(page,token) {
  await page.goto('/');
  await page.getByLabel('Туршилтын түлхүүр').fill(token);
  await page.getByRole('button',{name:'Холбогдох',exact:true}).click();
  await expect(page.getByRole('region',{name:'Миний тохиргоо'})).toBeVisible();
}

async function api(page,token,path,method='GET',body=undefined) {
  return page.evaluate(async({token,path,method,body})=>{
    const headers={Authorization:`Bearer ${token}`};
    if(body!==undefined) headers['Content-Type']='application/json';
    const response=await fetch(path,{method,headers,credentials:'omit',body:body===undefined?undefined:JSON.stringify(body)});
    return {status:response.status,body:response.status===204?null:await response.json()};
  },{token,path,method,body});
}

test('real API and PostgreSQL preserve a preference, isolate owners, and revoke one session',async({browser,baseURL})=>{
  const tokens=credentials();
  const contextA=await browser.newContext({baseURL});
  const contextB=await browser.newContext({baseURL});
  try {
    const a=await contextA.newPage();
    const b=await contextB.newPage();
    await connect(a,tokens.a);
    await connect(b,tokens.b);
    const beforeB=await b.getByText(/^Хадгалсан өнгө:/).textContent();
    await a.getByLabel('Өнгө').selectOption('green');
    await a.getByRole('button',{name:'Хадгалах',exact:true}).click();
    await expect(a.getByText('Хадгалсан өнгө: Ногоон',{exact:true})).toBeVisible();
    const ownerB=(await api(b,tokens.b,'/api/me')).body.data.id;
    const forbidden=await api(a,tokens.a,`/api/preferences/${encodeURIComponent(ownerB)}`);
    expect(forbidden.status).toBe(404);
    expect(forbidden.body.error.code).toBe('not_found');
    expect((await api(a,tokens.a,'/api/preferences/me','PUT',{color:'amber',owner_id:ownerB})).status).toBe(422);
    await a.reload();
    await expect(a.getByLabel('Туршилтын түлхүүр')).toHaveValue('');
    await connect(a,tokens.a);
    await expect(a.getByText('Хадгалсан өнгө: Ногоон',{exact:true})).toBeVisible();
    await b.reload();await connect(b,tokens.b);
    await expect(b.getByText(/^Хадгалсан өнгө:/)).toHaveText(beforeB);
    expect(await a.evaluate(()=>({local:localStorage.length,session:sessionStorage.length,cookies:document.cookie})))
      .toEqual({local:0,session:0,cookies:''});
    await a.getByRole('button',{name:'Салах',exact:true}).click();
    await expect(a.getByRole('status')).toHaveText('Түлхүүр сервер дээр хүчингүй болсон.');
    expect((await api(a,tokens.a,'/api/me')).status).toBe(401);
    expect((await api(b,tokens.b,'/api/me')).status).toBe(200);
  } finally {await contextA.close();await contextB.close();}
});

test('an intercepted network failure is visible and does not retain the entered token',async({page})=>{
  const {b}=credentials();
  await page.route('**/api/me',route=>route.abort('failed'));
  await page.goto('/');
  await page.getByLabel('Туршилтын түлхүүр').fill(b);
  await page.getByRole('button',{name:'Холбогдох',exact:true}).click();
  await expect(page.getByRole('alert')).toHaveText('Холбогдож чадсангүй. Дахин оролдоно уу.');
  await expect(page.getByLabel('Туршилтын түлхүүр')).toHaveValue('');
});

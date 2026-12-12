import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { App } from '../src/App';

const ok=(data:unknown)=>new Response(JSON.stringify({success:true,data,error:null}));
const user={id:'a',label:'Туяа'};
function connection() { return vi.fn().mockResolvedValueOnce(ok(user)).mockResolvedValueOnce(ok({owner_id:'a',color:'amber'})); }
async function connect() {
  const actions=userEvent.setup();
  await actions.type(screen.getByLabelText('Туршилтын түлхүүр'),'temporary-credential');
  await actions.click(screen.getByRole('button',{name:'Холбогдох'}));
  await screen.findByText('Туяа');
  return actions;
}

test('empty credentials do not trigger a network request',async()=>{
  const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);render(<App/>);
  await userEvent.click(screen.getByRole('button',{name:'Холбогдох'}));
  expect(screen.getByRole('alert')).toHaveTextContent('Түлхүүрээ оруулна уу');
  expect(fetcher).not.toHaveBeenCalled();
});

test('connect, save and confirmed logout reflect server state without persistence',async()=>{
  const fetcher=connection().mockResolvedValueOnce(ok({owner_id:'a',color:'green'})).mockResolvedValueOnce(new Response(null,{status:204}));
  vi.stubGlobal('fetch',fetcher);render(<App/>);const actions=await connect();
  await actions.selectOptions(screen.getByLabelText('Өнгө'),'green');
  await actions.click(screen.getByRole('button',{name:'Хадгалах'}));
  expect(await screen.findByText('Хадгалсан өнгө: Ногоон')).toBeInTheDocument();
  await actions.click(screen.getByRole('button',{name:'Салах'}));
  expect(await screen.findByLabelText('Туршилтын түлхүүр')).toHaveValue('');
  expect(screen.getByRole('status')).toHaveTextContent('Түлхүүр сервер дээр хүчингүй болсон');
  expect(localStorage.length).toBe(0);expect(sessionStorage.length).toBe(0);
  expect(document.cookie).toBe('');expect(document.body.textContent).not.toContain('temporary-credential');
});

test('a failed connection clears credential entry and shows a safe error',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new TypeError('private diagnostic')));render(<App/>);
  await userEvent.type(screen.getByLabelText('Туршилтын түлхүүр'),'temporary-credential');
  await userEvent.click(screen.getByRole('button',{name:'Холбогдох'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Холбогдож чадсангүй');
  expect(screen.getByLabelText('Туршилтын түлхүүр')).toHaveValue('');
  expect(document.body.textContent).not.toContain('private diagnostic');
});

test('an expired token during save closes the client session',async()=>{
  vi.stubGlobal('fetch',connection().mockResolvedValueOnce(new Response(null,{status:401})));render(<App/>);const actions=await connect();
  await actions.click(screen.getByRole('button',{name:'Хадгалах'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Түлхүүр хүчингүй');
  expect(screen.getByLabelText('Туршилтын түлхүүр')).toHaveValue('');
});

test('failed revocation forgets the client token and states the server uncertainty',async()=>{
  vi.stubGlobal('fetch',connection().mockRejectedValueOnce(new TypeError('offline')));render(<App/>);const actions=await connect();
  await actions.click(screen.getByRole('button',{name:'Салах'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Сервер дээр хүчингүй болгосныг батлаагүй');
  expect(screen.getByLabelText('Туршилтын түлхүүр')).toHaveValue('');
});

test('a server save failure retains the session and last saved preference',async()=>{
  vi.stubGlobal('fetch',connection().mockResolvedValueOnce(new Response(null,{status:503})));render(<App/>);const actions=await connect();
  await actions.selectOptions(screen.getByLabelText('Өнгө'),'blue');
  await actions.click(screen.getByRole('button',{name:'Хадгалах'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Хүсэлт амжилтгүй');
  expect(screen.getByText('Хадгалсан өнгө: Хув')).toBeInTheDocument();
});

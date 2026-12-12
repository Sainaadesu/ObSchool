import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { parseRoute, routeUrl, newSession, beginLoad, finishLoad } from './routes.mjs';
import './style.css';

type User = 'alice' | 'bob' | 'guest';
type ValidRoute = Exclude<ReturnType<typeof parseRoute>, {kind:'invalid'}>;
type Item = {id: number; owner: string; title: string; body: string};
type Data = {status: 200 | 401 | 404 | 503; item?: Item; rows?: readonly Item[]};
type View = {user: string; epoch: number; request: number; phase: string; data: Data | null; address?: string};

const ITEMS = Object.freeze([
  Object.freeze({ id: 1, owner: 'alice', title: 'Өрмийн заавар', body: 'Alice-ийн зохиомол агуулга' }),
  Object.freeze({ id: 2, owner: 'bob', title: 'Үдээсний заавар', body: 'Bob-ийн зохиомол агуулга' }),
]);

// UI fixture only: ALL synthetic records are in this client bundle. This is not auth.
async function loadFixture(user: User, route: ValidRoute): Promise<Data> {
  await new Promise(resolve => setTimeout(resolve, user === 'alice' ? 180 : 20));
  if (user === 'guest') return { status: 401 };
  const rows = ITEMS.filter(item => item.owner === user);
  if (route.kind === 'detail') {
    const item = rows.find(row => row.id === route.id);
    return item ? { status: 200, item } : { status: 404 };
  }
  return { status: 200, rows: rows.filter(row => row.title.includes(route.q)) };
}

function App() {
  const [address, setAddress] = useState(location.href);
  const [user, setUser] = useState<User>('alice');
  const store = useRef<View>(newSession({ epoch: 0 }, 'alice'));
  const [view, setView] = useState(store.current);
  const route = parseRoute(address);

  useEffect(() => {
    history.replaceState({}, '', location.href);
    const restore = () => setAddress(location.href);
    addEventListener('popstate', restore);
    return () => removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    const current = parseRoute(address);
    if (current.kind === 'invalid') return;
    const pending = { ...beginLoad(store.current), address };
    store.current = pending;
    setView(pending);
    let active = true;
    loadFixture(user, current).then(data => {
      if (!active) return;
      const next = finishLoad(store.current, pending.epoch, pending.request, data);
      store.current = next;
      setView(next);
    }).catch(() => {
      if (!active) return;
      const next = finishLoad(store.current, pending.epoch, pending.request, { status: 503 });
      store.current = next;
      setView(next);
    });
    return () => { active = false; };
  }, [address, user]);

  function navigate(next: ValidRoute) {
    const href = new URL(routeUrl(next), location.href).href;
    if (href === address) return;
    history.pushState({}, '', href);
    const cleared = beginLoad(store.current);
    store.current = cleared;
    setView(cleared);
    setAddress(location.href); // pushState does not dispatch popstate.
  }

  function link(event: React.MouseEvent<HTMLAnchorElement>, next: ValidRoute) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(next);
  }

  function changeUser(nextUser: string) {
    if (nextUser !== 'alice' && nextUser !== 'bob' && nextUser !== 'guest') return;
    const cleared = newSession(store.current, nextUser);
    store.current = cleared;
    setView(cleared);
    setUser(nextUser);
  }

  const data = view.data;
  let content;
  if (route.kind === 'invalid') content = <h2>URL буруу</h2>;
  else if (view.user !== user || view.address !== address || view.phase !== 'ready' || !data) content = <p role="status">Татаж байна…</p>;
  else if (data.status === 401) content = <h2>Нэвтрэх шаардлагатай (401)</h2>;
  else if (data.status === 404) content = <h2>Олдсонгүй (404)</h2>;
  else if (data.status !== 200) content = <h2>Түр unavailable (503)</h2>;
  else if (route.kind === 'detail') content = data.item ? <article><h2>{data.item.title}</h2><p>{data.item.body}</p></article> : <h2>Хариуны бүтэц буруу</h2>;
  else content = <><h2>Зөвшөөрсөн жагсаалт</h2>{data.rows?.length ? <ul>{data.rows.map(item =>
    <li key={item.id}><a href={routeUrl({ kind: 'detail', id: item.id, q: route.q })}
      onClick={event => link(event, { kind: 'detail', id: item.id, q: route.q })}>{item.title}</a></li>)}</ul> : <p>Шүүлтэд тохирох мөр алга.</p>}</>;

  return <main><h1>URL ба хэрэглэгчийн төлөв</h1>
    <p className="warning">Зөвхөн UI fixture. Alice/Bob сонгох нь нэвтрэх шалгалт биш; зохиомол бүх өгөгдөл client-д бий.</p>
    <label htmlFor="actor">Зохиомол хэрэглэгч</label>
    <select id="actor" value={user} onChange={event => changeUser(event.target.value)}>
      <option value="alice">Alice</option><option value="bob">Bob</option><option value="guest">Guest</option>
    </select>
    <nav><a href={routeUrl({ kind: 'list', q: '' })} onClick={event => link(event, { kind: 'list', q: '' })}>Жагсаалт</a></nav>
    <form key={route.kind === 'invalid' ? 'invalid' : route.q} onSubmit={event => {
      event.preventDefault();
      const q = new FormData(event.currentTarget).get('q');
      if (typeof q === 'string' && q.length <= 40) navigate({ kind: 'list', q });
    }}>
      <label htmlFor="query">Нэрээр шүүх</label><input id="query" name="q" maxLength={40} defaultValue={route.kind === 'invalid' ? '' : route.q} />
      <button>Шүүх</button>
    </form>
    <section aria-live="polite">{content}</section>
    <p>Refresh нь URL-ээ хадгална; зохиомол actor Alice болж дахин эхэлнэ. Бодит app session-ээ server-ээс дахин батална.</p>
  </main>;
}

createRoot(document.getElementById('root')!).render(<App />);

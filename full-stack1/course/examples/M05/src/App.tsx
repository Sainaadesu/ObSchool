import { useEffect, useRef } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { PropsLab } from './PropsLab';
import { SnapshotLab } from './SnapshotLab';
import { EditLab, FormLab } from './FormLab';
import { SharedLab } from './SharedLab';
import { FetchLab } from './FetchLab';
import { RoutingList, TaskDetail } from './RoutingLab';

const titles: Record<string, string> = {
  '/': 'M05-01 · Props ба JSX', '/snapshot': 'M05-02 · State snapshot',
  '/form': 'M05-03 · Controlled form', '/edit': 'M05-03 · Нэр засах',
  '/shared': 'M05-04 · Нэг state эзэмшигч', '/fetch': 'M05-05 · Effect ба хүсэлт',
  '/tasks': 'M05-06 · URL-тай ажлууд',
};

export function App() {
  const { pathname } = useLocation();
  const title = titles[pathname] ?? (pathname.startsWith('/tasks/') ? 'Ажлын дэлгэрэнгүй' : 'Хуудас олдсонгүй');
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { document.title = `${title} · React лаборатори`; headingRef.current?.focus(); }, [pathname, title]);
  return <><a href="#main">Үндсэн агуулгад очих</a>
    <nav aria-label="Лаборатори сонгох">{Object.entries(titles).map(([path, text]) => <NavLink key={path} to={path} end>{text}</NavLink>)}</nav>
    <main id="main"><h1 ref={headingRef} tabIndex={-1}>{title}</h1>
      <Routes>
        <Route path="/" element={<PropsLab />} /><Route path="/snapshot" element={<SnapshotLab />} />
        <Route path="/form" element={<FormLab />} /><Route path="/edit" element={<EditLab />} />
        <Route path="/shared" element={<SharedLab />} /><Route path="/fetch" element={<FetchLab />} />
        <Route path="/tasks" element={<RoutingList />} /><Route path="/tasks/:taskId" element={<TaskDetail />} />
        <Route path="*" element={<p>Ийм дэлгэц байхгүй. <Link to="/">Эхлэл рүү</Link></p>} />
      </Routes>
    </main><footer><p>Заасан жижиг жишээнүүд · Бүтэн P2 эсвэл суралцагчийн бие даасан шийдэл биш.</p></footer>
  </>;
}

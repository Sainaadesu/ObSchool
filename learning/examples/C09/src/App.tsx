import { useEffect, useState } from 'react';
import { ReadingForm } from './ReadingForm';
import { Search } from './Search';

export async function loadBooks(query: string): Promise<string[]> {
  const response = await fetch(`/books.json?q=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || !rows.every((row) => typeof row === 'string')) throw new Error('Буруу жагсаалт');
  return rows.filter((row) => row.includes(query));
}

export function App() {
  const [route, setRoute] = useState(location.hash);
  useEffect(() => {
    const changed = () => setRoute(location.hash);
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);
  return <main><h1>Унших жижиг жишээ</h1>
    <nav aria-label="Үндсэн"><a href="#add">Нэмэх</a> · <a href="#search">Хайх</a></nav>
    {route === '#search' ? <Search query="" load={loadBooks} /> : <ReadingForm heading="Өнөөдрийн ном" />}
  </main>;
}

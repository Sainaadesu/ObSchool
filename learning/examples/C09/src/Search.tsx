import { useEffect, useState } from 'react';
type Result = { phase: 'loading' } | { phase: 'error' } | { phase: 'ready'; rows: string[] };
type Loader = (query: string) => Promise<string[]>;
export function Search({ query, load }: { query: string; load: Loader }) {
  const [result, setResult] = useState<Result>({ phase: 'loading' });
  useEffect(() => {
    let active = true;
    setResult({ phase: 'loading' });
    load(query).then(
      (rows) => { if (active) setResult({ phase: 'ready', rows }); },
      () => { if (active) setResult({ phase: 'error' }); },
    );
    return () => { active = false; };
  }, [query, load]);
  if (result.phase === 'loading') return <p role="status">Татаж байна</p>;
  if (result.phase === 'error') return <p role="alert">Татаж чадсангүй</p>;
  return result.rows.length ? <ul>{result.rows.map((row, index) => <li key={index}>{row}</li>)}</ul> : <p>Ном алга</p>;
}

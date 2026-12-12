import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useSearchParams } from 'react-router';
import { z } from 'zod';
import { pageQuery, searchQuery } from './query-state';
import './style.css';

const taskSchema = z.object({ id: z.number().int().positive(), title: z.string(), done: z.boolean(), dueDate: z.iso.datetime().nullable() });
const pageSchema = z.object({ success: z.literal(true), data: z.array(taskSchema), error: z.null(),
  pagination: z.object({ offset: z.number().int().min(0), limit: z.number().int().positive(), total: z.number().int().min(0) }) });
type Page = z.infer<typeof pageSchema>;
type Load = { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; page: Page };

function App() {
  const [params, setParams] = useSearchParams({ limit: '2', offset: '0' });
  const search = params.get('q') ?? '';
  const [draft, setDraft] = useState(search);
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const query = params.toString();
  useEffect(() => { setDraft(search); }, [search]);
  useEffect(() => {
    const controller = new AbortController();
    setLoad({ status: 'loading' });
    async function read() {
      try {
        const response = await fetch(`/api/tasks?${query}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Жагсаалт ирсэнгүй (HTTP ${response.status}).`);
        const input: unknown = await response.json();
        const page = pageSchema.parse(input);
        if (!controller.signal.aborted) setLoad({ status: 'success', page });
      } catch (error) {
        if (!controller.signal.aborted) setLoad({ status: 'error', message: error instanceof z.ZodError
          ? 'Хариуны өгөгдөл хүлээсэн хэлбэртэй таарсангүй.' : error instanceof Error ? error.message : 'Алдаа гарлаа.' });
      }
    }
    void read();
    return () => controller.abort();
  }, [query]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setParams(searchQuery(params, draft));
  }
  function move(direction: -1 | 1) {
    if (load.status === 'success') setParams(pageQuery(params, load.page.pagination, direction));
  }
  return <main>
    <h1>Ажлын жагсаалт</h1>
    <p>Зөвхөн уншдаг сургалтын жижиг жишээ.</p>
    <form onSubmit={submit}>
      <label htmlFor="search">Ажлын нэрээр хайх</label>
      <input id="search" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={80} />
      <button type="submit">Хайх</button>
    </form>
    <section aria-live="polite" aria-busy={load.status === 'loading'}>
      {load.status === 'loading' && <p>Уншиж байна…</p>}
      {load.status === 'error' && <p role="alert">{load.message}</p>}
      {load.status === 'success' && <>
        <p>Нийт {load.page.pagination.total} ажил</p>
        {load.page.data.length === 0 ? <p>Тохирох ажил алга.</p> : <ul>{load.page.data.map((task) =>
          <li key={task.id}>{task.title} — {task.done ? 'Дууссан' : 'Дуусаагүй'}
            {task.dueDate && <time dateTime={task.dueDate}> · {new Date(task.dueDate).toLocaleString('mn-MN')}</time>}</li>)}</ul>}
        <nav aria-label="Жагсаалтын хуудас">
          <button disabled={load.page.pagination.offset === 0} onClick={() => move(-1)}>Өмнөх</button>
          <button disabled={load.page.pagination.offset + load.page.data.length >= load.page.pagination.total}
            onClick={() => move(1)}>Дараах</button>
        </nav>
      </>}
    </section>
  </main>;
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>);

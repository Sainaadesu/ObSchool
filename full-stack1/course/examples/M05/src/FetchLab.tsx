import { useEffect, useState } from 'react';
import { z } from 'zod';
import { TaskRow } from './PropsLab';
import type { Task } from './types';

const TaskListSchema = z.array(z.object({
  id: z.number().int().positive(), title: z.string().trim().min(1).max(80), done: z.boolean(),
}));

export async function loadTasks(url: string, signal: AbortSignal): Promise<readonly Task[]> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload: unknown = await response.json();
  const parsed = TaskListSchema.safeParse(payload);
  if (!parsed.success) throw new Error('Ажлын өгөгдлийн хэлбэр буруу байна.');
  if (new Set(parsed.data.map((task) => task.id)).size !== parsed.data.length) {
    throw new Error('Ажлын ID давхардсан байна.');
  }
  return parsed.data;
}

export type LoadState = { url: string } & (
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; tasks: readonly Task[] }
);

export function useTasks(url: string): LoadState {
  const [state, setState] = useState<LoadState>({ url, status: 'loading' });
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState({ url, status: 'loading' });
    loadTasks(url, controller.signal).then((tasks) => {
      if (active) setState({ url, status: 'success', tasks });
    }).catch((error: unknown) => {
      if (active && !controller.signal.aborted) {
        setState({ url, status: 'error', message: error instanceof Error ? error.message : 'Хүсэлт амжилтгүй.' });
      }
    });
    return () => { active = false; controller.abort(); };
  }, [url]);
  return state.url === url ? state : { url, status: 'loading' };
}

export function TaskResult({ state }: { state: LoadState }) {
  if (state.status === 'loading') return <p role="status">Уншиж байна…</p>;
  if (state.status === 'error') return <p role="alert">{state.message}</p>;
  return state.tasks.length === 0 ? <p>Одоогоор ажил алга.</p> : <ul>{state.tasks.map((task) => <TaskRow key={task.id} task={task} />)}</ul>;
}

export function FetchLab() {
  const [choice, setChoice] = useState('a');
  const state = useTasks(`/fixtures/tasks-${choice}.json`);
  return <section><h2>Локал хүсэлтийн төлөв</h2>
    <label htmlFor="fixture-choice">Жишээ хариу</label>
    <select id="fixture-choice" value={choice} onChange={(event) => setChoice(event.target.value)}>
      <option value="a">Хоёр ажил</option><option value="empty">Хоосон</option>
      <option value="error">500 алдаа</option><option value="invalid">Буруу өгөгдөл</option>
      <option value="slow">Удаан хариу</option>
    </select>
    <TaskResult state={state} />
  </section>;
}

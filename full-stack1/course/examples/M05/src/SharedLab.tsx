import { useReducer, type ReactNode } from 'react';
import { sampleTasks, type Task } from './types';

export type TaskAction = { type: 'toggled'; id: number } | { type: 'reset' };
export function taskReducer(tasks: readonly Task[], action: TaskAction): readonly Task[] {
  switch (action.type) {
    case 'toggled': return tasks.map((task) => task.id === action.id ? { ...task, done: !task.done } : task);
    case 'reset': return sampleTasks;
  }
}

export function useTaskBoard(initialTasks: readonly Task[]) {
  const [tasks, dispatch] = useReducer(taskReducer, initialTasks);
  return { tasks, dispatch };
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="panel"><h2>{title}</h2>{children}</section>;
}

function Summary({ tasks }: { tasks: readonly Task[] }) {
  return <p role="status">Дууссан: {tasks.filter((task) => task.done).length} / {tasks.length}</p>;
}

function Checklist({ tasks, onToggle }: { tasks: readonly Task[]; onToggle: (id: number) => void }) {
  return <ul>{tasks.map((task) => <li key={task.id}><label>
    <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />{task.title}
  </label></li>)}</ul>;
}

export function SharedLab() {
  const { tasks, dispatch } = useTaskBoard(sampleTasks);
  return <div className="columns">
    <Panel title="Нэг эзэмшигч"><Checklist tasks={tasks} onToggle={(id) => dispatch({ type: 'toggled', id })} /></Panel>
    <Panel title="Нэг өгөгдлөөс тоолох"><Summary tasks={tasks} /><button onClick={() => dispatch({ type: 'reset' })}>Эхлэх төлөв</button></Panel>
  </div>;
}

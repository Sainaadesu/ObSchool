import { useState } from 'react';
import { TaskForm } from './TaskForm';
import { sampleTasks, type Task } from './types';

export function FormLab({ initialTasks = sampleTasks }: { initialTasks?: readonly Task[] }) {
  const [tasks, setTasks] = useState<readonly Task[]>(initialTasks);
  const openCount = tasks.filter((task) => !task.done).length;
  function add(title: string) {
    setTasks((previous) => [...previous, {
      id: Math.max(0, ...previous.map((task) => task.id)) + 1, title, done: false,
    }]);
  }
  return <section><h2>Ажил нэмэх</h2>
    <TaskForm onSave={add} />
    <p role="status">Дуусаагүй: {openCount}</p>
    {tasks.length === 0 ? <p>Одоогоор ажил алга.</p> : <ul>{tasks.map((task) => <li key={task.id}>
      <label><input type="checkbox" checked={task.done} onChange={() => setTasks((previous) => previous.map(
        (item) => item.id === task.id ? { ...item, done: !item.done } : item,
      ))} />{task.title}</label>
    </li>)}</ul>}
    <p>Refresh эсвэл энэ лабораториос гарахад demo state дахин эхэлнэ.</p>
  </section>;
}

export function EditLab() {
  const [task, setTask] = useState<Task>(sampleTasks[0]);
  return <section><h2>Нэг ажлын нэр засах</h2><p role="status">Одоогийн нэр: {task.title}</p>
    <TaskForm initialTitle={task.title} submitLabel="Хадгалах" clearAfterSave={false}
      onSave={(title) => setTask((previous) => ({ ...previous, title }))} />
  </section>;
}

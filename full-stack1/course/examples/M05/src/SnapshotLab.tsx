import { useState } from 'react';
import { sampleTasks, type Task } from './types';

export function SnapshotLab() {
  const [count, setCount] = useState(0);
  const [task, setTask] = useState<Task>(sampleTasks[0]);
  function addThree() {
    setCount((previous) => previous + 1);
    setCount((previous) => previous + 1);
    setCount((previous) => previous + 1);
  }
  return <section><h2>Нэг event-ийн шинэчлэлтийн дараалал</h2>
    <p role="status">Тоолуур: {count}</p>
    <button onClick={addThree}>+3</button>
    <button onClick={() => setCount(0)}>Тэглэх</button>
    <p>{task.title}: {task.done ? 'Дууссан' : 'Дуусаагүй'}</p>
    <button onClick={() => setTask((previous) => ({ ...previous, done: !previous.done }))}>Төлөв солих</button>
  </section>;
}

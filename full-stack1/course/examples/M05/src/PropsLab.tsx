import { sampleTasks, type Task } from './types';

export function TaskRow({ task }: { task: Task }) {
  return <li><span>{task.title}</span> — <strong>{task.done ? 'Дууссан' : 'Дуусаагүй'}</strong></li>;
}

export function PropsLab() {
  return <section><h2>Өнөөдрийн ажлууд</h2>
    <ul>{sampleTasks.map((task) => <TaskRow key={task.id} task={task} />)}</ul>
    <p>Энэ дэлгэц зөвхөн props-оос зурна; засах үйлдэл хараахан байхгүй.</p>
  </section>;
}

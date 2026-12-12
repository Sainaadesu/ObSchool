import { Link, useParams, useSearchParams } from 'react-router';
import { sampleTasks } from './types';

export function RoutingList() {
  const [params, setParams] = useSearchParams();
  const openOnly = params.get('show') === 'open';
  const visible = sampleTasks.filter((task) => !openOnly || !task.done);
  return <section><h2>URL-тай жагсаалт</h2>
    <label><input type="checkbox" checked={openOnly} onChange={(event) => setParams({ show: event.target.checked ? 'open' : 'all' })} />Зөвхөн дуусаагүй</label>
    <ul>{visible.map((task) => <li key={task.id}><Link to={`/tasks/${task.id}`}>{task.title}</Link></li>)}</ul>
  </section>;
}

export function TaskDetail() {
  const { taskId } = useParams();
  const task = sampleTasks.find((item) => String(item.id) === taskId);
  if (!task) return <section><h2>Ажил олдсонгүй</h2><Link to="/tasks">Жагсаалт руу</Link></section>;
  return <section><h2>{task.title}</h2><p>Төлөв: {task.done ? 'Дууссан' : 'Дуусаагүй'}</p>
    <Link to="/tasks">Жагсаалт руу</Link></section>;
}

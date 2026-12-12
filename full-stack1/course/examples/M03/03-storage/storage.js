export const STORAGE_KEY = 'm03.demo.tasks.v1';

export function isTaskList(value) {
  if (!Array.isArray(value)) return false;
  const validItems = value.every((task) => task !== null && typeof task === 'object'
    && Number.isSafeInteger(task.id) && task.id > 0
    && typeof task.title === 'string' && task.title.trim().length > 0 && task.title.length <= 80
    && typeof task.done === 'boolean');
  return validItems && new Set(value.map((task) => task.id)).size === value.length;
}

export function loadTasks(providedStorage) {
  let raw;
  try {
    const storage = providedStorage ?? window.localStorage;
    raw = storage.getItem(STORAGE_KEY);
  } catch (error) {
    console.error('Storage read failed:', error);
    return { status: 'unavailable', tasks: [] };
  }
  if (raw === null) return { status: 'empty', tasks: [] };
  try {
    const tasks = JSON.parse(raw);
    if (!isTaskList(tasks)) return { status: 'invalid', tasks: [] };
    return { status: 'ready', tasks };
  } catch (error) {
    console.error('Storage JSON invalid:', error);
    return { status: 'invalid', tasks: [] };
  }
}

export function saveTasks(tasks, providedStorage) {
  if (!isTaskList(tasks)) return { ok: false, reason: 'invalid' };
  try {
    const storage = providedStorage ?? window.localStorage;
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return { ok: true };
  } catch (error) {
    console.error('Storage write failed:', error);
    return { ok: false, reason: 'unavailable' };
  }
}

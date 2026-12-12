import { isTaskList } from '../03-storage/storage.js';
const form = document.querySelector('#search');
const status = document.querySelector('#status');
const list = document.querySelector('#results');
let controller;
let newestRequest = 0;

async function search(query, mode) {
  const requestId = ++newestRequest;
  controller?.abort();
  const currentController = new AbortController();
  controller = currentController;
  const endpoint = mode === 'offline' ? '/api/disconnect' : '/api/tasks';
  const url = new URL(endpoint, window.location.origin);
  url.searchParams.set('q', query);
  url.searchParams.set('mode', mode);
  status.textContent = 'Уншиж байна';
  list.setAttribute('aria-busy', 'true');
  list.replaceChildren();
  try {
    const response = await fetch(url, { signal: currentController.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const tasks = await response.json();
    if (!isTaskList(tasks)) throw new Error('Хариуны өгөгдлийн хэлбэр буруу');
    if (requestId !== newestRequest) return;
    list.replaceChildren(...tasks.map((task) => {
      const item = document.createElement('li');
      item.textContent = task.title;
      return item;
    }));
    status.textContent = tasks.length === 0 ? 'Илэрц алга' : `${tasks.length} илэрц`;
  } catch (error) {
    if (requestId !== newestRequest) return;
    if (error.name === 'AbortError') status.textContent = 'Цуцаллаа';
    else {
      console.error('Fixture fetch:', error);
      status.textContent = `Уншиж чадсангүй: ${error.message}`;
    }
  } finally {
    if (requestId === newestRequest) list.setAttribute('aria-busy', 'false');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  search(document.querySelector('#query').value.trim(), document.querySelector('#mode').value);
});
document.querySelector('#cancel').addEventListener('click', () => {
  newestRequest += 1;
  controller?.abort();
  status.textContent = 'Цуцаллаа';
  list.setAttribute('aria-busy', 'false');
});

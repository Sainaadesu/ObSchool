let csrf = '';
let authenticated = false;
let busy = false;
const message = document.querySelector('#message');
const taskList = document.querySelector('#tasks');

function setBusy(value) {
  busy = value;
  for (const button of document.querySelectorAll('button')) button.disabled = value;
  if (!authenticated) {
    document.querySelector('#logout').disabled = true;
    document.querySelector('#task-form button').disabled = true;
  }
}

async function api(path, method = 'GET', body) {
  const response = await fetch(path, { method, credentials: 'same-origin', cache: 'no-store',
    headers: { Accept: 'application/json', ...(method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }) },
    body: body === undefined ? undefined : JSON.stringify(body) });
  const payload = response.status === 204 ? undefined : await response.json();
  if (!response.ok) throw new Error(payload?.error?.message ?? 'Хүсэлт амжилтгүй.');
  if (payload?.data?.csrfToken) csrf = payload.data.csrfToken;
  return payload?.data;
}

async function refreshTasks() {
  const tasks = await api('/api/tasks');
  taskList.replaceChildren(...tasks.map((task) => {
    const item = document.createElement('li');
    item.textContent = `${task.title} — ${task.done ? 'Дууссан' : 'Дуусаагүй'}`;
    return item;
  }));
}

async function run(action) {
  if (busy) return;
  setBusy(true);
  try { await action(); }
  catch (error) { message.textContent = error instanceof Error ? error.message : 'Хүсэлт амжилтгүй.'; }
  finally { setBusy(false); }
}

document.querySelector('#register-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const input = Object.fromEntries(new FormData(form));
  run(async () => { const result = await api('/api/auth/register', 'POST', input); form.reset(); message.textContent = result.message; });
});

document.querySelector('#login-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const input = Object.fromEntries(new FormData(form));
  run(async () => {
    await api('/api/auth/login', 'POST', input); authenticated = true; form.reset();
    await refreshTasks(); message.textContent = 'Нэвтэрлээ.';
  });
});

document.querySelector('#task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  run(async () => { await api('/api/tasks', 'POST', Object.fromEntries(new FormData(form))); form.reset(); await refreshTasks(); message.textContent = 'Demo ажил үүслээ.'; });
});

document.querySelector('#logout').addEventListener('click', () => run(async () => {
  await api('/api/auth/logout', 'POST', {}); authenticated = false; csrf = ''; taskList.replaceChildren();
  await api('/api/csrf'); message.textContent = 'Гарлаа. Хуучин session хүчингүй.';
}));

run(async () => {
  await api('/api/csrf');
  message.textContent = 'Demo бүртгэл эсвэл нэвтрэлтийг туршина уу.';
});

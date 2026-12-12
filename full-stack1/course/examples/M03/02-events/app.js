let tasks = [
  { id: 1, title: 'DOM давтах', done: false },
  { id: 2, title: 'HTTP тайлбарлах', done: true },
];
const form = document.querySelector('#name-form');
const input = document.querySelector('#name');
const error = document.querySelector('#name-error');
const preview = document.querySelector('#preview');
const list = document.querySelector('#tasks');

function render() {
  list.replaceChildren(...tasks.map((task) => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = task.id;
    button.setAttribute('aria-pressed', String(task.done));
    const label = document.createElement('span');
    label.textContent = `${task.title}: ${task.done ? 'дууссан' : 'хийгдээгүй'}`;
    button.append(label);
    row.append(button);
    return row;
  }));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = input.value.trim();
  if (name.length === 0 || name.length > 80) {
    error.textContent = '1–80 урттай нэр бичнэ үү.';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  error.textContent = '';
  input.removeAttribute('aria-invalid');
  preview.textContent = `Шалгасан нэр: ${name}`;
});

list.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('button[data-id]');
  if (!button || !list.contains(button)) return;
  const id = Number(button.dataset.id);
  tasks = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
  render();
  [...list.querySelectorAll('button')].find((item) => Number(item.dataset.id) === id)?.focus();
});

render();

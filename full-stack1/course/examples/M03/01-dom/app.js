const tasks = [
  { id: 1, title: 'DOM давтах', done: false },
  { id: 2, title: '<strong>HTML биш текст</strong>', done: true },
];
const list = document.querySelector('#tasks');
const summary = document.querySelector('#summary');

function render(items) {
  const rows = items.map((task) => {
    const row = document.createElement('li');
    row.dataset.id = task.id;
    row.textContent = `${task.done ? '✓' : '○'} ${task.title}`;
    return row;
  });
  list.replaceChildren(...rows);
  summary.textContent = `Нийт ${items.length} ажил`;
}

document.querySelector('#redraw').addEventListener('click', () => render(tasks));
render(tasks);

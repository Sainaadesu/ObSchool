import { parseBooks } from './parse.mjs';
const form = document.querySelector('#book-form');
const input = document.querySelector('#title');
const list = document.querySelector('#books');
const status = document.querySelector('#status');
const load = document.querySelector('#load');
let books = [];
function render() {
  list.replaceChildren(...books.map((book) => {
    const li = document.createElement('li');
    li.textContent = book.title;
    return li;
  }));
  status.textContent = books.length ? `${books.length} ном байна.` : 'Одоогоор ном байхгүй.';
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!input.value.trim()) { input.setCustomValidity('Номын нэр оруулна уу.'); input.reportValidity(); return; }
  books = [...books, { title: input.value.trim() }];
  input.value = '';
  render();
  input.focus();
});
input.addEventListener('input', () => input.setCustomValidity(''));
load.addEventListener('click', async () => {
  status.textContent = 'Татаж байна…';
  load.disabled = true;
  try {
    const mode = new URLSearchParams(location.search).get('mode');
    const filename = ({ empty: 'empty.json', invalid: 'invalid.json', error: 'missing.json' })[mode] ?? 'books.json';
    const response = await fetch(filename);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    books = parseBooks(await response.json());
    render();
  } catch (error) {
    status.textContent = `Таталт амжилтгүй: ${error.message}. Дахин оролдоно уу.`;
  } finally { load.disabled = false; }
});

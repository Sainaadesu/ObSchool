import { loadTasks, saveTasks, STORAGE_KEY } from './storage.js';
const status = document.querySelector('#status');
const data = document.querySelector('#data');
const save = document.querySelector('#save');
const messages = {
  empty: 'Хадгалсан өгөгдөл алга.',
  ready: 'Уншлаа.',
  invalid: 'Хадгалалт эвдэрсэн. Эх утгыг өөрчлөөгүй; шалгаад энэ жишээний key-г цэвэрлэж болно.',
  unavailable: 'Хадгалалт боломжгүй. Хуудас ажиллах ч refresh-д өгөгдөл үлдэхгүй.',
};
function show() {
  const result = loadTasks();
  status.textContent = messages[result.status];
  data.textContent = JSON.stringify(result.tasks, null, 2);
  save.disabled = result.status === 'invalid';
}
save.addEventListener('click', () => {
  const result = saveTasks([{ id: 1, title: 'DOM давтах', done: false }]);
  if (result.ok) show();
  else status.textContent = 'Хадгалж чадсангүй; амжилттай гэж үзэхгүй.';
});
document.querySelector('#load').addEventListener('click', show);
document.querySelector('#reset').addEventListener('click', () => {
  try { window.localStorage.removeItem(STORAGE_KEY); show(); }
  catch (error) { console.error(error); status.textContent = messages.unavailable; }
});
show();

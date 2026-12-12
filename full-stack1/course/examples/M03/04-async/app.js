import { delayedTitle } from './async-core.js';
const button = document.querySelector('#run');
const status = document.querySelector('#status');
const trace = document.querySelector('#trace');
button.addEventListener('click', async () => {
  const fail = document.querySelector('#fail').checked;
  button.disabled = true;
  status.textContent = 'Хүлээж байна';
  trace.textContent = '';
  const log = (line) => { trace.textContent += `${line}\n`; };
  log('A: synchronous');
  setTimeout(() => log('D: timer task'), 0);
  Promise.resolve().then(() => log('C: promise microtask'));
  log('B: synchronous');
  try {
    const title = await delayedTitle(fail);
    status.textContent = `Ирлээ: ${title}`;
  } catch (error) {
    console.error('delayedTitle:', error);
    status.textContent = `Алдаа: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});

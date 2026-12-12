const KEY = 'm03.demo.goal.v1';
const form = document.querySelector('#goal-form');
const input = document.querySelector('#goal');
const error = document.querySelector('#goal-error');
const saved = document.querySelector('#saved-goal');
try { saved.textContent = localStorage.getItem(KEY) ?? 'Зорилго алга'; }
catch (cause) { console.error(cause); error.textContent = 'Хадгалалт унших боломжгүй'; }
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const goal = input.value.trim();
  if (goal.length === 0 || goal.length > 80) {
    error.textContent = '1–80 урттай зорилго бичнэ үү.';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  try {
    localStorage.setItem(KEY, goal);
    error.textContent = '';
    input.removeAttribute('aria-invalid');
    saved.textContent = goal;
  } catch (cause) { console.error(cause); error.textContent = 'Хадгалж чадсангүй'; }
});

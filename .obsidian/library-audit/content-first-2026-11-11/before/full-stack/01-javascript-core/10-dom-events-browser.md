# 10 — DOM, events, form ба browser storage

> Browser HTML-ийг **DOM** нэртэй объектын мод болгоно. JavaScript тэр модоос элемент сонгож, event сонсож, хуудасны төлөвийг шинэчилдэг.

## 🎯 Зорилго

- DOM-оос элемент аюулгүй сонгох, өөрчлөх
- Event listener нэмэх, bubbling ба delegation-ийг ойлгох
- Form submit-ийг боловсруулах, оролтыг шалгах
- `textContent` ба `innerHTML`-ийн аюулгүйн ялгааг мэдэх
- Listener цэвэрлэх шаардлагыг ойлгох
- `localStorage`-ийн зөв хэрэглээ, аюулгүй байдлын хязгаарыг мэдэх

> Энэ хичээлийг browser-т ажиллуулна. Node-д `document`, `window`, DOM байхгүй.

---

## 1. DOM гэж юу вэ?

HTML:

```html
<h1 id="title">Todo</h1>
<ul class="todo-list"></ul>
```

Browser үүнийг объектын мод болгон өгнө. JavaScript элемент сонгоно:

```javascript
const title = document.querySelector("#title");
const list = document.querySelector(".todo-list");

if (!title || !list) {
  throw new Error("Шаардлагатай DOM элемент олдсонгүй");
}

title.textContent = "Миний todo";
```

- `querySelector` эхний таарсан элементийг, байхгүй бол `null` буцаана.
- `querySelectorAll` нь бүх таарсан элементийн static `NodeList` буцаана.
- Script-ээ `</body>`-ийн өмнө байрлуулах эсвэл `<script type="module" src="app.js"></script>` хэрэглэ. Module script DOM parse болсны дараа ажиллана.

---

## 2. Элемент үүсгэж нэмэх

```javascript
function createTodoItem(todo) {
  const item = document.createElement("li");
  const text = document.createElement("span");
  const button = document.createElement("button");

  item.dataset.id = String(todo.id);
  text.textContent = todo.text;
  button.type = "button";
  button.textContent = "Устгах";
  button.dataset.action = "remove";

  item.append(text, button);
  return item;
}

list.append(createTodoItem({ id: 1, text: "DOM давтах" }));
```

`textContent` хэрэглэгчийн текстийг **текст хэвээр** оруулна. Харин дараах нь аюултай:

```javascript
// ❌ Хэрэглэгчийн утгыг HTML болгон тайлж, XSS үүсгэж болно.
list.innerHTML += `<li>${userInput}</li>`;
```

`innerHTML`-ийг зөвхөн бүрэн итгэлтэй, хянасан markup-д хэрэглэ. Гаднаас ирсэн эсвэл хэрэглэгчийн өгөгдөлд `textContent`, `createElement`, `append` сонго.

---

## 3. Event listener

```javascript
const button = document.querySelector("#save-button");

function handleSave() {
  console.log("Хадгаллаа");
}

button?.addEventListener("click", handleSave);
```

Event объект юу болсныг хэлнэ:

```javascript
button?.addEventListener("click", (event) => {
  console.log(event.type);          // "click"
  console.log(event.currentTarget); // listener тавьсан button
  console.log(event.target);        // яг дарсан хамгийн дотор элемент
});
```

Event ихэнхдээ хүүхэд элементээс эцэг рүү **bubble** хийнэ. Үүнийг ашиглан олон item-д нэг listener тавьж болно.

### Event delegation

```javascript
list.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const removeButton = event.target.closest("button[data-action='remove']");
  if (!removeButton || !list.contains(removeButton)) return;

  const item = removeButton.closest("li[data-id]");
  if (!item) return;

  removeTodo(item.dataset.id);
});
```

Ингэснээр дараа нь нэмэгдсэн item бүрд тусдаа listener хэрэггүй.

---

## 4. Form submit-ийг зөв боловсруулах

```html
<form id="todo-form">
  <label for="todo-text">Шинэ todo</label>
  <input id="todo-text" name="text" required maxlength="100" />
  <button type="submit">Нэмэх</button>
  <p id="form-error" role="alert"></p>
</form>
```

```javascript
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-text");
const errorText = document.querySelector("#form-error");

form?.addEventListener("submit", (event) => {
  event.preventDefault(); // demo-д browser-ийн default navigation-ийг зогсооно

  const text = input?.value.trim() ?? "";
  if (text.length === 0) {
    if (errorText) errorText.textContent = "Todo хоосон байж болохгүй.";
    input?.focus();
    return;
  }

  if (errorText) errorText.textContent = "";
  addTodo(text);
  form.reset();
  input?.focus();
});
```

`click` listener-ийг зөвхөн submit button дээр тавихгүй. Form-ийг Enter-ээр илгээх, assistive technology ашиглах зэрэг бүх замыг барихын тулд form-ийн **`submit` event**-ийг сонс.

Frontend validation нь хэрэглэгчид хурдан feedback өгнө. Backend API руу илгээх өгөгдлийг сервер дээр **заавал дахин validate** хийнэ.

---

## 5. Listener-ээ цэвэрлэх

Нэг удаагийн жижиг хуудсанд listener хуудас хаагдахад хамт арилна. Харин component дахин mount болох, modal олон удаа нээгдэх, урт настай объект сонсох үед хуучин listener үлдвэл давхар ажиллах, санах ой барих эрсдэлтэй.

```javascript
const controller = new AbortController();

window.addEventListener("resize", handleResize, {
  signal: controller.signal,
});

// Component/modal устах үед бүх холбоотой listener-ийг цэвэрлэнэ.
controller.abort();
```

Эсвэл ижил function reference-ээр:

```javascript
window.addEventListener("resize", handleResize);
window.removeEventListener("resize", handleResize);
```

Anonymous функцийг дараа нь яг ижил reference-ээр remove хийх боломжгүйг сана.

---

## 6. Browser storage-ийн хил

`localStorage` нь тухайн origin-д жижиг хэмжээний **string** өгөгдөл browser-т хадгална; browser хаасан ч үлдэнэ. `sessionStorage` нь tab/session дуусахад арилна.

```javascript
const STORAGE_KEY = "learning.todos.v1";

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return [];

  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    console.warn("Хадгалсан todo JSON эвдэрсэн байна");
    return [];
  }
}
```

Storage-ийн хязгаар:

- Зөвхөн browser/client талд байна; server-ийн database биш.
- Sync API тул том өгөгдөлд тохирохгүй.
- Хэрэглэгч storage-оо өөрчилж/устгаж чадна; үнэний эх сурвалж гэж итгэхгүй.
- Нэг origin-ийн JavaScript уншиж чадна. **Нууц, password, auth token-ийг `localStorage`/`sessionStorage`-д хадгалахгүй.** Auth-ийг Module 07-д secure, HttpOnly cookie зэрэг server-controlled аргачлалаар үзнэ.

---

## 7. Дадлага — жижиг todo page

Төлөвийг шууд mutate хийхгүй, шинэ массив үүсгээд нэг `render()` функцээр DOM-оо шинэчил:

```javascript
let todos = loadTodos();

function render() {
  list.replaceChildren(...todos.map(createTodoItem));
}

function addTodo(text) {
  todos = [...todos, { id: crypto.randomUUID(), text, done: false }];
  saveTodos(todos);
  render();
}

function removeTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos(todos);
  render();
}

render();
```

> `dataset.id` нь string тул энэ жишээнд ID-г `Number(...)` болгохгүй. Нэг төрлийн ID-г төгсгөл хүртэл баримтал.

Browser DevTools-оор:

1. Elements табт DOM өөрчлөгдөж байгааг хар.
2. Console-д error байгаа эсэхийг шалга.
3. Application → Local Storage хэсгээс JSON-оо хар.
4. Хуудсаа refresh хийгээд todo хэвээр байгааг баталгаажуул.

---

## 📝 Дүгнэлт

- DOM нь HTML-ийн объектын мод; `querySelector` байхгүй үед `null` буцааж болно.
- `createElement` + `textContent` нь хэрэглэгчийн текстийг аюулгүй харуулна; итгэлгүй утгыг `innerHTML`-д бүү хий.
- Form дээр button click бус `submit` event сонс.
- Event delegation нь динамик жагсаалтад нэг listener ашиглана.
- Урт настай listener-ийг `removeEventListener` эсвэл `AbortController`-оор цэвэрлэ.
- Browser storage нь жижиг, нууц биш client state-д; server database, auth secret-ийн орлуулга биш.

Албан ёсны лавлагаа: [MDN DOM scripting](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/DOM_scripting), [MDN events](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events), [MDN Web Storage](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API).

---

## ✅ Дасгал

1. HTML form, list, дээрх JavaScript-ийг нэгтгэн todo page бүтээ.
2. Todo бүрд “дууссан” checkbox нэм; `map`-аар шинэ массив үүсгэж төлөв шинэчил.
3. Хоосон болон 100-аас урт текстийг ойлгомжтой мессежээр хоригло.
4. Todo текстэнд `<img src=x onerror=alert(1)>` гэж бичээд код болгон ажиллахгүй, энгийн текст харагдаж байгааг баталгаажуул.
5. `localStorage`-ийн JSON-г санаатай эвдээд хуудас crash хийхгүйг шалга.
6. Mouse ашиглахгүй form, checkbox, remove button бүрд хүрч ажиллуул.

---

➡️ Дараагийн модуль: [`../02-async-javascript/README.md`](../02-async-javascript/README.md)

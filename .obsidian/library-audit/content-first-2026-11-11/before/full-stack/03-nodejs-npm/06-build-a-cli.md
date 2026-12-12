# 06 — Дадлага: жижиг CLI хэрэгсэл бүтээх

> Онолыг практикт хувиргая. Энэ хичээлд сурсан бүхнээ (модуль, fs, async, npm) нэгтгэн **бодит ажилладаг** командын мөрийн todo програм бүтээнэ.

## 🎯 Зорилго

- Сурсан Node ойлголтуудыг нэгтгэх
- Командын мөрийн аргумент уншиж боловсруулах
- Файлд өгөгдөл хадгалах бодит программ бичих

---

## 1. Юу бүтээх вэ?

**Командын мөрийн todo жагсаалт.** Terminal-аас тушаал өгч ажиллана:

```bash
node todo.js add "Сүү худалдаж авах"
node todo.js list
node todo.js done 1
node todo.js remove 1
```

Даалгаврууд `todos.json` файлд хадгалагдана (программ хаагдсан ч үлдэнэ).

Энэ нь жижиг ч, **бодит** программ — backend-ийн олон зарчмыг агуулна: өгөгдөл хадгалах, CRUD үйлдэл, оролт боловсруулах.

---

## 2. Алхам 1 — Төсөл бэлдэх

```bash
mkdir todo-cli
cd todo-cli
npm init -y
npm pkg set type=module
```

Хоёр дахь команд `package.json`-д `"type": "module"`-ийг аюулгүй нэмнэ. Гол талбарууд:

```json
{
  "name": "todo-cli",
  "type": "module",
  "version": "1.0.0"
}
```

`todo.js` файл үүсгэ.

---

## 3. Алхам 2 — Командын мөрийн аргумент унших

`process.argv` нь командын мөрийн аргументуудыг массиваар өгнө:

```javascript
// todo.js
console.log(process.argv);
```

```bash
node todo.js add "Сүү авах"
```

Гаралт:
```
[
  '/path/to/node',      // [0] node-ийн зам
  '/path/to/todo.js',   // [1] скриптийн зам
  'add',                // [2] эхний аргумент
  'Сүү авах'            // [3] хоёр дахь
]
```

Эхний 2-г алгасаж, бидэнд хэрэгтэйг авна:

```javascript
const command = process.argv[2];      // "add", "list", "done"...
const argument = process.argv[3];     // "Сүү авах", "1"...
```

---

## 4. Алхам 3 — Өгөгдөл унших/хадгалах функцууд

```javascript
import fs from "node:fs/promises";

// todo.js хаанаас ажиллуулснаас үл хамааран файл нь todo.js-ийн хажууд байна.
const FILE = new URL("./todos.json", import.meta.url);

// Бүх todo унших (файл байхгүй бол хоосон массив)
async function loadTodos() {
  try {
    const data = await fs.readFile(FILE, "utf-8");
    const todos = JSON.parse(data);
    if (!Array.isArray(todos)) {
      throw new Error("todos.json массив байх ёстой");
    }
    return todos;
  } catch (error) {
    if (error.code === "ENOENT") return []; // зөвхөн файл байхгүй анхны ажиллалт
    throw error; // эвдэрсэн JSON, permission зэрэг бодит алдааг нуухгүй
  }
}

// Todo-г файлд хадгалах
async function saveTodos(todos) {
  await fs.writeFile(FILE, JSON.stringify(todos, null, 2));
}
```

> Зөвхөн `ENOENT` (“файл байхгүй”) үед хоосноос эхэлнэ. Бүх алдааг `[]` болгож нуувал эвдэрсэн JSON эсвэл permission алдааны дараа хуучин өгөгдлөө дарж бичих эрсдэлтэй.

---

## 5. Алхам 4 — Үйлдлүүдийг бичих

```javascript
// Шинэ todo нэмэх
async function addTodo(text) {
  const cleanText = text?.trim();
  if (!cleanText) {
    console.log("Todo-гийн текстийг оруулна уу.");
    return;
  }

  const todos = await loadTodos();
  const nextTodos = [
    ...todos,
    { id: Date.now(), text: cleanText, done: false },
  ];
  await saveTodos(nextTodos);
  console.log(`✅ Нэмлээ: "${cleanText}"`);
}

// Бүгдийг харуулах
async function listTodos() {
  const todos = await loadTodos();
  if (todos.length === 0) {
    console.log("Todo алга. 'add'-аар нэмээрэй.");
    return;
  }
  todos.forEach((todo, index) => {
    const status = todo.done ? "[x]" : "[ ]";
    console.log(`${index + 1}. ${status} ${todo.text}`);
  });
}

// Дууссан гэж тэмдэглэх
async function markDone(position) {
  const todos = await loadTodos();
  if (!Number.isInteger(position) || position < 1 || position > todos.length) {
    console.log("Тийм дугаартай todo алга.");
    return;
  }

  const targetIndex = position - 1;
  const todo = todos[targetIndex];
  const nextTodos = todos.map((item, index) =>
    index === targetIndex ? { ...item, done: true } : item
  );
  await saveTodos(nextTodos);
  console.log(`✅ Дууслаа: "${todo.text}"`);
}

// Устгах
async function removeTodo(position) {
  const todos = await loadTodos();
  if (!Number.isInteger(position) || position < 1 || position > todos.length) {
    console.log("Тийм дугаартай todo алга.");
    return;
  }

  const targetIndex = position - 1;
  const removed = todos[targetIndex];
  const nextTodos = todos.filter((_, index) => index !== targetIndex);
  await saveTodos(nextTodos);
  console.log(`🗑️ Устгалаа: "${removed.text}"`);
}
```

---

## 6. Алхам 5 — Командыг чиглүүлэх (router)

```javascript
async function main() {
  const command = process.argv[2];
  const argument = process.argv[3];

  switch (command) {
    case "add":
      await addTodo(argument);
      break;
    case "list":
      await listTodos();
      break;
    case "done":
      await markDone(Number(argument));
      break;
    case "remove":
      await removeTodo(Number(argument));
      break;
    default:
      console.log(`
Todo CLI — ашиглах заавар:
  node todo.js add "текст"   — шинэ todo нэмэх
  node todo.js list          — бүгдийг харах
  node todo.js done <дугаар> — дууссан гэж тэмдэглэх
  node todo.js remove <дугаар> — устгах
      `);
  }
}

try {
  await main();
} catch (error) {
  console.error("Todo өгөгдлийг боловсруулахад алдаа гарлаа:", error.message);
  process.exitCode = 1;
}
```

> `Number(argument)` нь текстийг тоо болгоно. Гэхдээ аргумент байхгүй бол `NaN`, `0`, бутархай, хасах тоо ирж болох тул `Number.isInteger(position)`, муж хоёрыг **заавал** шалгасан. Шалгалтгүй `splice(Number(undefined), 1)` нь эхний todo-г санамсаргүй устгаж чадна.

---

## 7. Бүтэн код

Дээрх code block-уудыг нэг `todo.js`-д дарааллаар нь нэгтгэнэ: import → `FILE` → `loadTodos`/`saveTodos` → үйлдлүүд → `main` ба хамгийн доорх `try/catch`. Нэр бүр нэг удаа зарлагдсан эсэхийг шалга.

Туршиж үз:

```bash
node todo.js add "Дасгал хийх"
node todo.js add "Ном унших"
node todo.js list
node todo.js done 1
node todo.js list
node todo.js remove 2
node todo.js list
```

---

## 8. Юу сурав? (эргэцүүлэл)

Энэ жижиг программд чи backend-ийн **гол зарчмуудыг** хэрэглэлээ:

- **CRUD** — Create (add), Read (list), Update (done), Delete (remove). Энэ нь олон CRUD backend-д давтагддаг суурь загвар.
- **Өгөгдөл байнга хадгалах** (persistence) — `todos.json` файлд. Дараа нь энэ нь **өгөгдлийн сан** болж хувирна.
- **Асинхрон файл үйлдэл** — `async/await` + `fs/promises`.
- **Оролт боловсруулах** — `process.argv`.
- **Жижиг функцэд хуваах** — унших, хадгалах, үйлдэл, команд чиглүүлэх үүргийг салгасан.

> 📌 Module 04-д бид яг ийм CRUD-ийг **HTTP API** болгож, файлын оронд **өгөгдлийн санд** хадгална. Өөрөөр хэлбэл энэ todo CLI бол ирээдүйн REST API-ийн жижигрүүлсэн загвар!

---

## 📝 Дүгнэлт

- `process.argv`-ээр командын мөрийн аргумент уншина ([2]-оос эхэл).
- Файл байхгүй `ENOENT` үед л хоосноос эхэл; эвдэрсэн JSON болон permission алдааг бүү нуу.
- `JSON.stringify`/`JSON.parse`-аар объектыг файлд хадгалж/уншина.
- **CRUD** (Create/Read/Update/Delete) нь олон backend-д хэрэглэгддэг үндсэн загвар.
- Энэ CLI бол ирээдүйн REST API-ийн жижиг загвар.

---

## ✅ Дасгал

1. Дээрх todo CLI-г бүрэн бичиж, бүх командыг туршиж үз.
2. **Сайжруулалт:** `clear` команд нэм — бүх todo-г устгана.
3. **Сайжруулалт:** `list`-д зөвхөн дуусаагүйг харуулах `pending` хувилбар нэм.
4. `done`, `remove`-ийг аргументгүй, `0`, `-1`, `abc`, хэт их дугаараар турш; аль нь ч todo устгахгүйг баталгаажуул.
5. **Бод:** Энэ программыг олон хэрэглэгч зэрэг ашиглавал ямар асуудал гарах вэ? (Заавар: нэг файл, зэрэг бичих.)

---

## 🎉 Модуль 03 дууслаа!

Чи одоо:
- ✅ Node.js гэж юу вэ, browser-ээс ялгааг ойлгосон
- ✅ Модулийн систем (CommonJS, ESM)
- ✅ npm, package.json, dependencies
- ✅ Суурь модулиуд (fs, path, os)
- ✅ Node дахь асинхрон, stream
- ✅ Бодит CLI программ бүтээсэн

Одоо **HTTP, REST API, Express** рүү орно. Дараагийн модуль энэ CLI-д үзсэн input, CRUD, persistence санааг request/response урсгалтай холбон бататгана.

---

➡️ Дараагийн модуль: [`../04-http-rest-express/README.md`](../04-http-rest-express/README.md)

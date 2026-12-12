# 04 — Node-ийн суурь модулиуд (fs, path, os ...)

> Node нь суулгах шаардлагагүй, дотроо бэлэн ирдэг модулиудтай. Эдгээрээр файл унших/бичих, замтай ажиллах зэрэг системийн үйлдлүүд хийнэ.

## 🎯 Зорилго

- Суурь (built-in) модулиудыг таних
- `fs`-ээр файл унших/бичих
- `path`-аар замтай зөв ажиллах
- `os`, `events` товч

---

## 1. Суурь модулиуд гэж юу вэ?

Node-д **дотроо суусан** (built-in / core) модулиуд байдаг — npm-ээр суулгах шаардлагагүй, зүгээр import хийгээд ашиглана:

| Модуль | Юунд |
|--------|------|
| `fs` | Файлтай ажиллах (file system) |
| `path` | Файлын зам боловсруулах |
| `os` | Үйлдлийн системийн мэдээлэл |
| `http` | HTTP сервер бүтээх (Express доороо ашигладаг) |
| `events` | Эвент ялгаруулагч (event emitter) |
| `crypto` | Шифрлэлт |
| `url` | URL боловсруулах |

ESM-д импортлох:
```javascript
import fs from "node:fs";
import path from "node:path";
```

> 💡 `node:` угтвар (жнь: `node:fs`) нь "энэ бол суурь модуль" гэдгийг тодорхой заана (зөвлөмж). `import fs from "fs"` ч ажиллана.

---

## 2. `fs` — файлтай ажиллах

`fs` (file system) нь файл унших, бичих, устгахад хэрэглэгдэнэ. Backend-д тохиргоо унших, лог бичих, файл хадгалахад чухал.

### Файл унших (асинхрон — зөвлөмж)

`fs/promises` нь Promise буцаадаг тул async/await-тэй цэвэрхэн ажиллана:

```javascript
import fs from "node:fs/promises";

async function readMyFile() {
  try {
    const content = await fs.readFile("data.txt", "utf-8");
    console.log(content);
  } catch (error) {
    console.log("Уншихад алдаа:", error.message);
  }
}
readMyFile();
```

> `"utf-8"` — текст кодчилол. Үүнгүй бол бинар (Buffer) буцаана. Текст файлд заавал өг.

### Файл бичих

```javascript
import fs from "node:fs/promises";

await fs.writeFile("output.txt", "Сайн уу, файл!");
// Файл байхгүй бол үүсгэнэ, байвал ДАРЖ бичнэ
```

### Файлд нэмж бичих

```javascript
await fs.appendFile("log.txt", "Шинэ мөр\n");  // төгсгөлд нэмнэ
```

### Бусад үйлдлүүд

```javascript
await fs.mkdir("new-folder");           // хавтас үүсгэх
await fs.readdir("./");                 // хавтас доторхыг жагсаах
await fs.unlink("file.txt");            // файл устгах
await fs.rename("old.txt", "new.txt");  // нэр өөрчлөх/зөөх
```

> ⚠️ `fs` нь синхрон хувилбартай ч (`fs.readFileSync`), backend-д **асинхрон** (`fs/promises`)-ийг ашигла — серверийг блоклохгүй (event loop-ийн хичээлийг сана).

---

## 3. JSON файлтай ажиллах (түгээмэл)

Тохиргоо, өгөгдлийг JSON файлд хадгалах нь элбэг:

```javascript
import fs from "node:fs/promises";

// JSON бичих
const user = { name: "Bat", age: 25 };
await fs.writeFile("user.json", JSON.stringify(user, null, 2));
// null, 2 → 2 хоосон зайгаар цэвэрхэн форматлана

// JSON унших
const data = await fs.readFile("user.json", "utf-8");
const parsed = JSON.parse(data);  // текст → объект
console.log(parsed.name);  // "Bat"
```

> `JSON.stringify(obj, null, 2)` — объектыг цэвэрхэн (2 зайтай) JSON текст болгоно. `JSON.parse(text)` — текстийг буцааж объект болгоно.

---

## 4. `path` — замтай зөв ажиллах

Файлын зам нь үйлдлийн системээс хамаарч өөр (Windows `\`, Mac/Linux `/`). `path` модуль үүнийг **автоматаар** зөв болгоно — гараар зам холбож болохгүй.

```javascript
import path from "node:path";

// Замуудыг зөв холбох (OS-аас үл хамааран)
const fullPath = path.join("folder", "subfolder", "file.txt");
// Windows: folder\subfolder\file.txt
// Mac/Linux: folder/subfolder/file.txt

// Замын хэсгүүд
console.log(path.basename("/users/bat/file.txt"));  // "file.txt"
console.log(path.dirname("/users/bat/file.txt"));   // "/users/bat"
console.log(path.extname("file.txt"));              // ".txt"
```

### `__dirname` асуудал ESM-д

CommonJS-д `__dirname` (одоогийн файлын хавтас) байдаг. ESM-д байхгүй тул ингэж гаргана:

```javascript
import { fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log(__dirname);  // одоогийн файлын хавтас
```

> Энэ нь жаахан ороомог хэдий ч, файлын замыг найдвартай гаргахад чухал. Хэрэгтэй үед хуулж ашигла.

---

## 5. `os` — системийн мэдээлэл

```javascript
import os from "node:os";

console.log(os.platform());   // "win32" / "darwin" / "linux"
console.log(os.cpus().length); // CPU цөмийн тоо
console.log(os.totalmem());   // нийт RAM (байт)
console.log(os.homedir());    // гэрийн хавтас
```

> Систем хяналт, тохируулгад хэрэгтэй. Өдөр тутам ховор, гэхдээ мэдэж байх нь зүйтэй.

---

## 6. `events` — Event Emitter (товч)

Node-ийн олон хэсэг "эвент" дээр суурилдаг (жнь: сервер хүсэлт хүлээж авах нь эвент). `EventEmitter` нь өөрийн эвент үүсгэх боломж олгоно:

```javascript
import EventEmitter from "node:events";

const emitter = new EventEmitter();

// Эвент сонсох
emitter.on("greet", (name) => {
  console.log(`Сайн уу, ${name}`);
});

// Эвент ялгаруулах
emitter.emit("greet", "Bat");  // "Сайн уу, Bat"
```

> Express, бусад backend хэрэгслүүд доороо event emitter ашигладаг. Одоо гүн судлах шаардлагагүй — байгааг нь мэдэж байхад хангалттай.

---

## 📝 Дүгнэлт

- **Суурь модулиуд** — суулгах шаардлагагүй, дотроо ирдэг (`fs`, `path`, `os`, `http`...).
- **`fs/promises`** — файл унших (`readFile`), бичих (`writeFile`), нэмэх (`appendFile`). Async-ийг ашигла.
- Текст файлд `"utf-8"` зааж өг.
- **JSON:** `JSON.stringify(obj, null, 2)` бичих, `JSON.parse(text)` унших.
- **`path.join()`** — замыг OS-аас үл хамааран зөв холбоно (гараар бүү холбо).
- ESM-д `__dirname`-ийг `fileURLToPath` ашиглан гаргана.

---

## ✅ Дасгал

1. `fs/promises`-ээр `notes.txt` файлд текст бич, дараа нь уншиж хэвл.
2. Объектыг `tasks.json` файлд хадгалаад (`JSON.stringify`), буцааж уншиж (`JSON.parse`) объект болго.
3. `appendFile`-ээр `log.txt`-д тухайн үеийн огноотой мөр нэмдэг код бич (`new Date().toISOString()`).
4. `path.join`, `path.extname`, `path.basename`-ийг туршиж үз.
5. **Жижиг даалгавар:** Файл байгаа эсэхийг шалгаж, байвал унших, байхгүй бол үүсгэх код бич (`try/catch` ашигла).

---

➡️ Дараагийн хичээл: [`05-async-in-node.md`](./05-async-in-node.md)

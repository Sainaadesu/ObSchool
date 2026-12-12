# 05 — Node дахь асинхрон ба streams

> Module 02-ийн асинхрон мэдлэгийг Node-ийн контекстэд хэрэглэе. Мөн том өгөгдлийг үр ашигтай боловсруулах "stream" ойлголтыг танилцуулна.

## 🎯 Зорилго

- Node дахь асинхрон загваруудыг ойлгох
- Синхрон vs асинхрон fs-ийн ялгаа, яагаад асинхрон чухал вэ
- Stream гэж юу вэ (суурь ойлголт)

---

## 1. Node-д асинхрон яагаад амин чухал вэ?

Module 02-т event loop үзсэн. Node бол **нэг урсгалтай** тул удаан үйлдэл серверийг блоклож болзошгүй. Backend-д энэ нь ноцтой — нэг удаан үйлдэл **бүх хэрэглэгчийг** хүлээлгэнэ.

Жишээ — синхрон файл унших (МУУ):

```javascript
import fs from "node:fs";

console.log("Эхлэл");
const data = fs.readFileSync("big-file.txt", "utf-8");  // ❌ БЛОКЛОНО
console.log("Дууссан");
// readFileSync дуустал ӨӨР ЮУ Ч ажиллахгүй — бүх хэрэглэгч хүлээнэ
```

Асинхрон файл унших (САЙН):

```javascript
import fs from "node:fs/promises";

console.log("Эхлэл");
const data = await fs.readFile("big-file.txt", "utf-8");  // ✅ блоклохгүй
console.log("Дууссан");
// Унших зуур event loop бусад хүсэлтийг боловсруулна
```

> 📌 **Дүрэм:** Backend-д **үргэлж асинхрон** хувилбарыг ашигла (`fs/promises`, `await`). `...Sync` функцуудыг зөвхөн жижиг скрипт, эхлүүлэх үед л хэрэглэ.

---

## 2. Node дахь асинхрон 3 загвар

Нэг үйлдлийг 3 янзаар бичиж болно (Module 02-ийн хувьслыг сана):

### A. Callback (хуучин Node API)

```javascript
import fs from "node:fs";

fs.readFile("data.txt", "utf-8", (error, data) => {
  if (error) {
    console.log("Алдаа:", error);
    return;
  }
  console.log(data);
});
```

Энэ бол "error-first callback" — Node-ийн уламжлалт хэв маяг. Эхний аргумент үргэлж алдаа.

### B. Promise (`fs/promises`)

```javascript
import fs from "node:fs/promises";

fs.readFile("data.txt", "utf-8")
  .then((data) => console.log(data))
  .catch((error) => console.log(error));
```

### C. async/await (зөвлөмж)

```javascript
import fs from "node:fs/promises";

async function read() {
  try {
    const data = await fs.readFile("data.txt", "utf-8");
    console.log(data);
  } catch (error) {
    console.log(error);
  }
}
```

> Гурвуулаа ажиллана. Орчин үед **C (async/await)**-ийг ашигла — хамгийн цэвэр.

---

## 3. Stream гэж юу вэ?

Том файл (жнь: 2GB видео)-ыг бүхэлд нь санах ойд ачаалах нь үр ашиггүй, заримдаа боломжгүй. **Stream** нь өгөгдлийг **жижиг хэсэг (chunk) болгон, аажмаар** боловсруулна.

> 🚰 **Зүйрлэл:** Усан санг хувингаар зөөхийн оронд **хоолойгоор** урсгах. Бүхэлд нь биш, тасралтгүй жижгээр.

### Файлыг бүхэлд нь унших vs stream

```javascript
// Бүхэлд нь — жижиг файлд OK, том файлд санах ой дүүргэнэ
const data = await fs.readFile("big.txt", "utf-8");

// Stream — хэсэгчлэн, санах ойг хэмнэнэ
import { createReadStream } from "node:fs";

const stream = createReadStream("big.txt", "utf-8");

stream.on("data", (chunk) => {
  console.log("Хэсэг ирлээ:", chunk.length, "тэмдэгт");
});

stream.on("end", () => {
  console.log("Унших дууслаа");
});

stream.on("error", (error) => {
  console.log("Алдаа:", error);
});
```

Stream нь event дээр суурилдаг (`data`, `end`, `error` эвентүүд).

### Хаана хэрэглэгдэх вэ?

- Том файл унших/бичих.
- Видео/аудио дамжуулах (streaming).
- HTTP хүсэлт/хариу (Express доороо stream ашигладаг).
- Том өгөгдлийг боловсруулах.

> 💡 Stream бол дэвшилтэт сэдэв. Одоо **байгааг нь мэдэж**, "том өгөгдлийг хэсэгчлэн боловсруулдаг арга" гэж ойлгоход хангалттай. Дараа нь хэрэгцээ гарвал гүнзгийрнэ.

---

## 4. Практик жишээ — олон файл зэрэг унших

`Promise.all` (Module 02)-ийг Node-д хэрэглэе:

```javascript
import fs from "node:fs/promises";

async function readMultiple() {
  try {
    // 3 файлыг ЗЭРЭГ унших (дараалуулахаас хурдан)
    const [file1, file2, file3] = await Promise.all([
      fs.readFile("a.txt", "utf-8"),
      fs.readFile("b.txt", "utf-8"),
      fs.readFile("c.txt", "utf-8"),
    ]);
    console.log(file1, file2, file3);
  } catch (error) {
    console.log("Аль нэг файл уншигдсангүй:", error.message);
  }
}
```

---

## 📝 Дүгнэлт

- Node нэг урсгалтай тул backend-д **асинхрон заавал** (синхрон үйлдэл бүх хэрэглэгчийг блоклоно).
- `...Sync` функцийг зайлсхий; `fs/promises` + `await` ашигла.
- Асинхрон 3 загвар: callback (хуучин) → Promise → **async/await** (зөвлөмж).
- **Stream** — том өгөгдлийг хэсэг (chunk) болгон аажмаар боловсруулна (санах ой хэмнэнэ).
- Stream нь `data`, `end`, `error` эвент дээр суурилна.
- `Promise.all`-аар олон файлыг зэрэг боловсруул.

---

## ✅ Дасгал

1. Нэг файлыг (а) `readFileSync` (б) `fs/promises` + await хоёр аргаар уншиж, ялгааг ойлго.
2. Гурван жижиг текст файл үүсгээд, `Promise.all`-аар зэрэг уншиж нэгтгэ.
3. `createReadStream`-ээр файл уншиж, `data` эвентэд ирэх хэсгүүдийг тоол.
4. Өөрийн үгээр: яагаад backend-д `readFileSync` ашиглах нь муу вэ?
5. Бод: ямар нөхцөлд stream ашиглах нь зүйтэй вэ? 2 жишээ хэл.

---

➡️ Дараагийн хичээл: [`06-build-a-cli.md`](./06-build-a-cli.md)

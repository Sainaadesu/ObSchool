# Модуль 01 — JavaScript-ийн бат суурь

> Бүх stack-ийн үндэс. Frontend (React), backend (Node) хоёулаа JavaScript дээр явдаг. Энэ хэлийг гүн ойлговол бусад бүх зүйл амар болно.

## Яагаад энэ модуль чухал вэ?

Чи MERN хийж байсан тул JavaScript-ийг бага зэрэг мэднэ. Гэхдээ ихэнх хүн "ажилладаг код" бичдэг ч **яагаад** ажилладгийг ойлгодоггүй. Энэ модуль тэр зөрүүг арилгана.

`scope`, `closure`, `this`, `reference vs value` зэрэг ойлголтыг гүн ойлгох нь дунд түвшний инженерийг эхлэгчээс ялгадаг. Эдгээрийг энд бат суулгана.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-variables-types.md`](./01-variables-types.md) | Хувьсагч ба өгөгдлийн төрлүүд |
| 02 | [`02-operators-control-flow.md`](./02-operators-control-flow.md) | Операторууд, нөхцөл, давталт |
| 03 | [`03-functions.md`](./03-functions.md) | Функц, scope, hoisting, closure |
| 04 | [`04-arrays-objects.md`](./04-arrays-objects.md) | Массив, объект, reference vs value |
| 05 | [`05-array-methods.md`](./05-array-methods.md) | map, filter, reduce ба бусад |
| 06 | [`06-es6-modern.md`](./06-es6-modern.md) | Орчин үеийн синтакс (destructuring, spread г.м) |
| 07 | [`07-this-prototypes.md`](./07-this-prototypes.md) | `this`, prototype, class |
| 08 | [`08-modules.md`](./08-modules.md) | ES Modules (import/export) |
| 09 | [`09-error-handling.md`](./09-error-handling.md) | Алдаа боловсруулах (try/catch) |
| 10 | [`10-dom-events-browser.md`](./10-dom-events-browser.md) | DOM, events, form ба browser storage |

## Хэрхэн ажиллах вэ?

Энэ модулийн кодыг туршихад **сервер хэрэггүй**. Үндсэн хоёр арга:

1. **Browser console:** Browser нээгээд `F12` → Console таб. Шууд JavaScript бичиж ажиллуулна.
2. **Node-оор файл ажиллуулах:** `app.js` файл үүсгээд код бич, дараа нь terminal-д:
   ```bash
   node app.js
   ```

01–09-р хичээлд **Node-оор файл ажиллуулах** аргыг голчилно. Харин 10-р DOM хичээл browser API ашиглах тул `index.html`-ээ browser-т нээж DevTools-оор шалгана.

## Энэ модулийг дуусгахад чи:

- JavaScript-ийн өгөгдлийн төрөл, хувьсагчийг гүн ойлгоно
- Функц, scope, closure-ийг тайлбарлаж чадна
- Массив, объекттой чөлөөтэй ажиллана
- `map/filter/reduce` зэрэг чухал методуудыг эзэмшинэ
- Орчин үеийн ES6+ синтаксаар цэвэр код бичнэ
- `this`, prototype, class-ийг ойлгоно
- DOM-оор хуудас шинэчилж, event ба form-ийг аюулгүй боловсруулна

---

➡️ Эхлэх: [`01-variables-types.md`](./01-variables-types.md)

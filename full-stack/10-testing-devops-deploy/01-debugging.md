# 01 — Debug хийх арга барил

> Module 00-05-д debug сэтгэлгээг танилцуулсан. Одоо бодит хэрэгслүүд — console, debugger, browser DevTools-ийг гүн үзнэ. Debug бол өдөр тутмын ур чадвар.

## 🎯 Зорилго

- Системтэй debug хийх арга
- console методууд
- VS Code debugger, browser DevTools

---

## 1. Debug-ийн сэтгэлгээ (сэргээлт)

Module 00-05-ийн алхмуудыг сана:
1. Алдааны мессежийг **унш**.
2. Хаана буруудсаныг **нарийсга**.
3. Таамаглал гарга.
4. Нэг зүйл өөрчилж турш.
5. Хайлт хий, баримт унш.

Энэ хичээлд эдгээрийг хэрэгжүүлэх **хэрэгслүүдийг** үзнэ.

---

## 2. console методууд (зөвхөн log биш)

`console.log` хамгийн түгээмэл ч, бусад методууд тустай:

```javascript
console.log("энгийн мессеж");
console.error("алдаа");        // улаан, алдаанд
console.warn("анхааруулга");   // шар
console.table([{ a: 1 }, { a: 2 }]);  // массив/объектыг хүснэгтээр (маш тустай!)
console.dir(obj);              // объектыг гүн харах

// Бүлэглэх
console.group("Хэрэглэгч");
console.log("нэр: Bat");
console.groupEnd();

// Хугацаа хэмжих
console.time("loop");
// ... код ...
console.timeEnd("loop");   // хэр удсаныг хэвлэнэ
```

> 💡 `console.table` нь массив, объектыг хүснэгтээр харуулдаг — олон өгөгдөл debug хийхэд маш тустай.

### Ухаалаг log

```javascript
// Хувьсагчийн нэртэй хамт (shorthand)
const user = { name: "Bat" };
console.log({ user });   // { user: { name: "Bat" } } — нэртэй гарна
```

> 🔐 Debug хийхдээ password, access/refresh token, session cookie, API key болон бүтэн authorization header-ийг log-д **хэзээ ч бүү гарга**. Түр debug log нэмсэн бол commit хийхээсээ өмнө устга; production-д redaction-тай structured logger хэрэглэнэ.

---

## 3. VS Code debugger — breakpoint

`console.log` сайн ч, **debugger** илүү хүчтэй — кодыг **зогсоож**, тухайн агшны бүх утгыг харна.

**Breakpoint тавих:**
1. VS Code-д мөрийн дугаарын зүүн талд дар → улаан цэг (breakpoint) гарна.
2. **Run and Debug** (`F5`) → код тэр мөрөнд **зогсоно**.
3. Тэр агшинд бүх хувьсагчийн утгыг хар.

**Удирдлага:**
- **Continue (F5)** — дараагийн breakpoint хүртэл.
- **Step Over (F10)** — дараагийн мөр.
- **Step Into (F11)** — функц рүү орох.
- **Variables panel** — бүх хувьсагчийн утга.

> 🔑 Debugger нь `console.log` олон тавихаас илүү хүчтэй — кодыг зогсоож, тухайн цэг дэх **бүх** төлвийг нэг дор харна. Нийлмэл алдаанд маш тустай.

### Node-д debug

`launch.json` тохируулах эсвэл:
```bash
node --inspect server.js   # Chrome DevTools-аар холбогдох боломжтой
```

---

## 4. Browser DevTools (frontend)

Browser-т `F12` → DevTools. Frontend debug-ийн гол хэрэгсэл:

### Console таб
- JavaScript алдаа, console.log энд гарна.
- Шууд код бичиж туршиж болно.

### Network таб (МАШ чухал)
- Бүх HTTP хүсэлт (fetch, API дуудлага) харагдана.
- Хүсэлт бүрийн status, header, body, хариуг хар.
- API ажиллахгүй бол **энд** хар: status code, хариу юу вэ?

> 🔑 Frontend-backend холболтын асуудалд (Module 08-09) **Network таб** амин чухал. Хүсэлт явсан уу? Ямар status? Хариу юу? CORS алдаа байна уу? — бүгд энд харагдана.

### Elements таб
- HTML/CSS бүтцийг хар, засаж туршиж болно.

### React DevTools (өргөтгөл)
- Component мод, props, state-ийг харах тусгай хэрэгсэл (Chrome өргөтгөл).

---

## 5. Нийтлэг алдаа, шийдэл

| Алдаа | Магадгүй шалтгаан |
|-------|-------------------|
| `undefined is not a function` | Метод/функц байхгүй, нэр буруу |
| `Cannot read property of undefined` | Объект/утга байхгүй (`?.` ашигла) |
| `CORS error` | Backend CORS тохируулаагүй (Module 04-09) |
| `404 Not Found` | URL буруу, route байхгүй |
| `401 Unauthorized` | Нэвтрэх session cookie байхгүй, хүчингүй эсвэл хугацаа нь дууссан (Module 07) |
| Хязгааргүй давталт | useEffect dependency (Module 08-03) |

---

## 6. Debug хийх практик дадал

- 🔍 **Алдааны мессежийг бүрэн унш** — мөрийн дугаар, файл хүртэл.
- 📍 **Нарийсга** — асуудал хаана эхэлж байгааг олох (console.log/breakpoint).
- 🧪 **Нэг зүйл өөрчил** — олныг зэрэг биш.
- 🌐 **Network таб** — API асуудалд.
- 📋 **Алдааг хайх** — Google, Stack Overflow (Module 00-05).
- 🦆 **Rubber duck** — асуудлаа чанга (эсвэл нударгад) тайлбарлахад ихэвчлэн шийдэл олддог.

---

## 📝 Дүгнэлт

- Debug сэтгэлгээ (Module 00-05) + хэрэгслүүд.
- **console:** `log`, `error`, `warn`, `table` (хүснэгт), `time` (хугацаа), `{ var }` (нэртэй).
- **VS Code debugger:** breakpoint, step over/into, variables — кодыг зогсоож төлөв харах.
- **Browser DevTools (F12):** Console, **Network** (API debug-д чухал), Elements.
- **React DevTools** — component/state харах.
- Нийтлэг алдаа: undefined, CORS, 404, 401, хязгааргүй давталт.

---

## ✅ Дасгал

1. `console.table`-ээр объектын массивыг харуул.
2. `console.time/timeEnd`-ээр давталтын хугацааг хэмж.
3. VS Code-д breakpoint тавьж, код зогсоож, хувьсагчдыг хар.
4. Browser Network таб нээж, fetch хүсэлтийн status, хариуг ажиглаа.
5. Санаатай алдаа (undefined property) үүсгээд, дээрх алхмаар олж зас.
6. React DevTools суулгаж, component-ийн props/state-ийг хар.

---

➡️ Дараагийн хичээл: [`02-testing-intro.md`](./02-testing-intro.md)

# 03 — npm, package.json, dependencies

> Дугуйг дахин зохион бүтээх шаардлагагүй. npm нь дэлхийн хөгжүүлэгчдийн бичсэн сая сая багц (package)-ийг хэдхэн командаар татаж ашиглах боломж олгоно.

## 🎯 Зорилго

- npm гэж юу вэ, яагаад чухлыг ойлгох
- `package.json`-ийг ойлгох
- Багц суулгах, ашиглах
- dependencies vs devDependencies
- npm scripts

---

## 1. npm гэж юу вэ?

**npm** (Node Package Manager) бол:
1. **Багцын менежер** — гадны сангуудыг (package) суулгах, удирдах хэрэгсэл (Node-той хамт ирдэг).
2. **Бүртгэл (registry)** — дэлхийн хамгийн том кодын сан ([npmjs.com](https://npmjs.com)), сая сая үнэгүй багц.

Жишээ: огноо боловсруулах, нууц үгийг удаан hash алгоритмаар боловсруулах, сервер бүтээх — энэ бүгдэд шалгагдсан багц бий. Гэхдээ багцын засвар үйлчилгээ, лиценз, аюулгүй байдлыг шалгана.

---

## 2. `package.json` — төслийн "иргэний үнэмлэх"

`package.json` бол төслийн тохиргоо, мэдээлэл, хамаарлыг хадгалдаг файл. Node төсөл бүрийн зүрх.

### Үүсгэх — `npm init`

```bash
npm init        # асуултаар дамжуулан үүсгэх
npm init -y     # бүх default-аар шууд үүсгэх (хурдан)
npm pkg set type=module  # энэ курсын ESM тохиргоог тусад нь нэмэх
```

`npm init -y`-ийн дараа `type` автоматаар нэмэгдэхгүй. Дээрх гурав дахь командыг ажиллуулсны дараах хялбаршуулсан `package.json`:

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "type": "module",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC"
}
```

Гол талбарууд:
- **name** — төслийн нэр.
- **version** — хувилбар (semantic versioning — доор).
- **main** — гол эхлэх файл.
- **type** — `"module"` бол ESM, эс бөгөөс CommonJS.
- **scripts** — командын товчлол (доор).
- **dependencies** — суулгасан багцууд (суулгахад автоматаар нэмэгдэнэ).

---

## 3. Багц суулгах — `npm install`

```bash
npm install express     # express багц суулгах
npm i express           # богино хэлбэр
```

Энэ нь 3 зүйл хийнэ:
1. Багцыг `node_modules/` хавтсанд татна.
2. `package.json`-ийн `dependencies`-д нэмнэ.
3. `package-lock.json` файл үүсгэ/шинэчилнэ (яг хувилбарыг тогтооно).

```json
"dependencies": {
  "express": "^5.0.0"
}
```

> Бодит `package.json`-д npm тухайн үед суусан 5.x patch/minor-оос эхэлсэн semver range-ийг бичнэ. Энэ курс Express 5-ыг суурь болгоно.

### `node_modules/` — анхаарах зүйл

- Суулгасан бүх багц энд орно. **Маш том** болдог (мянган файл).
- `.gitignore`-д **заавал** нэмнэ (Git-д оруулахгүй).
- Устгасан ч `npm install`-ээр `package.json`-аас дахин сэргээнэ.

> 💡 Тийм болохоор GitHub-аас төсөл татахад `node_modules` байдаггүй — зүгээр `npm install` гэж бүгдийг сэргээдэг.

---

## 4. dependencies vs devDependencies

```bash
npm install express          # dependencies (production-д хэрэгтэй)
npm install --save-dev nodemon   # devDependencies (зөвхөн хөгжүүлэлтэд)
npm i -D nodemon             # богино хэлбэр
```

| | dependencies | devDependencies |
|--|-------------|-----------------|
| Утга | Программ ажиллахад хэрэгтэй | Зөвхөн хөгжүүлэхэд хэрэгтэй |
| Жишээ | express, mongoose | nodemon, jest, prettier |
| Production runtime-д | хэрэгтэй | ихэвчлэн хэрэггүй; `npm ci --omit=dev`-ээр орхино |

**Жишээ:** `express` бол сервер ажиллахад зайлшгүй (dependency). `nodemon` (код өөрчлөгдөхөд серверийг автоматаар дахин эхлүүлэгч) бол зөвхөн хөгжүүлэхэд хэрэгтэй (devDependency).

---

## 5. Semantic Versioning (semver)

Хувилбарын дугаар `5.1.0` гэх мэт 3 хэсэгтэй: **MAJOR.MINOR.PATCH**

```
   5    .   1    .   0
 MAJOR    MINOR    PATCH
```

- **PATCH** (0) — алдаа засвар (ихэвчлэн нийцтэй).
- **MINOR** (1) — шинэ боломж (ихэвчлэн нийцтэй).
- **MAJOR** (5) — нийцгүй өөрчлөлт агуулж болзошгүй.

`package.json` дахь тэмдгүүд:
- `^5.1.0` — MINOR, PATCH шинэчлэлийг зөвшөөрнө (5.x.x хүрээнд).
- `~5.1.0` — зөвхөн PATCH (5.1.x).
- `5.1.0` — яг энэ хувилбар.

> `package-lock.json`-ийг Git-д commit хийнэ. CI/шинэ clone дээр `npm ci` хэрэглэвэл lockfile-тэй яг таарсан dependency tree-г цэвэр суулгана.

---

## 6. npm scripts — командын товчлол

`package.json`-ийн `scripts`-д урт командуудыг товчилж болно:

```json
"scripts": {
  "start": "node app.js",
  "dev": "nodemon app.js",
  "test": "jest"
}
```

Ажиллуулах:

```bash
npm start       # node app.js ажиллана
npm run dev     # nodemon app.js (start, test-ээс бусдад "run" хэрэгтэй)
npm test        # jest
```

> `start`, `test` нь тусгай — `npm start` шууд ажиллана. Бусдад `npm run <нэр>` гэж бичнэ.

**`dev` script ба nodemon:** Хөгжүүлэхэд кодоо өөрчлөх болгонд серверийг гараар дахин эхлүүлэх залхуутай. `nodemon` нь өөрчлөлтийг хараад **автоматаар** дахин эхлүүлнэ. Тиймээс `npm run dev` нь хөгжүүлэлтэд маш ашигтай.

---

## 7. Бусад хэрэгтэй командууд

```bash
npm install              # package.json дахь бүх багцыг суулгах
npm uninstall express    # багц устгах
npm list                 # суусан багцуудыг харах
npm outdated             # хуучирсан багцуудыг харах
npm update               # багцуудыг шинэчлэх
npx <команд>             # local binary-г ажиллуулах; байхгүй бол татаж ажиллуулах санал гарч болно
```

> 💡 **npx** нь төслийн `node_modules/.bin` дэх командыг ажиллуулна. Local-д байхгүй багцыг registry-гээс татаж/cache хийгээд ажиллуулж болох тул командын нэр, source, хувилбарыг шалга. Жишээ: `npm create vite@latest my-app`.

---

## 📝 Дүгнэлт

- **npm** = багцын менежер + дэлхийн хамгийн том кодын registry.
- **`package.json`** = төслийн тохиргоо, хамаарлын жагсаалт. `npm init -y`-ээр үүсгэнэ.
- **`npm install <багц>`** — суулгаж, `dependencies`-д нэмнэ, `node_modules`-д татна.
- **`node_modules`-ийг `.gitignore`-д заавал нэм.**
- **dependencies** (ажиллахад) vs **devDependencies** (`-D`, хөгжүүлэхэд).
- **Semver:** MAJOR.MINOR.PATCH. `^` нь minor/patch зөвшөөрнө.
- **npm scripts** — `start`, `dev`, `test` товчлол. `npx` — local binary эсвэл зөвшөөрсөн түр package командыг ажиллуулах.

---

## ✅ Дасгал

1. Шинэ хавтас үүсгэж `npm init -y`, `npm pkg set type=module` ажиллуул; `package.json`-ийн өөрчлөлтийг хар.
2. `npm install dayjs` (огнооны багц) суулгаад, `node_modules`, `package.json`-ийн өөрчлөлтийг ажиглаа.
3. `app.js`-д `dayjs`-ийг import хийж, өнөөдрийн огноог хэвл (`import dayjs from "dayjs"`).
4. `nodemon`-г `-D`-ээр суулгаж, `dev` script нэмж, `npm run dev`-ээр ажиллуул.
5. `.gitignore` үүсгэж `node_modules` нэм.
6. Өөрийн үгээр: dependencies ба devDependencies-ийн ялгаа юу вэ?

> **Хувилбарын тэмдэглэл (2026-08-01):** Node.js 24 LTS, npm-ийн тухайн Node-той хамт ирсэн хувилбар, Express 5-ыг суурь болгосон. [npm package.json](https://docs.npmjs.com/cli/configuring-npm/package-json), [npm ci](https://docs.npmjs.com/cli/commands/npm-ci).

---

➡️ Дараагийн хичээл: [`04-core-modules.md`](./04-core-modules.md)

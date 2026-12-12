# 02 — Нууц үг hash хийх (Argon2id, bcrypt)

> Хамгийн чухал аюулгүйн дүрэм: **нууц үгийг хэзээ ч энгийн текстээр хадгалж болохгүй.** Энэ хичээлд яагаад, хэрхэн зөв хадгалахыг сурна.

## 🎯 Зорилго

- Нууц үгийг яагаад энгийнээр хадгалж болохгүйг ойлгох
- Hashing гэж юу вэ, encryption-ээс юугаараа ялгаатай
- Шинэ системд Argon2id, хуучин системд bcrypt-ийг зөв ашиглах

---

## 1. Асуудал — энгийн текст нууц үг

Хэрэглэгчийн нууц үгийг DB-д шууд хадгалбал:

```javascript
// ❌ ХЭЗЭЭ Ч ИНГЭЖ БОЛОХГҮЙ!
{ email: "bat@mail.com", password: "myPassword123" }
```

**Аюул:**
- 💀 DB задрах (hack) тохиолдолд бүх нууц үг **ил** гарна.
- 👁️ DB хандах эрхтэй хэн ч (админ, ажилтан) нууц үгийг харна.
- 🔄 Хүмүүс ижил нууц үгийг олон сайтад ашигладаг — нэг задрахад бусад нь ч эрсдэлд.

> 📰 Бодит ертөнцөд том компаниуд ийм алдаа гаргаж, сая сая нууц үг задарсан тохиолдол олон бий. Энэ бол ноцтой асуудал.

---

## 2. Шийдэл — Hashing

**Hashing** нь нууц үгийг **буцаах боломжгүй** байдлаар тусгай "хольдос" болгон хувиргана:

```
"myPassword123"  →  hash  →  "$2b$10$N9qo8uLOickgx2ZMRZoMye..."
```

**Hash-ийн гол шинж чанарууд:**
- ➡️ **Нэг чиглэлт:** нууц үг → hash амархан, гэхдээ hash → нууц үг **боломжгүй**.
- 🧂 **Unique salt-тай:** орчин үеийн password hasher ижил нууц үгийг хийх бүрдээ өөр hash гаргана.
- 💥 **Жижиг өөрчлөлт = огт өөр hash:** "pass1" ба "pass2" огт өөр.

Тиймээс DB-д **hash-ийг** хадгална, нууц үгийг биш. Гэхдээ DB задарвал халдагч hash бүр дээр олон нууц үг тааж (**offline cracking**) болно. Сайн алгоритм, хангалттай cost, урт нууц үг нь таах ажиллагааг үнэтэй болгодог болохоос “боломжгүй” болгодоггүй.

---

## 3. Hashing vs Encryption — ялгаа

Хүмүүс андуурдаг:

| | Hashing | Encryption |
|--|---------|------------|
| Чиглэл | Нэг чиглэлт (буцаахгүй) | Хоёр чиглэлт (буцаана) |
| Зорилго | Нууц үг шалгах | Өгөгдөл нуух, дараа задлах |
| Жишээ | bcrypt | AES |

> Нууц үгэнд **hashing** (encryption биш). Учир нь бид нууц үгийг "задлах" хэрэггүй — зөвхөн "таарч байна уу" гэдгийг шалгахад л хангалттай.

---

## 4. Нууц үг шалгах яаж ажилладаг вэ?

Hash буцаах боломжгүй бол нэвтрэхэд яаж шалгах вэ?

```
БҮРТГҮҮЛЭХ:
  "myPass123" → hash → "$2b$10$..." → DB-д хадгална

НЭВТРЭХ:
  Хэрэглэгч "myPass123" оруулна
  → password hasher DB дэх salt/parameter-ийг ашиглан шалгана
  → DB дэх hash-тай аюулгүйгээр ХАРЬЦУУЛНА
  → таарвал зөв нууц үг!
```

Бид нууц үгийг задлахгүй. `argon2.verify` эсвэл `bcrypt.compare` нь hash дотор хадгалагдсан salt/parameter-ийг уншаад автоматаар шалгана.

---

## 5. Salt — нэмэлт хамгаалалт

**Асуудал:** salt ашигладаггүй энгийн hash-д хоёр хүн ижил нууц үгтэй бол ижил утга гарна. Халдагч "rainbow table" (урьдчилан тооцоолсон hash жагсаалт)-аар олж болзошгүй.

**Шийдэл — salt:** hash хийхээс өмнө нууц үгэнд **санамсаргүй өгөгдөл** (salt) нэмнэ:

```
"myPass123" + salt("xY9k") → hash → огт өөр, давтагдашгүй hash
```

Тиймээс ижил нууц үгтэй хоёр хүн ч **өөр hash** гарна. **bcrypt нь salt-ийг автоматаар** үүсгэж, hash дотор хадгалдаг — бид гараар хийх шаардлагагүй.

---

## 6. Argon2id ашиглах — шинэ системийн үндсэн сонголт

**Argon2id** нь CPU-гээс гадна санах ойн зардалтай тул шинэ системд зөвлөдөг password hashing алгоритм. Salt автоматаар үүснэ.

```bash
npm install argon2
```

### Hash хийх (бүртгүүлэхэд)

```javascript
import argon2 from "argon2";

const password = "myPassword123";
const hashedPassword = await argon2.hash(password, {
  type: argon2.argon2id,
  memoryCost: 19_456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
});
// Нууц credential/hash-ийг log-д хэвлэхгүй; зөв алгоритмаар үүссэнийг assert хийнэ.
console.assert(hashedPassword.startsWith("$argon2id$"));

// Энэ hash-ийг DB-д хадгална:
// { email: "bat@mail.com", password: hashedPassword }
```

Эдгээр нь OWASP-ийн суурь жишээ parameter. Production сервер дээрээ login latency ба ачааллыг хэмжиж тохируул; параметрээ кодын нэг config-д төвлөрүүлж, хуучин hash-ийг хэрэглэгч амжилттай нэвтрэх үед шинэчилж болно.

### Шалгах (нэвтрэхэд)

```javascript
const inputPassword = "myPassword123";  // хэрэглэгч оруулсан
const storedHash = "$argon2id$v=19$...";  // DB-ээс

const isMatch = await argon2.verify(storedHash, inputPassword);

if (isMatch) {
  console.log("Зөв нууц үг!");
} else {
  console.log("Буруу нууц үг");
}
```

`argon2.verify(hash, оруулсан)` нь `true`/`false` буцаана.

### bcrypt хэзээ хэрэглэх вэ?

Argon2id ашиглах боломжгүй хуучин системд bcrypt хэрэглэж болно:

```javascript
import bcrypt from "bcrypt";

const hash = await bcrypt.hash(password, 12);
const matches = await bcrypt.compare(password, hash);
```

> ⚠️ bcrypt-ийн ихэнх implementation зөвхөн эхний **72 byte**-ийг ашигладаг. Unicode тэмдэг нэгээс олон byte байж болно. Нууц үгийг чимээгүй тайрахгүй; library-ийн хязгаарыг byte-аар шалгаж, шинэ системд Argon2id сонго. Cost-ийг тогтмол “10/12” гэж таахын оронд сервер дээрээ benchmark хий.

---

## 7. Mongoose-д нэгтгэх (preview)

Mongoose-ийн "pre-save hook"-оор хадгалахаас өмнө автомат hash хийж болно:

```javascript
import argon2 from "argon2";

userSchema.pre("save", async function () {
  // зөвхөн нууц үг өөрчлөгдсөн үед hash хийх
  if (!this.isModified("password")) return;
  this.password = await argon2.hash(this.password, { type: argon2.argon2id });
});
```

> Mongoose 9 async middleware-д `next` дамжуулахгүй; promise resolve/reject нь үргэлжлүүлэх/алдааг дамжуулна. `findOneAndUpdate()` зэрэг query update нь `save` hook-ийг ажиллуулахгүй тул нууц үг солихдоо document-оо ачаалж `save()` хийх эсвэл тусгай service ашигла.

---

## 📝 Дүгнэлт

- ⛔ Нууц үгийг **хэзээ ч энгийн текстээр** хадгалж болохгүй.
- **Hashing** — нууц үгийг буцаах боломжгүй hash болгоно (нэг чиглэлт).
- Hashing ≠ encryption (encryption буцаана, hashing буцаахгүй).
- Шалгахдаа `argon2.verify(hash, password)` хэрэглэнэ; нууц үгийг задлахгүй.
- **Salt** — ижил нууц үгийг өөр hash болгоно; Argon2id/bcrypt автоматаар удирдана.
- Шинэ системд **Argon2id**; bcrypt бол compatibility сонголт бөгөөд 72-byte хязгаартай.

---

## ✅ Дасгал

1. `argon2` суулгаж, нэг нууц үгийг Argon2id-аар hash хийгээд утгыг нь хэвлэхгүйгээр `$argon2id$` prefix-тэйг assert хий.
2. Ижил нууц үгийг **хоёр удаа** hash хийж, өөр гарч байгааг ажиглаа (salt-ийн ачаар).
3. `argon2.verify`-аар зөв ба буруу нууц үгийг шалгаж үз.
4. `registerUser(email, password)` функц бич — нууц үгийг hash хийж "DB" (объект)-д хадгална.
5. `loginUser(email, password)` функц бич — "DB"-ээс олж, `argon2.verify`-аар шалгана.
6. Бод: яагаад password hasher-ийг санаатай CPU/санах ойн зардалтай болгосон бэ?

Албан ёсны зөвлөмж: [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) (2026-08-01-нд шалгав).

---

➡️ Дараагийн хичээл: [`03-jwt.md`](./03-jwt.md)

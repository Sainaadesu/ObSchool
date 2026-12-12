# 05 — Баримтуудын хамаарал (embedding vs referencing)

> Бодит өгөгдөл хоорондоо холбоотой байдаг: хэрэглэгч → нийтлэл → сэтгэгдэл. MongoDB-д энэ хамаарлыг хэрхэн загварчлахыг сурна. Энэ нь NoSQL дизайны хамгийн чухал шийдвэр.

## 🎯 Зорилго

- Хамаарал загварчлах хоёр арга: embedding ба referencing
- Аль нь хэзээ тохирохыг мэдэх
- `populate`-аар холбосон өгөгдөл татах

---

## 1. Асуудал — холбоотой өгөгдөл

Блог системд:
- Хэрэглэгч (user) олон нийтлэл (post) бичнэ.
- Нийтлэл олон сэтгэгдэл (comment)-тэй.

Эдгээрийг MongoDB-д хэрхэн хадгалах вэ? **Хоёр арга** бий.

---

## 2. Арга 1 — Embedding (шигтгэх)

Холбоотой өгөгдлийг **эх баримтын дотор** шууд хадгална:

```javascript
// post баримт — сэтгэгдлийг дотор нь шигтгэсэн
{
  _id: "post1",
  title: "Миний нийтлэл",
  content: "...",
  comments: [
    { text: "Сайхан байна", author: "Bat" },
    { text: "Баярлалаа", author: "Saraa" }
  ]
}
```

**Давуу тал:**
- ✅ Нэг query-ээр бүгдийг авна (хурдан унших).
- ✅ Энгийн бүтэц.

**Сул тал:**
- ❌ Баримт хэт том болж болзошгүй (MongoDB-д 16MB хязгаар).
- ❌ Шигтгэсэн өгөгдлийг тусад нь query хийхэд хэцүү.
- ❌ Олон газар давтагдвал шинэчлэхэд төвөгтэй.

**Хэзээ тохирох вэ:**
- Холбоотой өгөгдөл **зөвхөн эх баримттай хамт** хэрэглэгддэг (жнь: захиалгын мөрүүд).
- Тоо нь **хязгаарлагдмал** (хэдэн зуугаас хэтрэхгүй).
- "Хамт авдаг, хамт өөрчилдөг" өгөгдөл.

---

## 3. Арга 2 — Referencing (лавлах)

Холбоотой өгөгдлийг **тусдаа collection**-д хадгалж, зөвхөн **`_id`-аар холбоно** (SQL-ийн foreign key шиг):

```javascript
// user баримт
{ _id: "user1", name: "Bat" }

// post баримт — author-ийг _id-аар лавлав
{
  _id: "post1",
  title: "Миний нийтлэл",
  author: "user1"   // ← user-ийн _id руу заана
}

// comment баримтууд — тусдаа collection
{ _id: "c1", text: "...", post: "post1", author: "user2" }
{ _id: "c2", text: "...", post: "post1", author: "user3" }
```

**Давуу тал:**
- ✅ Баримт жижиг, цэвэрхэн.
- ✅ Тусад нь query хийх, шинэчлэх амар.
- ✅ Давталтгүй (нэг хэрэглэгч нэг газар).

**Сул тал:**
- ❌ Холбосон өгөгдөл авахад нэмэлт query/populate хэрэгтэй.

**Хэзээ тохирох вэ:**
- Холбоотой өгөгдөл **бие даан** хэрэглэгддэг.
- Тоо нь **их, хязгааргүй** өсдөг (жнь: нэг хэрэглэгчийн бүх нийтлэл).
- Олон газраас лавлагддаг (жнь: хэрэглэгч).

---

## 4. Mongoose-д referencing тодорхойлох

```javascript
import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  title: String,
  content: String,
  author: {
    type: mongoose.Schema.Types.ObjectId,  // ObjectId төрөл
    ref: "User",                           // аль model руу заах
    required: true,
  },
});

const Post = mongoose.model("Post", postSchema);
```

`ref: "User"` нь "энэ `author` талбар нь User model-ийн баримт руу заана" гэдгийг хэлнэ.

---

## 5. `populate` — холбосон өгөгдөл татах

Referencing ашиглавал зөвхөн `_id` хадгалагдана. **`populate`** нь тэр `_id`-г бодит өгөгдлөөр **орлуулна**:

```javascript
// populate-гүй — author зөвхөн _id
const post = await Post.findById(postId);
console.log(post.author);  // "user1" (зөвхөн id)

// populate-тэй — author бүрэн объект болно
const post2 = await Post.findById(postId).populate("author");
console.log(post2.author);  // { _id: "user1", name: "Bat", email: "..." }
```

Тодорхой талбар сонгох:

```javascript
const post = await Post.findById(postId).populate("author", "name email");
// author-ийн зөвхөн name, email-ийг авна
```

Олон түвшин:

```javascript
const posts = await Post.find()
  .populate("author", "name")
  .sort({ createdAt: -1 });
```

> 🔑 `populate` нь SQL-ийн JOIN-тэй төстэй санаа — холбоотой өгөгдлийг нэгтгэж авдаг. Referencing-ийн "сул тал"-ыг (нэмэлт query) шийднэ.

---

## 6. Жишээ — блог дизайн (хоёр аргыг хослуулах)

Бодит төсөлд **хоёуланг** ухаалаг хослуулна:

```javascript
// User — бие даасан
const User = model("User", { name: String, email: String });

// Post — author-ийг REFERENCE (хэрэглэгч бие даасан, олон газар)
const Post = model("Post", {
  title: String,
  author: { type: ObjectId, ref: "User" },
  tags: [String],  // энгийн массивыг EMBED
});

// Comment — REFERENCE (хязгааргүй өсдөг)
const Comment = model("Comment", {
  text: String,
  post: { type: ObjectId, ref: "Post" },
  author: { type: ObjectId, ref: "User" },
});
```

**Шийдвэрийн логик:**
- `tags` (цөөн, хамт хэрэглэдэг) → **embed** (массив).
- `author` (бие даасан, давтагддаг) → **reference**.
- `comments` (хязгааргүй өсдөг) → **reference** (тусдаа collection).

---

## 7. Шийдвэрийн гарын авлага

| Асуулт | Embed | Reference |
|--------|-------|-----------|
| Хамт авдаг уу? | ✅ тийм | үгүй |
| Бие даан хэрэгтэй юу? | үгүй | ✅ тийм |
| Тоо хязгаартай юу? | ✅ тийм | үгүй (өсдөг) |
| Олон газар давтагдах уу? | үгүй | ✅ тийм |

> 📌 **Ерөнхий зөвлөмж:** Эргэлзвэл **reference** сонго — илүү уян хатан. Embed-ийг зөвхөн "үнэхээр хамт, цөөн" үед хэрэглэ. SQL-д бол бараг үргэлж reference (хүснэгт хооронд) — Module 06-д үзнэ.

---

## 📝 Дүгнэлт

- MongoDB-д хамаарлыг хоёр аргаар: **embedding** (дотор шигтгэх) эсвэл **referencing** (`_id`-аар лавлах).
- **Embed:** хамт авдаг, цөөн, хязгаартай өгөгдөлд. Хурдан, гэхдээ том болж болзошгүй.
- **Reference:** бие даасан, өсдөг, давтагддаг өгөгдөлд. Уян хатан, populate хэрэгтэй.
- Mongoose-д reference: `{ type: ObjectId, ref: "Model" }`.
- **`populate`** — `_id`-г бодит өгөгдлөөр орлуулна (JOIN-тэй төстэй).
- Эргэлзвэл reference. Хоёуланг ухаалаг хослуул.

---

## ✅ Дасгал

1. `User` ба `Post` model үүсгэ. Post-д `author`-ийг User руу **reference** хий.
2. Хэрэглэгч үүсгээд, түүний `_id`-аар нийтлэл үүсгэ.
3. `populate("author")`-аар нийтлэлийг авч, author-ийн нэр гарч ирэхийг шалга.
4. `Comment` model нэм (post, author-ийг reference). Нэг нийтлэлд 2 сэтгэгдэл нэм.
5. Бод: дараахыг embed эсвэл reference аль нь дээр вэ, яагаад:
   - Захиалга → захиалгын мөрүүд
   - Хэрэглэгч → түүний нийтлэлүүд
   - Бүтээгдэхүүн → түнш брэнд

---

➡️ Дараагийн хичээл: [`06-queries-aggregation.md`](./06-queries-aggregation.md)

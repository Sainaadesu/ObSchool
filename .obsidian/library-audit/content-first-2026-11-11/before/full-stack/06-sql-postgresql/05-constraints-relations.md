# 05 — Constraints, foreign key, normalization

> Өгөгдлийн **бүрэн бүтэн байдлыг** (integrity) хамгаалах. SQL-ийн хүчтэй тал бол өгөгдлийг дүрэм журмаар хамгаалж, эвдрэлээс сэргийлдэг явдал.

## 🎯 Зорилго

- Constraints (хязгаарлалт) гүн ойлгох
- Foreign key-г бодитоор хэрэгжүүлэх
- Normalization-ийг практикт хэрэглэх

---

## 1. Constraints гэж юу вэ?

**Constraint** бол баганад тавьдаг **дүрэм**. Энэ дүрмийг зөрчсөн өгөгдлийг DB **зөвшөөрөхгүй**. Энэ нь өгөгдлийг найдвартай, цэвэр байлгана.

| Constraint | Утга |
|------------|------|
| `NOT NULL` | Хоосон байж болохгүй |
| `UNIQUE` | Давтагдахгүй |
| `PRIMARY KEY` | Давтагдашгүй танигч (NOT NULL + UNIQUE) |
| `FOREIGN KEY` | Өөр хүснэгттэй холбоно |
| `CHECK` | Тусгай нөхцөл шалгана |
| `DEFAULT` | Анхдагч утга |

---

## 2. Constraints-ийн жишээ

```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),  -- сөрөг байж болохгүй
  sku VARCHAR(50) UNIQUE,                            -- давтагдахгүй
  category VARCHAR(50) DEFAULT 'general',            -- анхдагч
  stock INTEGER DEFAULT 0 CHECK (stock >= 0)
);
```

- `CHECK (price >= 0)` — үнэ сөрөг бол DB татгалзана.
- `UNIQUE` sku — ижил sku давхар оруулж болохгүй.
- `DEFAULT` — утга өгөөгүй бол анхдагчийг ашиглана.

> 🔑 Эдгээр дүрэм нь **DB түвшинд** хамгаална. Application код алдаатай байсан ч буруу өгөгдөл орохгүй. Энэ бол SQL-ийн найдвартай байдлын суурь.

---

## 3. Foreign Key хэрэгжүүлэх

Module 06-01-д онолоор үзсэн foreign key-г бодитоор тодорхойлъё:

```sql
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  content TEXT,
  user_id INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

`FOREIGN KEY (user_id) REFERENCES users(id)` — "`user_id` нь `users` хүснэгтийн `id` руу заана".

**Энэ юу хамгаалдаг вэ?**
- ❌ Байхгүй хэрэглэгч (жнь: user_id = 999) рүү нийтлэл үүсгэхийг **зөвшөөрөхгүй**.
- ❌ Нийтлэлтэй хэрэглэгчийг устгахыг **зөвшөөрөхгүй** (default).

Энэ бол **referential integrity** (лавлагааны бүрэн бүтэн байдал) — MongoDB-д байхгүй хүчтэй хамгаалалт.

---

## 4. ON DELETE — устгах үйлдлийг зохицуулах

Хэрэглэгч устгахад түүний нийтлэлүүдтэй яах вэ? `ON DELETE`-ээр зааж өгнө:

```sql
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  user_id INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

Сонголтууд:
- **`ON DELETE CASCADE`** — хэрэглэгч устахад түүний нийтлэлүүд ч **автоматаар устана**.
- **`ON DELETE SET NULL`** — хэрэглэгч устахад нийтлэлийн `user_id` нь `NULL` болно.
- **`ON DELETE RESTRICT`** (default) — нийтлэлтэй хэрэглэгчийг **устгуулахгүй**.

> Жишээ: хэрэглэгч бүртгэлээ устгахад түүний бүх нийтлэл, сэтгэгдэл устах ёстой бол `CASCADE`. Анхааралтай сонго.

---

## 5. Many-to-many хэрэгжүүлэх (junction table)

Module 06-01-ийн many-to-many-г бодитоор:

```sql
-- Оюутнууд
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

-- Хичээлүүд
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL
);

-- Завсрын хүснэгт (junction) — холболтыг хадгална
CREATE TABLE enrollments (
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (student_id, course_id)  -- хосолсон PK (давхар бүртгэлээс сэргийлнэ)
);
```

`PRIMARY KEY (student_id, course_id)` — **хосолсон** primary key. Нэг оюутан нэг хичээлд дахин бүртгэгдэхээс сэргийлнэ.

JOIN-ээр query хийх:
```sql
SELECT students.name, courses.title
FROM enrollments
JOIN students ON enrollments.student_id = students.id
JOIN courses ON enrollments.course_id = courses.id;
```

---

## 6. Normalization-ийн түвшингүүд (товч)

Normalization нь өгөгдлийг "хэвийн хэлбэр" (normal form)-д оруулдаг. Гол гурван түвшин:

**1NF (First Normal Form):**
- Нүд бүр **нэг** утгатай (массив, жагсаалт байж болохгүй).
- ❌ `phones: "123, 456"` → ✅ тусдаа мөр эсвэл хүснэгт.

**2NF:**
- 1NF + бүх багана primary key-ээс **бүрэн** хамаарна.

**3NF:**
- 2NF + багана хоорондоо хамаарахгүй (зөвхөн PK-ээс).
- ❌ `city`, `zip` хоёр хамааралтай бол салгана.

> 📌 Практикт ихэвчлэн **3NF** хүртэл normalize хийдэг. Гол санаа энгийн: **"нэг баримт нэг газар, давталтгүй"**. Хэт техникийн нэрсийг цээжлэхээс илүү энэ зарчмыг ойлго.

---

## 7. Хэзээ denormalize хийх вэ?

Заримдаа **санаатайгаар** давталт хийдэг (denormalization) — гүйцэтгэлийн төлөө. Жишээ: байнга JOIN хийх нь удаан бол, зарим өгөгдлийг давхардуулж хадгалж хурдасгана.

> Энэ бол дэвшилтэт шийдвэр. Эхэндээ **normalize** хийж сур (цэвэр дизайн), дараа нь хэрэгцээ гарвал л denormalize. "Эхлээд зөв, дараа нь хурдан".

---

## 📝 Дүгнэлт

- **Constraint** = баганын дүрэм (DB түвшинд хамгаална): `NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT`.
- **FOREIGN KEY ... REFERENCES** — хүснэгт холбоно, **referential integrity** хамгаална (байхгүй рүү заахаас сэргийлнэ).
- **ON DELETE:** `CASCADE` (хамт устах), `SET NULL`, `RESTRICT` (устгуулахгүй).
- **Many-to-many** = junction table + хосолсон PK.
- **Normalization** — давталт арилгах ("нэг баримт нэг газар"), ихэвчлэн 3NF хүртэл.
- Гүйцэтгэлд хэрэгтэй бол denormalize (дэвшилтэт).

---

## ✅ Дасгал

1. `products` хүснэгт үүсгэ: price-д `CHECK (price >= 0)`, sku-д `UNIQUE`, category-д `DEFAULT`.
2. CHECK зөрчиж (сөрөг үнэ) INSERT хийж үзээд, DB татгалзахыг ажиглаа.
3. `posts` хүснэгтэд `user_id` foreign key нэм (`ON DELETE CASCADE`).
4. Хэрэглэгч устгахад түүний нийтлэлүүд устаж байгааг шалга (CASCADE).
5. Оюутан-хичээл many-to-many-г junction table-аар бүтээ.
6. "Муу" (давталттай) хүснэгтийг 3NF болгож зас (захиалга + хэрэглэгчийн мэдээлэл холилдсон жишээ).

---

➡️ Дараагийн хичээл: [`06-advanced-queries.md`](./06-advanced-queries.md)

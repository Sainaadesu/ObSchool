# 03 — SQL үндэс (SELECT, INSERT, UPDATE, DELETE)

> SQL хэлний CRUD. MongoDB-д методоор хийсэн зүйлийг SQL-д **тунхаглал хэлээр** (declarative) бичнэ. Энэ нь backend инженерийн өдөр тутмын зэвсэг.

## 🎯 Зорилго

- SQL-ийн CRUD командуудыг эзэмших
- WHERE-ээр шүүх
- Эрэмбэлэх, хязгаарлах

> SQL команд бичихдээ түлхүүр үгсийг (SELECT, FROM...) ТОМ үсгээр бичих нь заншил (заавал биш, гэхдээ уншихад тустай).

---

## 1. INSERT — өгөгдөл нэмэх (Create)

```sql
-- Нэг мөр
INSERT INTO users (name, email, age)
VALUES ('Bat', 'bat@mail.com', 25);

-- Олон мөр зэрэг
INSERT INTO users (name, email, age)
VALUES
  ('Saraa', 'saraa@mail.com', 24),
  ('Dorj', 'dorj@mail.com', 30);
```

- `INSERT INTO хүснэгт (баганууд)` — аль баганад.
- `VALUES (утгууд)` — ямар утга.
- `id`, `created_at` нь автомат (SERIAL, DEFAULT) тул бичих шаардлагагүй.

---

## 2. SELECT — өгөгдөл унших (Read)

SQL-ийн хамгийн чухал, олон хэрэглэгддэг команд.

### Бүх багана, бүх мөр

```sql
SELECT * FROM users;
```

`*` = бүх багана.

### Тодорхой багана

```sql
SELECT name, email FROM users;
```

> 💡 Production-д `SELECT *`-ээс зайлсхийж, **хэрэгтэй баганаа** заах нь сайн дадал (гүйцэтгэл, тодорхой байдал).

### WHERE — шүүх

```sql
SELECT * FROM users WHERE age > 25;
SELECT * FROM users WHERE name = 'Bat';
SELECT * FROM users WHERE age >= 18 AND age <= 65;
SELECT * FROM users WHERE age < 18 OR age > 65;
```

Харьцуулах операторууд: `=`, `!=` (эсвэл `<>`), `>`, `<`, `>=`, `<=`.

> ⚠️ SQL-д тэнцүүг **`=`** (нэг тэнцүү) гэж бичнэ, `==` биш. Текстийг **дан хашилт** `'...'`-аар.

### Бусад WHERE нөхцлүүд

```sql
-- IN — жагсаалтаас аль нэг
SELECT * FROM users WHERE age IN (25, 30, 35);

-- BETWEEN — муж
SELECT * FROM users WHERE age BETWEEN 18 AND 30;

-- LIKE — текст хэв маяг (хайлт)
SELECT * FROM users WHERE name LIKE 'B%';     -- B-ээр эхэлсэн
SELECT * FROM users WHERE email LIKE '%@gmail.com';  -- gmail-ээр төгссөн
SELECT * FROM users WHERE name LIKE '%at%';   -- "at" агуулсан

-- NULL шалгах
SELECT * FROM users WHERE age IS NULL;
SELECT * FROM users WHERE age IS NOT NULL;
```

> `%` нь "дурын тэмдэгтүүд" гэсэн орлуулагч. `LIKE 'B%'` = "B-ээр эхэлсэн юу ч".

---

## 3. ORDER BY — эрэмбэлэх

```sql
SELECT * FROM users ORDER BY age;          -- өсөхөөр (default ASC)
SELECT * FROM users ORDER BY age DESC;     -- буурахаар
SELECT * FROM users ORDER BY name ASC;     -- нэрээр цагаан толгойн дараалал

-- Олон баганаар
SELECT * FROM users ORDER BY age DESC, name ASC;
```

---

## 4. LIMIT ба OFFSET — хязгаарлах (pagination)

```sql
SELECT * FROM users LIMIT 10;              -- эхний 10
SELECT * FROM users LIMIT 10 OFFSET 20;    -- 21-30 (алгасаад)
```

> 📌 Module 04-09-ийн pagination энд: `LIMIT` = limit, `OFFSET` = skip. MongoDB-ийн `.limit().skip()`-тэй ижил санаа.

### Бүрэн жишээ (хослуулах)

```sql
SELECT name, email, age
FROM users
WHERE age >= 18
ORDER BY age DESC
LIMIT 10 OFFSET 0;
```

> SQL-ийн дараалал: `SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT`. Энэ дарааллыг баримтлах ёстой.

---

## 5. UPDATE — өгөгдөл шинэчлэх (Update)

```sql
UPDATE users
SET age = 26
WHERE id = 1;

-- Олон багана
UPDATE users
SET age = 26, email = 'newemail@mail.com'
WHERE id = 1;
```

> ⚠️ **МАШ ЧУХАЛ:** `WHERE`-гүй `UPDATE` нь **БҮХ мөрийг** шинэчилнэ!
> ```sql
> UPDATE users SET age = 0;  -- 🔥 БҮХ хэрэглэгчийн нас 0 болно!
> ```
> Үргэлж `WHERE` бич (зөвхөн санаатай бүгдийг өөрчлөхөөс бусад үед).

---

## 6. DELETE — өгөгдөл устгах (Delete)

```sql
DELETE FROM users WHERE id = 1;
DELETE FROM users WHERE age < 18;
```

> ⚠️ Мөн адил: `WHERE`-гүй `DELETE` нь **БҮХ мөрийг** устгана!
> ```sql
> DELETE FROM users;  -- 🔥 БҮХ хэрэглэгч устана!
> ```
> Үргэлж `WHERE` бич.

---

## 7. CRUD харьцуулалт — MongoDB vs SQL

| Үйлдэл | MongoDB | SQL |
|--------|---------|-----|
| Create | `insertOne({...})` | `INSERT INTO ... VALUES ...` |
| Read | `find({ age: 25 })` | `SELECT * FROM ... WHERE age = 25` |
| Update | `updateOne({...}, {$set})` | `UPDATE ... SET ... WHERE ...` |
| Delete | `deleteOne({...})` | `DELETE FROM ... WHERE ...` |

> Ижил CRUD санаа, өөр синтакс. MongoDB нь объект/метод, SQL нь тунхаглал хэл. Хоёуланг мэдэх нь хүчтэй.

---

## 📝 Дүгнэлт

- **INSERT INTO ... VALUES** — нэмэх.
- **SELECT ... FROM ... WHERE** — унших (хамгийн чухал).
- WHERE операторууд: `=`, `>`, `<`, `IN`, `BETWEEN`, `LIKE` (`%`), `IS NULL`.
- **ORDER BY** (ASC/DESC) — эрэмбэ. **LIMIT/OFFSET** — pagination.
- **UPDATE ... SET ... WHERE** — шинэчлэх.
- **DELETE FROM ... WHERE** — устгах.
- ⚠️ `UPDATE`/`DELETE`-д **WHERE мартвал бүх мөрөнд нөлөөлнө!**
- Текст дан хашилт `'...'`, тэнцүү `=`.

---

## ✅ Дасгал

`users`, `posts` хүснэгтэн дээр:

1. `INSERT`-ээр 5 хэрэглэгч нэм (өөр өөр нас, имэйл).
2. `SELECT *`-ээр бүгдийг хар.
3. 25-аас дээш настай хэрэглэгчдийг ол (`WHERE`).
4. Имэйл нь "gmail"-тэй хэрэглэгчдийг ол (`LIKE`).
5. Хэрэглэгчдийг насаар буурахаар эрэмбэлж, эхний 3-ыг ав (`ORDER BY`, `LIMIT`).
6. Нэг хэрэглэгчийн насыг шинэчил (`UPDATE ... WHERE`).
7. Нэг хэрэглэгчийг устга (`DELETE ... WHERE`).
8. **Анхааруулга дасгал:** `WHERE`-гүй UPDATE/DELETE яагаад аюултайг туршилтын хүснэгтэд (жинхэнэ өгөгдөлгүй) бод.

---

➡️ Дараагийн хичээл: [`04-joins.md`](./04-joins.md)

# 02 — PostgreSQL тохируулах

> PostgreSQL (Postgres) бол хамгийн хүчирхэг, найдвартай нээлттэй эх SQL database. Энэ хичээлд суулгаж, эхний хүснэгт үүсгэнэ.

## 🎯 Зорилго

- PostgreSQL-ийг ойлгох, суулгах
- psql болон GUI хэрэгсэлтэй танилцах
- Эхний database, хүснэгт үүсгэх

---

## 1. PostgreSQL гэж юу вэ?

**PostgreSQL** (товчоор Postgres) бол:
- Нээлттэй эх (үнэгүй), 30+ жилийн түүхтэй.
- Маш найдвартай, стандартыг сайн дагадаг.
- Хүчирхэг — нарийн query, JSON дэмжлэг, өргөтгөл.
- Том компаниудын сонголт (Instagram, Spotify гэх мэт).

> MySQL ч түгээмэл боловч, PostgreSQL нь илүү хүчирхэг, орчин үеийн боломжтой тул энэ курст үүнийг сонгов. SQL мэдлэг хоёуланд шилжинэ.

---

## 2. Суулгах сонголтууд

### A. Локал суулгах

- **Windows/Mac:** [postgresql.org/download](https://www.postgresql.org/download) → суулгац татах. **pgAdmin** (GUI) хамт ирнэ.
- **Mac (Homebrew):** `brew install postgresql`.
- Суулгахад **superuser нууц үг** асууна — тэмдэглэж ав.

### B. Cloud (зөвлөмж эхлэгчдэд)

Локал суулгах нь заримдаа төвөгтэй. Үнэгүй cloud PostgreSQL:
- **Neon** ([neon.tech](https://neon.tech)) — орчин үеийн, үнэгүй, хурдан.
- **Supabase** ([supabase.com](https://supabase.com)) — PostgreSQL + нэмэлт хэрэгсэл.
- **Railway, Render** — мөн үнэгүй PostgreSQL өгдөг.

> 💡 **Neon** эсвэл **Supabase**-ийг зөвлөе — бүртгээд connection string авахад л болно, суулгах хэрэггүй. Production-той ойролцоо.

---

## 3. Холбох хэрэгслүүд

### psql — командын мөр

PostgreSQL-тэй хамт ирдэг CLI:

```bash
psql -U postgres        # postgres хэрэглэгчээр холбогдох
# нууц үг асууна
```

Үндсэн psql командууд:
```sql
\l              -- бүх database жагсаах
\c mydb         -- mydb database руу холбогдох
\dt             -- хүснэгтүүд жагсаах
\d users        -- users хүснэгтийн бүтэц
\q              -- гарах
```

### GUI хэрэгслүүд

- **pgAdmin** — PostgreSQL-ийн албан ёсны GUI (суулгацтай хамт).
- **DBeaver** — олон DB дэмждэг түгээмэл, үнэгүй.
- **TablePlus** — гоё, хялбар (хязгаарлагдмал үнэгүй).
- Cloud (Neon/Supabase) нь өөрийн вэб засварлагчтай.

> Эхлэгчид **GUI** (pgAdmin/DBeaver)-ээр эхлэхэд хялбар — хүснэгт, өгөгдлийг нүдээр харна. Дараа нь psql, кодоор.

---

## 4. Эхний database үүсгэх

psql эсвэл GUI дотор:

```sql
CREATE DATABASE blog_app;
```

Тэр database руу холбогдох (psql):
```sql
\c blog_app
```

---

## 5. Эхний хүснэгт үүсгэх — `CREATE TABLE`

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  age INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

Задлая:
- **`SERIAL`** — автоматаар өсдөг бүхэл тоо (1, 2, 3...). Primary key-д тохиромжтой.
- **`PRIMARY KEY`** — энэ багана PK гэдгийг заана.
- **`VARCHAR(100)`** — хувьсах урттай текст, дээд тал нь 100 тэмдэгт.
- **`NOT NULL`** — хоосон байж болохгүй (заавал утга).
- **`UNIQUE`** — давтагдахгүй.
- **`INTEGER`** — бүхэл тоо.
- **`TIMESTAMP DEFAULT NOW()`** — анхдагчаар одоогийн цаг.

---

## 6. PostgreSQL-ийн өгөгдлийн төрлүүд

Түгээмэл төрлүүд:

| Төрөл | Тайлбар |
|-------|---------|
| `INTEGER` / `INT` | Бүхэл тоо |
| `SERIAL` | Автомат өсөх бүхэл тоо (id-д) |
| `BIGINT` | Том бүхэл тоо |
| `DECIMAL(10,2)` | Нарийвчлалтай тоо (мөнгө: 10 орон, 2 бутархай) |
| `VARCHAR(n)` | Хувьсах текст (хязгаартай) |
| `TEXT` | Хязгааргүй текст |
| `BOOLEAN` | true/false |
| `DATE` | Огноо |
| `TIMESTAMP` | Огноо + цаг |
| `JSONB` | JSON өгөгдөл (Postgres-ийн хүчтэй тал) |

> 💰 **Мөнгөнд `DECIMAL` ашигла**, `FLOAT` биш — float нь бутархай тооцоонд алдаа гаргадаг. Нягтлан, төлбөрт чухал.

---

## 7. Хүснэгт өөрчлөх, устгах

```sql
-- Багана нэмэх
ALTER TABLE users ADD COLUMN phone VARCHAR(20);

-- Багана устгах
ALTER TABLE users DROP COLUMN phone;

-- Хүснэгт устгах (БҮХ өгөгдөлтэй! болгоомжтой)
DROP TABLE users;
```

---

## 📝 Дүгнэлт

- **PostgreSQL** — хүчирхэг, найдвартай, нээлттэй эх SQL DB.
- Суулгах (pgAdmin-тай) эсвэл **cloud** (Neon/Supabase — зөвлөмж).
- Холбох: **psql** (CLI), **pgAdmin/DBeaver** (GUI).
- **`CREATE DATABASE`**, **`CREATE TABLE`**-аар үүсгэнэ.
- Гол төрлүүд: `SERIAL` (id), `VARCHAR`, `TEXT`, `INTEGER`, `DECIMAL` (мөнгө), `BOOLEAN`, `TIMESTAMP`, `JSONB`.
- Constraints: `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `DEFAULT`.
- `ALTER TABLE` өөрчлөх, `DROP TABLE` устгах.

---

## ✅ Дасгал

1. PostgreSQL суулга (эсвэл Neon/Supabase cloud дээр бүртгүүл).
2. GUI эсвэл psql-ээр холбогд, `blog_app` database үүсгэ.
3. `users` хүснэгт үүсгэ (id, name, email unique, age, created_at).
4. `posts` хүснэгт үүсгэ: id (SERIAL PK), title (VARCHAR NOT NULL), content (TEXT), created_at.
5. `\dt`, `\d users`-ээр хүснэгтүүдээ шалга (эсвэл GUI-аар хар).
6. `ALTER TABLE`-ээр `users`-д `phone` багана нэмээд, дараа нь устга.

---

➡️ Дараагийн хичээл: [`03-sql-basics.md`](./03-sql-basics.md)

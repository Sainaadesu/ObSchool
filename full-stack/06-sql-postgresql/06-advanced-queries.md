# 06 — GROUP BY, subquery, transaction

> SQL-ийн хүчирхэг боломжууд. Бүлэглэж тооцоолох, query дотор query, олон үйлдлийг аюулгүй гүйцэтгэх. Эдгээр нь бодит backend-д байнга хэрэгтэй.

## 🎯 Зорилго

- GROUP BY + aggregate функцууд
- Subquery (дэд асуулга)
- Transaction (гүйлгээ) — ACID

---

## 1. Aggregate функцууд — тооцоолох

Олон мөрөөс нэг утга тооцоолно:

```sql
SELECT COUNT(*) FROM users;              -- нийт тоо
SELECT AVG(age) FROM users;              -- дундаж нас
SELECT SUM(price) FROM products;         -- нийт үнэ
SELECT MIN(price), MAX(price) FROM products;  -- хамгийн бага/их
```

Aggregate функцууд: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`.

---

## 2. GROUP BY — бүлэглэж тооцоолох

Мөрүүдийг **бүлэглэж**, бүлэг бүрд тооцоолно. SQL-ийн чухал боломж:

```sql
-- Ангилал бүрийн бүтээгдэхүүний тоо
SELECT category, COUNT(*) AS count
FROM products
GROUP BY category;
```

Үр дүн:
| category | count |
|----------|-------|
| tech | 15 |
| furniture | 8 |
| food | 23 |

Олон тооцоолол:
```sql
SELECT
  category,
  COUNT(*) AS count,
  AVG(price) AS avg_price,
  MAX(price) AS max_price
FROM products
GROUP BY category;
```

> 🔑 Энэ нь MongoDB-ийн aggregation `$group`-тэй яг ижил санаа (Module 05-06). SQL-д илүү энгийн синтакс.

---

## 3. HAVING — бүлгийг шүүх

`WHERE` нь мөрийг шүүдэг, **`HAVING`** нь бүлгийг шүүнэ (GROUP BY-ийн дараа):

```sql
-- Зөвхөн 10-аас олон бүтээгдэхүүнтэй ангилал
SELECT category, COUNT(*) AS count
FROM products
GROUP BY category
HAVING COUNT(*) > 10;
```

> Ялгаа: `WHERE` нь бүлэглэхээс **өмнө** мөр шүүнэ, `HAVING` нь бүлэглэсний **дараа** бүлэг шүүнэ.

Бүрэн дараалал:
```sql
SELECT category, COUNT(*) AS count
FROM products
WHERE price > 1000          -- 1. мөр шүүх
GROUP BY category           -- 2. бүлэглэх
HAVING COUNT(*) > 5         -- 3. бүлэг шүүх
ORDER BY count DESC;        -- 4. эрэмбэлэх
```

---

## 4. Subquery — query дотор query

Нэг query-ийн үр дүнг өөр query дотор ашиглах:

```sql
-- Дунджаас өндөр үнэтэй бүтээгдэхүүнүүд
SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```

Дотор талын `(SELECT AVG(price) FROM products)` нь дундаж үнийг тооцоолж, гадна талын query түүнтэй харьцуулна.

Бусад жишээ:
```sql
-- Нийтлэл бичсэн хэрэглэгчид
SELECT name FROM users
WHERE id IN (SELECT DISTINCT user_id FROM posts);
```

`IN`-тэй subquery — "posts-д байгаа user_id-уудтай тохирох хэрэглэгчид".

> Subquery нь хүчтэй ч, заримдаа JOIN-ээр илүү тодорхой бичиж болдог. Хоёуланг мэдэж, тохиромжтойг сонго.

---

## 5. Transaction — гүйлгээ (МАШ чухал)

**Transaction** нь хэд хэдэн SQL үйлдлийг **нэг бүхэл** болгон гүйцэтгэнэ — **бүгд** амжилттай болно, эсвэл **бүгд** цуцлагдана. Дунд нь хагас үлдэхгүй.

> 💸 **Сонгодог жишээ — мөнгө шилжүүлэх:**
> 1. A данснаас 1000₮ хасах.
> 2. B дансанд 1000₮ нэмэх.
>
> Хэрэв 1 хийгдээд 2-ийн өмнө алдаа гарвал — мөнгө **алга болно**! Transaction нь "хоёулаа эсвэл нэг нь ч үгүй" гэж баталгаажуулна.

Эхлээд тусдаа practice database-д жишээ schema үүсгэ:

```sql
CREATE TABLE accounts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_name TEXT NOT NULL,
  balance BIGINT NOT NULL CHECK (balance >= 0)
);

CREATE TABLE transfers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  from_account_id BIGINT NOT NULL REFERENCES accounts(id),
  to_account_id BIGINT NOT NULL REFERENCES accounts(id),
  amount BIGINT NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (from_account_id <> to_account_id)
);

INSERT INTO accounts (owner_name, balance)
VALUES ('A', 10000), ('B', 5000);
```

Зөвхөн хоёр `UPDATE`-ийг `BEGIN/COMMIT` дотор хийх нь хангалтгүй: данс байхгүй, үлдэгдэл хүрэхгүй, хоёр request зэрэг ирэх, client retry хийхийг бас зохицуулна. Доорх нь **application + SQL хамт хэрэгжүүлэх загвар**:

```sql
BEGIN;

-- Нэг request retry болоход давхар шилжүүлэхгүй. Энэ key client/request бүрд unique.
INSERT INTO transfers (idempotency_key, from_account_id, to_account_id, amount, status)
VALUES ('transfer-2026-0001', 1, 2, 1000, 'pending')
ON CONFLICT (idempotency_key) DO NOTHING
RETURNING id;
-- Application яг 1 мөр буцсаныг шалгана. 0 бол өмнө боловсруулсан request:
-- ROLLBACK хийгээд өмнөх үр дүнг буцаана.

-- Нөлөөлөх хоёр мөрийг тогтсон дарааллаар lock хийж concurrent update-ээс хамгаална.
SELECT id, balance
FROM accounts
WHERE id IN (1, 2)
ORDER BY id
FOR UPDATE;
-- Application яг 2 мөр ирснийг шалгана; үгүй бол ROLLBACK.

-- Үлдэгдэл хүрсэн үед л хасна.
UPDATE accounts
SET balance = balance - 1000
WHERE id = 1 AND balance >= 1000
RETURNING id, balance;
-- Яг 1 мөр шинэчлэгдээгүй бол үлдэгдэл хүрээгүй: ROLLBACK.

UPDATE accounts
SET balance = balance + 1000
WHERE id = 2
RETURNING id, balance;
-- Яг 1 мөр шинэчлэгдээгүй бол destination алга: ROLLBACK.

UPDATE transfers
SET status = 'completed'
WHERE idempotency_key = 'transfer-2026-0001';

COMMIT;
-- Аль нэг шалгалт/statement алдаатай бол application COMMIT биш ROLLBACK хийнэ.
```

Schema талд `CHECK (balance >= 0)`, эерэг `amount`, account foreign key, `UNIQUE (idempotency_key)` constraint нэм. Мөнгийг floating point-оор бус хамгийн жижиг нэгжийн integer (мөнгө) эсвэл шаардлагатай precision-тэй `NUMERIC`-аар хадгал.

> `FOR UPDATE` нь сонгосон account мөрүүдийг transaction дуустал түгждэг. Бүх transfer account-аа ижил дарааллаар lock хийвэл deadlock-ийн эрсдэлийг багасгана. Энэ загвар ч production payment system-ийн бүрэн дизайн биш: ledger, audit, retry state, timeout, reconciliation, permission зэрэг нэмэгдэнэ.

- **`BEGIN`** — гүйлгээ эхлүүлэх.
- **`COMMIT`** — бүх өөрчлөлтийг баталгаажуулж хадгалах.
- **`ROLLBACK`** — бүх өөрчлөлтийг цуцалж, эхний байдалд буцаах.

---

## 6. ACID — transaction-ийн баталгаа

SQL database-ийн гол давуу тал бол **ACID** баталгаа:

- **A — Atomicity (бүрэн бүтэн):** бүгд эсвэл нэг нь ч үгүй.
- **C — Consistency (тогтвортой):** дүрэм (constraint) үргэлж хадгалагдана.
- **I — Isolation (тусгаарлалт):** isolation level-ийн зөвшөөрсөн хэмжээнд зэрэг гүйлгээний завсрын нөлөөг тусгаарлана. PostgreSQL-ийн default `READ COMMITTED` бүх anomaly-г арилгадаггүй.
- **D — Durability (бат бөх):** амжилттай commit-ийг DB-ийн durability/storage тохиргооны дагуу хадгална; backup/restore-ийг орлохгүй.

> 🔑 Санхүүгийн систем relational constraint, transaction, locking-ийг өргөн ашигладаг. Гэхдээ “SQL сонгосон = мөнгөний логик аюулгүй” биш; isolation, concurrency, idempotency, ledger, audit-аа зөв загварчлах ёстой. MongoDB зэрэг бусад DB ч transaction дэмждэг тул сонголтыг contract, query, consistency, operations-оор шийднэ.

---

## 7. Бүрэн жишээ — борлуулалтын тайлан

```sql
-- Хэрэглэгч бүрийн нийт зарцуулалт, эхний 5
SELECT
  users.name,
  COUNT(orders.id) AS order_count,
  SUM(orders.amount) AS total_spent
FROM users
INNER JOIN orders ON orders.user_id = users.id
WHERE orders.status = 'completed'
GROUP BY users.id, users.name
HAVING SUM(orders.amount) > 100000
ORDER BY total_spent DESC
LIMIT 5;
```

Энэ нэг query нь: JOIN + WHERE + GROUP BY + aggregate + HAVING + ORDER BY + LIMIT бүгдийг хослуулсан **бодит тайлан**. SQL-ийн хүчийг харуулж байна.

---

## 📝 Дүгнэлт

- **Aggregate:** `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`.
- **GROUP BY** — бүлэглэж тооцоолно (MongoDB `$group` шиг).
- **HAVING** — бүлгийг шүүнэ (WHERE мөрийг, HAVING бүлгийг).
- Дараалал: WHERE → GROUP BY → HAVING → ORDER BY.
- **Subquery** — query дотор query (`WHERE price > (SELECT AVG...)`).
- **Transaction:** `BEGIN ... COMMIT/ROLLBACK` — "бүгд эсвэл нэг нь ч үгүй".
- **ACID** (Atomicity, Consistency, Isolation, Durability) — SQL-ийн найдвартай байдлын баталгаа, мөнгөнд чухал.

---

## ✅ Дасгал

1. `products`-ийн ангилал бүрийн тоо, дундаж үнийг `GROUP BY`-аар гарга.
2. `HAVING`-ээр зөвхөн 5-аас олон бүтээгдэхүүнтэй ангиллыг ав.
3. Subquery-ээр дунджаас үнэтэй бүтээгдэхүүнүүдийг ол.
4. Хоёр дансны шилжүүлгийг `FOR UPDATE`, conditional debit, `RETURNING` row count, `ROLLBACK`-тай загварчил.
5. ROLLBACK-ийг турш: BEGIN → UPDATE → ROLLBACK хийгээд өөрчлөлт буцсаныг шалга.
6. Тайлангийн query бич: JOIN + GROUP BY + HAVING + ORDER BY хослуул.
7. Ижил idempotency key-г хоёр удаа оруулж, хоёр дахь хүсэлт дахин debit хийхгүйг шалга.

---

➡️ Дараагийн хичээл: [`07-orm-prisma.md`](./07-orm-prisma.md)

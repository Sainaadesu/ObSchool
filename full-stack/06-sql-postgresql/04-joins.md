# 04 — JOIN — хүснэгт нэгтгэх

> JOIN бол relational database-ийн **супер хүч**. Олон хүснэгтэд тархсан холбоотой өгөгдлийг нэг query-ээр нэгтгэж авна. SQL-ийн хамгийн чухал ур чадваруудын нэг.

## 🎯 Зорилго

- JOIN яагаад хэрэгтэйг ойлгох
- INNER, LEFT, RIGHT JOIN-ийн ялгаа
- Олон хүснэгт нэгтгэх

---

## 1. Яагаад JOIN хэрэгтэй вэ?

Module 06-01-ийг сана: relational загварт өгөгдлийг **тусдаа хүснэгтэд** хадгалж, foreign key-ээр холбодог.

`users`:
| id | name |
|----|------|
| 1 | Bat |
| 2 | Saraa |

`posts`:
| id | title | user_id |
|----|-------|---------|
| 1 | "Эхний" | 1 |
| 2 | "Хоёр дахь" | 1 |
| 3 | "Саарагийнх" | 2 |

Асуудал: "Нийтлэл бүрийг **зохиогчийн нэртэй хамт**" авах. Нийтлэлд зөвхөн `user_id` (1, 2) байгаа, нэр байхгүй. **JOIN** нь хоёр хүснэгтийг холбож, нэрийг авчирна.

> 🔑 JOIN бол MongoDB-ийн `populate`/`$lookup`-тэй ижил санаа, гэхдээ SQL-д илүү хүчтэй, уян хатан.

---

## 2. INNER JOIN — нийтлэг мөрүүд

Хоёр хүснэгтийн **тохирох** мөрүүдийг нэгтгэнэ:

```sql
SELECT posts.title, users.name
FROM posts
INNER JOIN users ON posts.user_id = users.id;
```

Үр дүн:
| title | name |
|-------|------|
| Эхний | Bat |
| Хоёр дахь | Bat |
| Саарагийнх | Saraa |

Задлая:
- `FROM posts` — гол хүснэгт.
- `INNER JOIN users` — холбох хүснэгт.
- `ON posts.user_id = users.id` — **хэрхэн** холбох (foreign key = primary key).

> `INNER JOIN` нь **хоёуланд тохирох** мөрийг л буцаана. Хэрэв нийтлэл байхгүй хэрэглэгч байвал, тэр хэрэглэгч гарч ирэхгүй.

---

## 3. LEFT JOIN — зүүн талыг бүгдийг

Зүүн хүснэгтийн **бүх** мөрийг авна, баруунд тохирол байхгүй ч (тэр үед `NULL`):

```sql
SELECT users.name, posts.title
FROM users
LEFT JOIN posts ON users.id = posts.user_id;
```

Хэрэв "Dorj" нэртэй, нийтлэлгүй хэрэглэгч байвал:
| name | title |
|------|-------|
| Bat | Эхний |
| Bat | Хоёр дахь |
| Saraa | Саарагийнх |
| Dorj | NULL |

> Dorj нийтлэлгүй ч гарч ирсэн (title = NULL). "Бүх хэрэглэгчийг, нийтлэлтэй эсэхээс үл хамааран" авахад LEFT JOIN.

---

## 4. JOIN-ийн төрлүүд (диаграм)

```
INNER JOIN          LEFT JOIN           RIGHT JOIN
  A ∩ B             A бүгд + тохирол    B бүгд + тохирол
   ___                ___                  ___
  /A X\              /A X B\              /A X B\
  \ B /              \___/  (B-гүй)       (A-гүй) \___/

INNER: зөвхөн тохирол
LEFT:  A-гийн бүгд + B-гийн тохирол (B байхгүй бол NULL)
RIGHT: B-гийн бүгд + A-гийн тохирол (A байхгүй бол NULL)
```

- **INNER JOIN** — зөвхөн хоёуланд тохирох.
- **LEFT JOIN** — зүүний бүгд + баруунаас тохирох.
- **RIGHT JOIN** — баруунгийн бүгд + зүүнээс тохирох (LEFT-ийн эсрэг, ховор).
- **FULL JOIN** — хоёр талын бүгд.

> Практикт **INNER** ба **LEFT** хамгийн их хэрэглэгддэг. Эдгээр хоёрыг сайн ойлгоход хангалттай.

---

## 5. Олон хүснэгт нэгтгэх

Хоёроос олон хүснэгт холбож болно:

```sql
SELECT
  posts.title,
  users.name AS author,
  comments.text AS comment
FROM posts
INNER JOIN users ON posts.user_id = users.id
INNER JOIN comments ON comments.post_id = posts.id;
```

Энэ нь нийтлэл + зохиогч + сэтгэгдлийг нэг query-ээр нэгтгэнэ.

> `AS` нь баганад түр нэр (alias) өгнө — `users.name AS author`. Үр дүн уншихад тустай.

---

## 6. JOIN + WHERE + ORDER BY

JOIN-ийг бусад зүйлтэй хослуулна:

```sql
SELECT users.name, posts.title, posts.created_at
FROM posts
INNER JOIN users ON posts.user_id = users.id
WHERE users.age >= 18
ORDER BY posts.created_at DESC
LIMIT 10;
```

"Насанд хүрсэн хэрэглэгчдийн хамгийн сүүлийн 10 нийтлэлийг зохиогчийн нэртэй хамт".

---

## 7. Alias-аар богиносгох

Урт хүснэгтийн нэрийг богино alias-аар:

```sql
SELECT p.title, u.name
FROM posts AS p
INNER JOIN users AS u ON p.user_id = u.id;
```

`posts AS p`, `users AS u` — дараа нь `p.title`, `u.name` гэж богино бичнэ. Том query-д тустай.

---

## 📝 Дүгнэлт

- **JOIN** = олон хүснэгтэд тархсан холбоотой өгөгдлийг нэгтгэх (relational-ийн супер хүч).
- `JOIN ... ON хүснэгт1.fk = хүснэгт2.pk` — хэрхэн холбох.
- **INNER JOIN** — зөвхөн хоёуланд тохирох.
- **LEFT JOIN** — зүүний бүгд + баруунаас тохирох (байхгүй бол NULL).
- RIGHT, FULL — ховор. INNER, LEFT хамгийн чухал.
- Олон хүснэгт холбож болно. **`AS`** alias-аар богиносго.
- JOIN + WHERE + ORDER BY + LIMIT хослоно.

---

## ✅ Дасгал

`users`, `posts`, `comments` хүснэгтэд (foreign key-тэй):

1. `INNER JOIN`-ээр нийтлэл бүрийг зохиогчийн нэртэй хамт ав.
2. `LEFT JOIN`-ээр **бүх** хэрэглэгчийг, тэдний нийтлэлтэй (эсвэл NULL) хамт ав.
3. Нийтлэлгүй хэрэглэгч нэмж, LEFT JOIN-д NULL гарч ирэхийг шалга.
4. 3 хүснэгт (posts + users + comments) нэгтгэж, нийтлэл-зохиогч-сэтгэгдлийг ав.
5. JOIN + WHERE-ээр "тодорхой нэг хэрэглэгчийн бүх нийтлэл"-ийг ав.
6. Бод: "бүх хэрэглэгчийг, захиалга байхгүй ч хамт" гэвэл INNER эсвэл LEFT аль нь вэ?

---

➡️ Дараагийн хичээл: [`05-constraints-relations.md`](./05-constraints-relations.md)

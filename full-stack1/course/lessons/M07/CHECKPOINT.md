# M07 CHECKPOINT — Шинэ DB-ээс баталгаатай data access хүртэл

Энэ нь долоон хичээлийн бие даасан гарах шалгалт. Заасан fixture-ийг ажиллуулсан нь өөрийн SQL, schema, transaction-г эзэмшсэний нотолгоо биш. AI шаардлага ба review өгч болно; бүх schema/repository-г суралцагчийн өмнөөс урьдчилж бүтээхгүй.

## Хүрээ ба шинэ ажил

Өөрийн P2 суралцах самбарын memory data access-г PostgreSQL хувилбартай болго. Users/projects/tasks холбоотой; Task id number, title string, done boolean; SQL due_at nullable timestamptz → API dueDate ISO string/null. Priority-г энэ шалгалтад урьдчилж нэмэхгүй.

Шилжүүлэлтийн шинэ шаардлага: төсөл бүрт task-гүй байсан ч нийт/дууссан/хугацаа хэтэрсэн тоо харуулдаг SQL тайлан гарга. Reference time-ийг параметрээр өгнө; тестийн үр дүн өнөөдрийн өдрөөс хамаарахгүй. Full frontend/auth хийлгүй SQL/repository түвшинд нотолж болно.

Сургалтын dedicated cluster эсвэл өөрийн тусгаарласан test DB хэрэглэ. Хуучин cluster/data/credentials, demo DB-г reset хийхгүй. Ямар database/schema-г өөрчилж байгааг query-ээр батлахаас өмнө destructive reset ажиллуулахгүй.

## Заавал хангах нотолгоо

| Чадвар | Бодитоор харуулах зүйл |
|---|---|
| Загвар | Нэг мөр/багана, төрөл, PK/FK, optional deadline; task→project→owner холбооны зураг. Зориудын давхардал байвал хамгаалах constraint. |
| CRUD | SELECT/WHERE/order/limit; INSERT/UPDATE/DELETE RETURNING; өөрчлөгдөөгүй бусад мөр; 0 rows зам. |
| JOIN ба NULL | Task-гүй project-ийн 0 тоо, done/overdue-ийн зөв нөхцөл, `IS NULL`, aggregate filter/HAVING-ийн нэг хэрэглээ. |
| Constraint | Unique, not-null, check, FK тус бүр negative case; owner/project зөрөх мөрийг DB татгалзана. |
| Давтан бэлтгэх | Хоосон test DB → migration → seed → query; хоёр дахь apply давхардахгүй; applied файлыг чимээгүй засахгүй. |
| Transaction | Хоёр дахь SQL унахад эхний өөрчлөлт rollback; нэг client; error замд release. |
| Concurrency | Invariant-аа тоогоор нэрлэ; доорх 2 нөөц/5 хүсэлтийн кейс; unsafe хувилбарыг тест илрүүлнэ. |
| Isolation/retry | 40001/40P01-ийн аль нэгийг бодитоор гаргаж, бүтэн transaction retry/rollback-ийг тайлбарла; bounded оролдлого, гаднын side effect-ийн хязгаар. |
| Index/EXPLAIN | Ижил data/query/result; before-after actual plan/time; cost ба ms ялгаатай; тогтвортой pagination/tie-breaker. |
| Repository | Parameterized values, owner-scoped үйлдэл, injection өгөгдөл хэвээр; demo DB-ээс тусдаа test identity. |

## Гол кейсүүд

1. Нэр давхар task-уудын нэг ID-г өөрчил/устга; нөгөө нь хэвээр.
2. Дутуу title, NULL done, байдаггүй project, өөр owner/project хос, давхар email тус бүр хадгалахгүй.
3. Хугацаа байхгүй task, дууссан боловч deadline өмнө task, яг reference time-тэй task, task-гүй project-ийг ялга.
4. Нэмэлт apostrophe/injection мэт title: SQL бүтэц өөрчлөгдөхгүй, бусад table хэвээр.
5. Нэг transaction-ийн эхний update зөв, дараагийн insert FK зөрчилтэй → эхний update үлдэхгүй.
6. Dedicated fixture 2 нөөцтэй, 5 **өөр connection-ийн** зэрэг хүсэлт → яг 2 success, remaining=0, booking=2. Booking insert унахад decrement буцна. Зөвхөн remaining>=0 шалгах хангалтгүй.
7. Олон query-г ганц connection дээр Promise.all хийж «зэрэг» гэж нэрлэхгүй; үнэхээр давхацсан read/update үүсгэ.
8. Index хэмжилт: өгөгдлийн хэмжээ/тархалт, DB version, SQL, ижил rows; timing нь local observation гэж тэмдэглэ.
9. Ижил created_at-тай хоёр мөрийг cursor-ийн хоёр талд тавь: дараагийн page давхардах/алдахгүй, хоосон/сүүлийн page гэрээ тодорхой.
10. Test reset command буруу URL дээр fail-fast; demo эсвэл production data-д хүрээгүйг батал.

Кейс бүрийн input, expected, actual, авсан тусламжийг хадгал. Лог дээр PASS гэж бичигдсэн ганц мөр нь SQL үнэхээр зөв кейсийг шалгасныг дангаараа нотлохгүй; тестийн код/DB query-г мөн харна.

## Үнэлгээ

FULLSTACK_PLAN-ийн дөрвөн үзүүлэлт тус бүр 0–2: тайлбар, хэрэгжүүлэлт, алдаа засалт, шилжүүлэн хэрэглэх. Тэнцэх: нийт ≥7/8; хэрэгжүүлэлт ба шилжүүлэлт тус бүр 2; аль ч 0 биш; дээрх зайлшгүй нотолгоо бүр хангагдсан. Өөр хэрэглэгчийн өгөгдөлд буруу хандах, constraint тойрох, overselling, data алдах асуудлыг нийлбэр оноогоор нөхөхгүй.

Шалгалтын тайлбарын хэсэгт асуу:

- Нэг task-ийн DB мөр API DTO болох замд due_at/Date/dueDate хэрхэн хувирдаг вэ?
- Query syntax зөв мөртлөө JOIN яагаад буруу тоо гаргаж болох вэ?
- Transaction байхад unsafe reservation яагаад буруу вэ? Яг аль WHERE/lock invariant хамгаалж байна вэ?
- 40001 дээр ямар уншилт/шийдвэр дахин хийгдэх вэ?
- Index нэмэх нь ямар read-д тусалж, ямар write зардал нэмэв?

## Нөхөх маршрут

- Мөр/холбоо ойлгомжгүй → M07-01-ийн 3,2,5 мөртэй загвар.
- Predicate/олон мөр өөрчлөх bug → M07-02, эхлээд SELECT expected IDs.
- Zero-task хэрэглэгч/NULL/count → M07-03, intermediate LEFT JOIN мөрүүд.
- Constraint/migration → M07-04, шинэ хоосон schema дээр rebuild + negative test.
- Rollback/oversell/retry → M07-05, 1 нөөц/2 хүсэлтийн хамгийн жижиг кейс.
- Plan/cursor → M07-06, тогтмол жижиг data ба ижил timestamp.
- Pool/parameters/DTO → M07-07, нэг query ба throwing transaction-ийн test.

Тусламжтай зассаныг дараагийн ойролцоо өөр ажлаар бие даан батална. Хуучин шийдлээ ижил input-ээр дахин ажиллуулсан төдийд transfer гэж үнэлэхгүй.

```text
ID: M07 CHECKPOINT
Орчин/version; DB/schema identity:
Өөрийн schema/migrations/repository/test файлууд:
Ажиллуулсан команд, бодит дүн:
Зайлшгүй кейс бүрийн нотолгоо:
Тусламж авсан хэсэг:
Тайлбар/хэрэгжүүлэлт/debug/transfer: _ / _ / _ / _
Дутуу эсвэл нөхөх зүйл:
Дараагийн ID: M08-01 (тэнцсэн үед)
```

Энэ файл шалгах requirement; суралцагчийн оноо/чадварыг урьдчилан бөглөөгүй.

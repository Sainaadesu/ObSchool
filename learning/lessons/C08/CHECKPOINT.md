# C08 · Python API ба өгөгдлийн бүтэн зам — бие даасан checkpoint

Холбогдох нэгжүүд: [C08-01](C08-01.md) · [C08-02](C08-02.md) · [C08-03](C08-03.md). Модулийн prerequisite ба цаг: [ROADMAP](../../../ROADMAP.md).

Энэ нь суралцагчийн дараа хийх ажил; бэлэн шийдэл биш. Тухайн нэгжүүдийн шаардлагатай суурийг нотолсны дараа эхэл. Албан ёсны баримт, өөрийн тэмдэглэл, debugger ашиглаж болно. Hint/код авсан хэсгийг assisted гэж ялга; шинэ өөрчилсөн ажлыг өөрөө хамгаалж байж independent гэж бүртгэнэ.

## Хийх бодит ажил

Өөрийн W3 серверийн нэг урсгалыг Python/FastAPI → PostgreSQL-аар холбо. Request/response/schema/status/error гэрээг урьдчилан бич.
Connection/pool, transaction/migration, parameterized query хэрэглэ. Client хариуг аваагүй үед хадгалсан эсэхийг дур мэдэн амлахгүй.
Хоёр хэрэглэгчтэй нэг maintained auth сонголт хийж, таних ба resource бүрийн эрх шалгахыг ялга. Expiry/logout/revocation-ийг хадгалж дахин replay тестлэ.
Bearer-only бол cookie-only хүсэлт auth болохгүйг шалга; cookie session сонговол CSRF/session rotation хамгаалалтыг нэм. Нууц түлхүүр client/log/repo-д орохгүй.

## Зайлшгүй шалгах нөхцөл

Хэвийн: own create/read/update; valid input хадгалагдана.
Зааг: missing ID, хоосон жагсаалт, expiry boundary, ижил хүсэлт дахих.
Алдаа: буруу schema, forged owner, бусдын ID, wrong/revoked/expired token, хоёр дахь SQL унах.
Шинэ шаардлага: шинэ field нэмэх migration ба буруу payload-тай давтагдсан request-ийн зөрчил.

Хүлээлтийг тестийн үр дүн харахаас өмнө бич. Зөвхөн энгийн happy path эсвэл нэг ногоон test нь бүх шалгуурыг нотлохгүй.

## Хүлээлгэн өгөх нотолгоо

API/DB тест, хоёр хэрэглэгчийн эрхийн нотолгоо, lifecycle-ийн команд/үр дүн, өөрийн тайлбар. RAM revocation fixture нь restart-д тэсвэртэй session store биш.

Файл/commit, команд, орчин/хувилбар, expected ба actual, тусламж, шалгаагүй хүрээг root PROGRESS-д холбо. Өөрийн эх өгөгдөл ба бусдын үндсэн санг өөрчлөх/устгахгүй. Public publish/төлбөр энэ checkpoint-ийн автомат алхам биш.

## Үнэлгээ ба төгсөх хил

Тайлбарлах / хэрэгжүүлэх / алдаа засах / өөр нөхцөлд хэрэглэх тус бүр 0–2. 0 нь нотолгоогүй, 1 нь тусламжтай/дутуу, 2 нь бие даасан. Нийт ≥7/8, хэрэгжүүлэлт ба шилжүүлэлт тус бүр 2; дээрх зайлшгүй кейсүүд бүгд батлагдсан үед модулийг давна. Ноцтой эрх/нууц/өгөгдлийн алдааг нийлбэр оноогоор нөхөхгүй.

Тэнцээгүй бол яг дутуу нэгжийг нөхөж, нэг өөрчилсөн шинэ ажилд дахин шалгана. Бүх курсыг эхнээс нь давтахгүй. Материал бэлэн, жишээний тест ногоон гэдгээр суралцагчийн ахицыг ахиулахгүй.

## 2026-11-12 — C08-04 нэмэлтийн нотолгоо

[C08-04](C08-04.md) · [Суулт](SESSIONS.md#c08-04)

Password login→persistent registry/revoke/throttle→owner deny. Generic error, cookie-only deny, expiry, logout replay, ижил key-тэй restart, account/IP rollback, өөр owner deny ба secret-safe startup/response-ийг тайлбарлаж тестлэнэ.

Багшийн fixture/AI код/ногоон тест нь өөрийн бие даасан кейсийг орлохгүй. Command/config/version, expected/actual, авсан тусламж, ажиллуулаагүй хүрээг бодитоор тэмдэглэ.

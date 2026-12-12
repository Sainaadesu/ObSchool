# ARCH-04 · Data model, transaction, consistency

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **data invariant, schema constraint, transaction ба permission matrix-ийг нэг урсгалд холбоно**. Сууриа шалгах жижиг ажил: нэг номыг2 user зэрэг reserve хийхэд аль DB дүрэм эвдрэхийг хэл. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

App “ном сул” гэж уншаад дараа reserve insert хийдэг бол хоёр request хоёулаа сул харж болно. Invariant нь нэг copy-д нэг active reservation. Түүнийг зөвхөн UI эсвэл application-ийн өмнөх read-д найдахгүй, өгөгдлийн зөв boundary дээр хамгаална.

Schema нь entity,key,foreign key,nullable/unique/check дүрмийг илэрхийлнэ. Transaction нь хэдэн өгөгдлийн өөрчлөлтийг хамт commit/rollback хийх хязгаар. Isolation нь concurrent transaction-уудын observation/effect-д ямар баталгаа өгөхийг тогтооно. Нэг transaction байлаа ч бүх business invariant зөв хамгаалагдсан гэж үзэхгүй.

Permission matrix нь actor×operation×resource ownership-ийн зөвшөөрлийг тогтооно. Session дахь A user B-ийн reservation ID-г мэдсэн ч update эрхгүй. Request бүрд permission шалга,DB constraint ба application response хоёрыг нийцүүл. Secret/admin role-ийг app runtime-д хэрэглэхгүй.

## Багшийн алхамчилсан жишээ

Багш active reservation дээр unique copy_id дүрэм эсвэл copy row-ийн atomic conditional update сонгоно. Хоёр concurrent request-д нэг success,нөгөө conflict гэсэн contract. Operation+receipt нэг transaction-д байх бол reply loss retry өмнөх result-ийг буцааж болно. Foreign key оршин буй copy/user-ийг хамгаална,харин ownership permission-ийг foreign key дангаар шийдэхгүй.

## Хязгаар ба түгээмэл алдаа

PostgreSQL isolation/constraint-ийг source-оор тулгасан; энэ хичээл шинэ DB race run хийсэн мэт тайлагнахгүй. SQLite fixture-ийн үр дүн PostgreSQL isolation proof биш.

## Чиглүүлэгтэй дадлага

Copy/reservation/user schema зураг,3invariant,transaction boundary,2 user permission matrix гарга.

**Hint 1:** “Check дараа write” хооронд өөр request орж болохыг зур.

**Hint 2:** Permission ба referential integrity хоёр тусдаа.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Reservation cancel+notification event зэрэг commit шаардлага нэм. Schema,transaction,request ownership,duplicate/crash tests-ийг шинэчил.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-04/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **schema/key/constraint,invariant,concurrency contract,transaction boundary,request-level negative permission cases**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «foreign key яагаад ownership permission-ийг орлохгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [PostgreSQL18 Constraints](https://www.postgresql.org/docs/18/ddl-constraints.html) — 5.5.1 CHECK;5.5.3 UNIQUE;5.5.5 Foreign Keys. 2026-11-12-нд нээж шалгасан хүрээ: row/relation constraint-ийн текст; шинэ production DB үүсгээгүй.
- [PostgreSQL18 Transaction Isolation](https://www.postgresql.org/docs/18/transaction-iso.html) — 13.2.1 Read Committed;13.2.3 Serializable. 2026-11-12-нд нээж шалгасан хүрээ: transaction concurrency ба retry нөхцөл; actual isolation evidence тусдаа.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-05](ARCH-05.md).

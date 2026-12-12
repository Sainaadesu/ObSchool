# ARCH-05 · Cache, queue, async workflow

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **cache эсвэл queue-г тодорхой stale/duplicate contract ба test-тэй сонгоно**. Сууриа шалгах жижиг ажил: DB шинэчлэгдсэн ч cached old value харагдах timeline зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Catalog байнга уншигдаж,ховор өөрчлөгдвөл cache нь DB ачаалал багасгаж болно. Гэхдээ cache state DB-тэй түр зөрнө. TTL нь cached entry-г хэр удаан fresh гэж үзэх policy; тухайн хугацаанд хамгийн шинэ гэсэн guarantee биш. Invalidation нь write-ийн дараа хуучин entry-г устгах/шинэчлэх арга боловч crash/race-тай.

Private note cache-д key зөвхөн noteID байвал userA-ийн response userB-д очих эрсдэлтэй. Identity/permission-aware scope ба no-store/private header-ийн утгыг зөв сонгоно. HTTP cache-control ба өөрийн in-memory dict cache яг ижил system биш.

Queue нь ажил хожим хийх боломж өгдөг ч duplicate delivery,ordering,retry,poison-message,backpressure-ийн contract нэмнэ. Producer success нь job effect дууссан гэсэн үг биш. Job status/receipt,consumer dedup,outbox-ийн atomic boundary хэрэгтэй байж болно.

## Багшийн алхамчилсан жишээ

Багш catalog title v1-ийг TTL60s cache хийв. t10 DB v2, t20read cachev1 гэвэл заасан stale allowance дотор байж болно. Гэвч reservation availability-г60s хуучнаар success болгох нь business correctness эвдэнэ; write DB boundary дээр дахин шалгана. Queue notification e7 хоёр хүрвэл consumer receipt-тай нэг effect,receipt үгүй бол duplicate message үүснэ.

## Хязгаар ба түгээмэл алдаа

Cache hit өндөр нь user correctness батлахгүй. TTL/private нь authorization орлохгүй. Queue нь magically exactly-once биш.

## Чиглүүлэгтэй дадлага

Нэг catalog cache эсвэл notification queue сонго. Freshness/retry/error/key scope/invalidation-or-dedup contract ба2negative test бич.

**Hint 1:** Хуучин утга зөвшөөрөхгүй operation-д cache-ийг authority болгохгүй.

**Hint 2:** Queue delivery count ба durable effect count-ийг ялга.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Permission revoke эсвэл cache invalidation failure шинэ нөхцөлд хувийн data leak/stale action-ийг хаах test/strategy гарга.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-05/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **нэг хэрэгцээнд тулгасан сонголт,TTL/stale эсвэл retry/dedup,key ownership,negative cases,crash gap ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «cache-ийн TTL яагаад freshest value гэсэн баталгаа биш вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [RFC9111 HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html) — §3 Storing Responses;§4.2 Freshness;§5.2 Cache-Control. 2026-11-12-нд нээж шалгасан хүрээ: fresh/stale/private/no-store-ийн утга; манай synthetic cache HTTP conformant cache биш.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-06](ARCH-06.md).

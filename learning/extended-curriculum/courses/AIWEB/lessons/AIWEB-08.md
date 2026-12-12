---
course_id: AIWEB
unit_id: AIWEB-08
material_status: source_checked
prepared_date: 2026-11-12
---
# AIWEB-08 · Нэвтрэх ба эрх

[Курс](../README.md) · [Суулт](../SESSIONS.md#aiweb-08) · [Шалгуур](../CHECKPOINT.md)

## Хэн бэ, юу хийж болох вэ?

Амар нэвтэрсэн гэдэг нь Батын тэмдэглэлийг уншиж болно гэсэн үг биш. Эхний асуулт нь хүн хэн болохыг шалгах authentication; дараагийнх нь яг энэ хүсэлтээр яг энэ объектод ямар үйлдэл зөвшөөрөх authorization. Хоёрыг UI дээр «нэвтэрсэн» гэсэн boolean-д нэгтгэвэл ID солиход өгөгдөл задарч болно.

Сервер шалгасан session-оос owner-г тогтооно. Client-ийн `owner_id`, URL, hidden input нь хүсэлтийн өгөгдөл. Тэдгээрийг identity-ийн нотолгоо болгохгүй. Номын нийтлэг мэдээлэл ба хувийн note-ийн permission тусдаа. Мөн list, detail, update, delete, export гэсэн бүх замд ижил бодлого мөрдөх шаардлагатай; ганц GET зөв байх нь хангалтгүй.

## Эрхийн хүснэгтээс тест гаргах

| Хэн | Ямар объект | Үйлдэл | Хүлээлт |
| --- | --- | --- | --- |
| Нэвтрээгүй | Хувийн note | Унших | Auth шаардлагатай; өгөгдөлгүй |
| A | A-ийн note | Унших/засах | Дүрмийн дагуу зөвшөөрнө |
| B | A-ийн note | Унших/засах | Өгөгдөлгүй татгалзана |
| A | Байхгүй note | Унших | Аюулгүй алдаа |
| Хугацаа дууссан A | A-ийн note | Унших | Session хүчингүй |

403 эсвэл existence нуудаг 404 сонгохдоо бодлогоо тууштай баримтал. Нэг статус өөрөө permission-ийн баталгаа биш: хариуны body, log, cache, DB өөрчлөлтөд мэдээлэл задраагүйг бас шалгана. Deny by default гэдэг нь ил зөвшөөрсөн дүрэм байхгүй үед татгалзах зарчим.

## Багшийн password→session жишээ

[C08-04](../../../../lessons/C08/C08-04.md) ба [quality-bridge README](../../../../examples/C08/quality-bridge/README.md) нь хоёр synthetic account-аар номын картыг уншдаг өөр жишээ. Password-ийг maintained Argon2 implementation-аар шалгаад JWT гаргана; persistent PostgreSQL registry нь session expiry/revoke/owner-ийг request бүрд тулгана. JWT signature зөв байх нь тэр session logout хийгдээгүй гэсэн баталгаа биш. Энэ жишээнд registry нэмж тэр асуудлыг шийдсэн.

Password plaintext DB/log/chat-д байхгүй. Browser token RAM-д байдаг; хуудсыг дахин нээхэд шинэ нэвтрэлт шаардаж болно. Энэ сонголт нь XSS-ийг арилгадаггүй; ажиллаж буй script эрхтэй хүсэлт хийж чадна. Өөр бүтээгдэхүүний cookie session сонголтод CSRF, cookie attributes, lifecycle-ийн шинэ шалгалт хэрэгтэй. Bearer-only жишээг бүх auth-ийн ганц зөв загвар гэж үзэхгүй.

Багшийн шалгах дараалал: A нэвтрэх→өөрийн карт 200→B-ийн карт 404→logout204→хуучин token401→B-ийн session хэвээр 200. Үүнээс UI form-ийн focus эсвэл account recovery батлагдахгүй. Энэ удаагийн fresh required-DB/HTTP/browser API шалгалтын хүрээ BUILD_STATUS-д бий.

## Session амьдралын мөчлөг

Үүсгэх, хүчинтэй хугацаа, request бүрийн шалгалт, logout/revoke, хуучин session цэвэрлэх, password өөрчлөлт/recovery үед юу болохыг тодорхойл. Rate limit нь account ба peer хоёр талаас abuse-ийг хязгаарлаж болох боловч proxy header-ийг client өөрчилдөг бол peer бодлого эвдэрнэ. Direct fixture нь forwarded header-т итгэхгүй. Production trusted proxy-ийн жагсаалтыг тусдаа зөв тогтоох ёстой.

## Дэмжлэгтэй ажил

Өөрийн app-ын note list/detail/update гэсэн гурван endpoint-д A/B/guest матриц гарга. Hint: list endpoint-ийн `WHERE owner_id` дутуу бол detail guard байгаад ч хамгаалахгүй.

## Бие даасан өөрчилсөн ажил

Зөвхөн унших эрхтэй shared note feature нэмэгдлээ. Эзэн edit хийж болно, урилгатай хүн read л хийнэ, урилгыг цуцалсан дараагийн request татгалзана. Матриц, session ба share permission-ийн ялгаа, шууд API negative тестүүдээ гаргаж жижиг хэрэгжүүлэлт хий. Ерөнхий «admin бүхнийг үзнэ» дүрэм тааж нэмэхгүй.

## Өөрийгөө шалгах ба дараагийн алхам

UI товч нуусныг permission гэж андуураагүй юу? Cookie/Bearer загварын ялгаа, session revoke-ийн хязгаарыг өөрийн үгээр хэлээд [AIWEB-09](AIWEB-09.md)-т abuse/validation эрсдэлтэй холбо.

## Эх ба шалгасан хүрээ

2026-11-12: [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), Deny by Default/Every Request/Test Cases; [ASVS5.0.0 V8](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x17-V8-Authorization.md), 8.1.1 ба V8.2; [V6 Authentication](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x15-V6-Authentication.md), 6.1.1. Эдгээрийг сурах матрицад тохируулсан; ASVS бүх түвшнийг хангасан certificate биш.

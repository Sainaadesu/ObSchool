# ARCH-10 · Architecture review ба шинэ нөхцөл

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **зураг/ADR/evidence-г шинэ workload эсвэл data-loss шаардлагад тулган дахин шийднэ**. Сууриа шалгах жижиг ажил: өөрийн хамгийн чухал3assumption ба revisit trigger-ийг нэрлэ. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Эцсийн review нь “зураг гоё юу?” гэдгээс илүү requirement бүр хаана хэрэгжиж,ямар evidence-ээр дэмжигдэж байгааг харна. Context/component/dataflow,schema/transaction,permission matrix,SLO/failure/restore,cost болон prototype нэг шийдвэрийн dossier болно.

Шинэ workload эсвэл RPO requirement ирэхэд өмнөх ADR-ийг дахин унш. Өмнөх assumption хэвээр,өөрчлөгдсөн,мэдэхгүй гэсэн3 ангилал хий. Шийдвэрийг заавал солих албагүй;шинэ нөхцөлд яагаад хэвээр зөв эсвэл одоо өөрчлөх хэрэгтэйг evidence-ээр хамгаална.

Trade-off нь зайлшгүй gate-ийг алгасах шалтаг биш. Permission/data-integrity/a11y/restore-ийн тодорхой шалгуур хангагдаагүй бол “хурдан/хямд” давуу талтай байлаа ч release acceptance дутуу. Review нь хийгдээгүй live/cloud/runtime-ийг pending гэж хадгалж,дараагийн бодит шалгалтыг нэрлэнэ.

## Багшийн алхамчилсан жишээ

Багш RPO24 цаг гэж төлөвлөсөн системд RPO5 минут шинэ шаардлага авлаа. Өдөрт1backup дангаараа хангалтгүй болж log shipping/backup frequency/restore procedure-ийн шинэ сонголт хэрэгтэй. Replica нэмэх нь logical delete recovery-г автоматаар шийдэхгүй. Cost/operation complexity/RTO rehearse-ийн нөлөөг ADR-д нэмнэ. Actual restore run-гүй “5 минут хангана” гэж батлахгүй.

## Хязгаар ба түгээмэл алдаа

Энэ курс architecture reasoning-ийн суурь. Том company scale/provider certification/production approval өгсөн гэж үзэхгүй. Capstone нь өмнөх бүх unit автоматаар тэнцсэн нотолгоо биш.

## Чиглүүлэгтэй дадлага

Requirement→design→evidence→limit→revisit trigger хүснэгт хий.3 хамгийн эрсдэлтэй gap-д next check нэрлэ.

**Hint 1:** Зураг дээрх component бүр requirement эсвэл operation evidence-тэй холбоотой байх ёстой.

**Hint 2:** Шинэ requirement-д cost ба recovery burden ч өөрчлөгдөнө.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Багшийн RPO жишээнээс өөр workload growth эсвэл privacy/availability requirement сонго. Шинэчилсэн ADR,prototype/failure evidence,remaininglimits-тай architecture хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-10/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **coherent dossier,requirement/evidence mapping,new assumption decision,mandatory gates,actual/pending boundary ба later recall ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «шинэ requirement ирэхэд өмнөх ADR-ийн ямар хэсгийг эхэлж дахин шалгах вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Google SRE Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — Indicators; Objectives; Collecting Indicators. 2026-11-12-нд нээж шалгасан хүрээ: хэрэглэгчийн үр дүнтэй SLI/SLO холбоход хэрэглэсэн; манай uptime батлаагүй.
- [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — The Four Golden Signals; Worrying About Your Tail. 2026-11-12-нд нээж шалгасан хүрээ: latency/traffic/errors/saturation ба tail; monitoring platform суулгаагүй.
- [PostgreSQL18 Constraints](https://www.postgresql.org/docs/18/ddl-constraints.html) — 5.5.1 CHECK;5.5.3 UNIQUE;5.5.5 Foreign Keys. 2026-11-12-нд нээж шалгасан хүрээ: row/relation constraint-ийн текст; шинэ production DB үүсгээгүй.
- [PostgreSQL18 Transaction Isolation](https://www.postgresql.org/docs/18/transaction-iso.html) — 13.2.1 Read Committed;13.2.3 Serializable. 2026-11-12-нд нээж шалгасан хүрээ: transaction concurrency ба retry нөхцөл; actual isolation evidence тусдаа.
- [RFC9111 HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html) — §3 Storing Responses;§4.2 Freshness;§5.2 Cache-Control. 2026-11-12-нд нээж шалгасан хүрээ: fresh/stale/private/no-store-ийн утга; манай synthetic cache HTTP conformant cache биш.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.
- [W3C Labeling Controls](https://www.w3.org/WAI/tutorials/forms/labels/) — Associating labels explicitly;Labeling buttons. 2026-11-12-нд нээж шалгасан хүрээ: human-readable label ба control relation; бүх WCAG audit биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [Курсийн төгсгөлийн шалгуур](../CHECKPOINT.md).

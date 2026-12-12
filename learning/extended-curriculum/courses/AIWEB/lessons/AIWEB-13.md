---
course_id: AIWEB
unit_id: AIWEB-13
material_status: source_checked
prepared_date: 2026-11-12
---
# AIWEB-13 · Алдаа, давхар үйлдэл, гүйцэтгэл

[Курс](../README.md) · [Суулт](../SESSIONS.md#aiweb-13) · [Шалгуур](../CHECKPOINT.md)

## Хариу ирээгүй нь юу гэсэн үг вэ?

Саруул хадгалах хүсэлт явууллаа. Сервер DB-д commit хийсэн боловч хариу сүлжээнд тасрав. Browser timeout харуулсан. Энэ нь «хадгалаагүй» гэсэн баталгаа биш; client одоогоор үр дүнг мэдэхгүй байна. Дахин POST хийхэд хоёр note үүсвэл сүлжээний алдаа өгөгдлийн алдаа болжээ. UI-ийн error copy, retry policy, серверийн давхардлын хамгаалалт гурвыг хамт төлөвлөх хэрэгтэй.

Timeout гэдэг нь хүлээх хугацааг хязгаарласан шийдвэр. Тэр хугацаа дуусахад server ажил зогссон эсэх тусдаа асуулт. Retry нь өмнөх үйлдэл дахин хийгдэх боломжийг нэмнэ. Idempotency нь ижил бизнесийн ажлыг давтаж хүсэхэд давхар үр нөлөө үүсгэхгүй байхаар зохицуулах шинж; хүргэлт өөрөө яг нэг удаа болно гэсэн баталгаа биш.

## Багшийн өөр жишээ

Захиалгын key=`order-17`, payload=`book=5,quantity=1` гэж зохиов. Сервер transaction-д key-ийн receipt ба захиалгыг хамт хадгална. Ижил key/ижил payload дахин ирвэл өмнөх үр дүнг олно. Ижил key/өөр quantity ирвэл өмнөх ажлын дахин оролдлого гэж чимээгүй хүлээн авахгүй. Key нь ямар owner, endpoint, хугацааны хүрээнд хүчинтэйг бас тогтооно. Зүгээр RAM-ийн `seen` set process restart-д алга болдог тул durable receipt-тэй ижил биш.

Хоёр таб note-ийн version3-ыг уншаад өөрчиллөө гэж төсөөлье. Update нь «миний уншсан version3 хэвээр бол хадгал» гэсэн нөхцөлтэй бол эхнийх 4 болгосны дараа хоёр дахь нь conflict авна. Conflict-ийг зүгээр retry хийж version4-ийг дарах нь хамгаалалтыг буцааж эвдэнэ. Хүнд хоёр хувилбарыг харж шийдэх эсвэл домэйнд зөв merge хийх бодлого хэрэгтэй.

## Failure case-ийг хязгаарлаж өгөх

Хүсэлтийг удаашруулах, хариуг таслах, DB role-ийг түр хаах, duplicate submit өгөх нь өөр туршилтууд. Зөвхөн шинэ тусгаарласан орчинд, сэргээх алхамтай хий. Browser network intercept нь бодит DB outage биш. Энэ курсийн auth bridge-ийн fresh rehearsal app DB role-ийг NOLOGIN болгож өөрийн холболтуудыг таслахад ready503/live200, сэргээхэд ready200 болсон. DB engine restart эсвэл production failover батлаагүй.

## Хэмжих хугацаа ба зөв байдал

Нэг хүсэлтийн эхлэх/дуусах цагийн зөрүү нь latency; тодорхой хугацаанд дууссан үйлдлийн тоо/секунд нь throughput. Error rate-д алдааг denominator-оос нуухгүй. [A04-04](../../../../lessons/A04/A04-04.md) болон [жишээ](../../../../examples/A04/quality-bridge/README.md) raw HTTP ажиглалт, percentile, business correctness-ийг ялгаж заана.

Нэг client хариугаа хүлээгээд дараагийн хүсэлтээ явуулдаг closed-loop ачаалалд систем удаашрахад arrival өөрөө буурна. Үүнийг тогтмол хурдтай ирдэг бодит ачаалал гэж тайлагнахгүй. Хурд өссөн ч давхар захиалга үүссэн бол систем зөв ажиллаагүй. Same workload/орчин/давталт, алдаа, raw data, зөв байдлын assertion-ийг хамт хадгална.

## Дэмжлэгтэй ажил

Commit болсон боловч хариу тасарсан note-save-ийн timeline зур. Client/server/DB тус бүр юуг мэдэж байгааг бич. Hint: «timeout» гэдгээс rollback болсон гэж дүгнэхгүй.

## Бие даасан өөрчилсөн ажил

Хоёр табын version conflict ба сүлжээний unknown outcome хоёул байгаа шинэ шаардлагад state transition, request key/expected version, ямар алдаанд retry хийхийг тогтоо. Negative/failure/integrity тестийн хүлээлтийг кодоос өмнө гарга. Хэмжилт хийвэл бодит raw гаралт, load model, latency ба бизнесийн зөв байдлаа салгаж өг.

## Шалгах ба дараагийн алхам

Retry нь ямар нөхцөлд хохирлыг нэмэх вэ? Давхар үйлдлийг UI ба серверийн аль давхарга хамгаалсныг хэл. Дараа [AIWEB-14](AIWEB-14.md)-т release-ийн ижил failure нөхцөлийг бэлтгэ.

## Эх ба runtime хил

2026-11-12: [PostgreSQL18 Isolation](https://www.postgresql.org/docs/18/transaction-iso.html), serialization/retry; [Google SRE — Implementing SLOs](https://sre.google/workbook/implementing-slos/), indicator/measurement choices. Key/version жишээ нь зохиосон загвар. Fresh auth dependency drill бодитоор ажилласан; A04-ийн benchmark-ийг энэ нэгжээр шинээр ажиллуулсан гэж тайлагнаагүй.

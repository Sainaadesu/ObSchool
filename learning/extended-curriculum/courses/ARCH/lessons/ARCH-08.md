# ARCH-08 · Security, privacy, accessibility, cost

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **security/privacy/a11y/cost шаардлагыг нэг data flow-ийн decision-д хамтад тулгана**. Сууриа шалгах жижиг ажил: browser→API→DB boundary бүрд хэн input хянаж байгааг нэрлэ. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Номын хувийн note нь user-ийн өгөгдөл. Browser-ийн userID field-ийг хүссэн хүн өөрчилж болох тул server verified identity-гээс эрхээ шалгана. Trust boundary гэдэг нь мэдээллийн хяналт/итгэл өөрчлөгдөх зааг. Input validation нь schema шалгана; authorization нь тухайн actor тэр resource-д үйлдэх эрхтэй эсэхийг шийднэ.

Privacy-д ямар data яагаад цуглуулах,хэр удаан хадгалах,хэн харах,export/delete хийхэд юу болохыг тогтооно. Secret-ийг frontend bundle/log/repo-д оруулахгүй. Accessibility нь keyboard focus,label,error state,reading order зэрэг хэрэглэгчийн бодит урсгалд эрт орно; төгсгөлд өнгө солих төдий ажил биш.

Cost нь instance үнэ төдий биш:storage,backup,network,operations time,tool/service dependency орно. Энэ хичээл actual cloud price санал болгохгүй; хувьсагч ба workload assumption-аар тооцооны загвар байгуулна. Security/a11y зайлшгүй gate-ийг бага зардал эсвэл өндөр test coverage-ээр нөхөхгүй.

## Багшийн алхамчилсан жишээ

Багш noteID7-ийг A эзэмшинэ. B GET7/UPDATE7 хүсэлтэд server deny;UI товч нуух нь нэмэлт UX. Search input visible label-тай,Tab→input→button→results→back focus буцаах flow-той. Cost model C=compute+storage×rate+egress×rate+backup+operation_hours×hourly_assumption;rate-уудыг fictitious variable гэж тэмдэглэ.

## Хязгаар ба түгээмэл алдаа

Нэг checklist бүх threat эсвэл WCAG conformance батлахгүй. Нэг label tutorial бүх a11y audit биш. Privacy compliance jurisdiction/date-тай тусдаа эх шаардана.

## Чиглүүлэгтэй дадлага

Data flow3boundary дээр threat,permission,retention,keyboard path,cost variable хүснэгт хий.

**Hint 1:** Аюулгүй behavior-ийг negative test болго.

**Hint 2:** Mouse ашиглахгүй яг user task-аа гүйцэтгэх урсгал зур.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Account deletion ба shared-device шинэ requirement нэм. Cache/export/log/backup retention,permission ба focus/error UX-ийн ямар decision өөрчлөгдөхийг хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/ARCH/ARCH-08/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **threat/data boundary,request permission,privacy lifecycle,keyboard+label/error path,cost variables ба mandatory gates ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «validation ба authorization яагаад хоёр өөр шалгалт вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — Deny by Default;Validate Permissions on Every Request;Test Cases. 2026-11-12-нд нээж шалгасан хүрээ: request-level permission ба negative tests; certification биш.
- [W3C Labeling Controls](https://www.w3.org/WAI/tutorials/forms/labels/) — Associating labels explicitly;Labeling buttons. 2026-11-12-нд нээж шалгасан хүрээ: human-readable label ба control relation; бүх WCAG audit биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [ARCH-09](ARCH-09.md).

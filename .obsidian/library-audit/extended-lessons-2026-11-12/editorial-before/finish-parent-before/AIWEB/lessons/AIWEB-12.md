---
course_id: AIWEB
unit_id: AIWEB-12
material_status: source_checked
prepared_date: 2026-11-12
---
# AIWEB-12 · Тест ба AI-ийн ажлыг хянах

[Курс](../README.md) · [Суулт](../SESSIONS.md#aiweb-12) · [Шалгуур](../CHECKPOINT.md)

## Код ба тест ижил алдаа агуулж болно

AI note-ийн owner-ийг request body-оос авдаг код бичээд, тестдээ яг тэр owner-ийг илгээж 200 хүлээжээ. Хоёр нь таарсан тул ногоон. Гэвч шаардлага нь authenticated owner-оор шийдэх байсан. Тестийн тоо их байх нь зөв хүлээлттэй гэсэн баталгаа биш. Эхлээд criterion-оос гараар хүлээлт гаргаад implementation-тай харьцуулна.

Шалгалтын зорилго нь алдаа байвал ажиглах. Унасан тестийг засахдаа алдаа source-д байна уу, fixture/хүлээлтэд байна уу гэдгийг баримтаар шийднэ. Source-ийн буруу занг зөв болгохын оронд assertion-ийг тэр зан руу сулруулахгүй. Test isolation хэрэгтэй: өмнөх тестийн state дараагийнхыг азаар ногоон болгож болохгүй.

## Түвшин ба oracle

Oracle гэдэг нь энэ тестэд зөв үр дүнг яаж мэдэж байгааг хэлнэ. Өөр function-оор ижил алгоритмыг хуулж тооцох нь ижил алдаа давтаж болно. Жижиг өгөгдөл дээр гараар хүлээлт тогтоох, invariant, тусдаа DB уншилт ашиглах боломжтой.

| Түвшин | Зорилтот нотолгоо | Хязгаар |
| --- | --- | --- |
| Unit | Validator, state transition, permission rule | Сүлжээ/бодит DB батлахгүй |
| Integration | API/schema/жинхэнэ DB хадгалалт | Browser rendering батлахгүй |
| E2E | Хэрэглэгчийн бүтэн урсгал | Бүх input/permission хослол хамрахгүй |
| Гар/AT | Keyboard, focus, утга, хэрэглээ | Автомат regression-ийн орлуулга биш |

Багшийн **зохиомол review case**-д own-card200 ба other-card404 тест ногоон гэж өгье. Reviewer list endpoint нэмэгдсэн эсэхийг асууж байна гэж төсөөлье: шинэ зам бүх card-ийг буцаавал өмнөх хоёр тест хэвээр ногоон байж болно. Энэ нь бодит системд тийм олдвор илэрсэн тайлан биш, тестийн хамрах хүрээний эсрэг жишээ. Тиймээс endpoint/resource/operation матрицыг бүхэлд нь тулгаж, шинэ behavior-д negative case нэмнэ. Coverage ашигтай ч шаардлагатай case-ийг өөрөө сонгодоггүй.

## Coverage-ийн хуваарь

Line/statement coverage нь source-ийн хэдэн мөр/statement гүйцэтгэсэн, branch нь нөхцөлийн салаанууд, function нь хэдэн function дуудагдсаныг хэмжинэ. Жишээ нь 80/100statement=80%. Энэ нь «алдааны 80%-ийг олсон» гэсэн утгагүй. Тайланд numerator, denominator, include/exclude, tool/version, command, хийгдээгүй замыг бич.

AIWEB-ийн өөрийн арчилж буй executable app source, түүний дотор AI бичсэн код denominator-д орно. Test, vendor, жинхэнэ generated build artifact-ийг үндэслэлтэй хасч болно. Алдаатай module-ийг `omit` хийгээд хувь өсгөхгүй. Тохирох хэмжүүрүүд ≥80% босготой, мөн permission/integrity/a11y зайлшгүй case тусдаа биелнэ. Python coverage.py тусдаа function metric өгөхгүй бол тэр хувийг зохиохгүй.

## Бодит гаралтыг унших

Команд, exit status, pass/fail/skip, coverage report-ийн timestamp/source hash-ийг тулга. DB тестүүд skip бол mock тестийн pass-ийг integration pass гэж нэрлэхгүй. Тестийн дараа source өөрчлөгдвөл хуучин coverage шинэ source-ийн нотолгоо биш. Browser flow network intercept-тэй юу, actual service-тэй юу гэдгийг тайлагна. AI-ийн «бүх тест pass» өгүүлбэрийг raw output-той тулгах нь review-ийн хэсэг.

## Дэмжлэгтэй ажил

Өмнөх жишээний нэг тестийг criterion-оос нь тайлбарла. Түүний хүлээлтийг эвдэх нэг source defect бодож, тест барих эсэхийг дүгнэ. Гаралт нь criterion→test→oracle→хязгаар дөрвөн баганатай хүснэгт. Hint: тест source-ийн яг буруу таамгийг давтаж байгаа эсэхийг шалга.

## Бие даасан өөрчилсөн ажил

Шинэ shared-read feature-д invite revoke болсон request-ийн тест дутуу байна. Requirement, unit/integration/E2E-ийн тохирох хуваарилалт, RED case, coverage scope гаргаж хэрэгжүүл. Эзэмшигч биш хүн update/delete хийх negative case-ийг хувь өндөр гэсэн шалтгаанаар хасахгүй.

## Шалгах ба дараагийн алхам

Нэг тестийг яагаад хэрэгтэйг нэрнээс нь илүү тод тайлбарлаж чадах уу? Хийгдээгүй runtime-ийг ил үлдээгээд [AIWEB-13](AIWEB-13.md)-т давхар үйлдэл/failure нэм.

## Эх ба нотолгооны хил

2026-11-12: [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/), TestClient; [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), Create Unit and Integration Test Cases; [W3C evaluation](https://www.w3.org/WAI/test-evaluate/), tools ба хүний шалгалт. ≥80% нь энэ төслийн шалгуур, universal security стандарт биш. Fresh жишээний pass/coverage BUILD_STATUS-д; суралцагчийн app тэнцсэн гэж бүртгээгүй.

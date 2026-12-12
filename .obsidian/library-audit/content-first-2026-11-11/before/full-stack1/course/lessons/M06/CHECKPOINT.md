# M06 CHECKPOINT — UI-г тойрч дуудагдах өөрийн Task API

Энэ файл нь **бие даасан шалгалтын requirement ба rubric**, бэлэн API хэрэгжүүлэлт биш. M06-ын заасан жижиг API нь GET list/detail + POST гэсэн slice; суралцагчийн доорх CRUD, шинэ шаардлага, bug fix-ийг гүйцэтгэсэнд тооцохгүй. M06-01–06-ийн prerequisite-аа баталсан үед эхэл.

## Өөрийн жижиг project-ийн хүрээ

Node ESM + Express 5 дээр localhost-only API байгуул. Өгөгдөл нь зохиосон Task-ууд, загвар `{id:number,title:string,done:boolean}`. Database, auth, real user data, public deploy энэ шалгалтад шаардахгүй. Startup/README дээр memory storage гэдгийг тодорхой бич.

1. **Contract:** GET list/detail, POST create, PATCH partial update, DELETE implement хий. Path `/api/tasks`, `/api/tasks/:id`. Id-г сервер үүсгэнэ; title нь trim хийсэн 1–80 урттай string; done нь boolean; ижил title-тай өөр id-г зөвшөөр. POST зөвхөн title, шинэ ажилд done = false. PATCH зөвхөнtitle/done, дор хаяж нэг талбар; id болон үл мэдэх талбар ба хоосон patch буруу.
2. **List:** q нь title дотор case үл харгалзах хайлт; optional done=true|false; sort=id|-id; offset default 0; limit default 20 / max 50 / min 1. Эхлээд filter, дараа sort, дараа pagination. Data нь одоогийн хуудас, total нь тэр шүүлтийн бүх илэрц. Empty result200+data [].
3. **Response:** JSON амжилт `{success:true,data:...,error:null,pagination:...}`; list бусад paginationnull. Алдаа `{success:false,data:null,error:{code,message},pagination:null}` ба зөв HTTP status. POST 201+Location; PATCH 200+шинэ Task; DELETE 204/body-гүй; байхгүй id404. Invalid id400. DELETE-г дахин дуудахад энэ шалгалтын гэрээгээр404.
4. **Зааг:** JSON parser + runtime schema-г бүх body/params/query-д хэрэглэ. Body size хязгаартай, хэвийн route ба unknown route аль алинд хүсэлтийн тооны хязгаар үйлчилнэ. Буруу/давхар/unknown query, body-д хууль бус талбар оруулахыг сервер өөрөө татгалзана. Client validation/TypeScript-д найдахгүй.
5. **Бүтэц:** route нь HTTP-г, service нь үйлдлийн дүрмийг, repository нь memory хадгалалтыг гүйцэтгэнэ. Factory-аар test бүрд шинэ app/repo үүсгэнэ; data module-ийн гаднах mutable singleton-д хадгалж тестүүд холихгүй.
6. **Алдаа/config:** controlled validation/notfound/conflict ба гэнэтийн error-ийг ялга. 500 body-д raw message/stack/path/env/secret оруулахгүй. Log нь requestId-тай, raw body/query/cookie-г dump хийхгүй. PORT зөв төрлийн/мужийн текст биш бол startup-аас татгалз.

409-г батлахын тулд local demo repository-д capacity гэсэн **сургалтын дүрэм** сонгож болно: бага fixture дээр дүүрсэн үед шинээр нэмэхийг409-өөр хаа. Энэ тоог системийн бодит хүчин чадлын тооцоо гэж нэрлэхгүй. Өөр domain conflict сонговол давхар title-г хориогүй үндсэн contract-тай зөрчилдөхгүй байх ёстой.

## Өмнө хийгээгүй шинэ шаардлага

Үндсэн API ба тестээ дуусгасны дараа `titleStartsWith` гэсэн optional query нэм. Trim/case-insensitive, default хоосон; title-ийн **эхлэлээс** таарах нөхцөл. q-тэй хамт байвал хоёуланг хангана. Өмнөх query-гүй request-ийн зан төлөв хэвээр. Шинэ field Task-д нэмэхгүй.

Эхлээд HTTP integration тестээ бичиж зөв шалтгаанаар унасныг хар; дараа schema→service→response хүртэл хэрэгжүүл. Header/path typo-оос унасан тестийг functional RED гэж нэрлэхгүй. Хичээлийн бэлэн q filter-ийг нэр сольж хуулсан нь өөрчлөлтийг өөрөө хийсэн баталгаа биш.

## Шалгах кейсүүд

Seed: id 11 «Ном унших» done = false; id 22 «Код бичих» done = true; id 33 «Ном давтах» done = true. Өөрийн шинэ case нэмэхийг шаардана.

| Кейс | Хүлээлт |
|---|---|
| GET list default | id 11, 22, 33; total 3; offset0/limit20 |
| q=`" НОМ "`, done=true | id 33; total 1 |
| sort=-id, limit1, offset1 | id 22; total 3; эх өгөгдөл устахгүй |
| offset нь илэрцээс их, эсвэл query таарахгүй |200; data []; total нь зөв |
| valid id 999 / invalid id abc | тус тус404/400 |
| POST title = `" Алхах "` |201; шинэ server id; titleАлхах; done = false; Location таарна |
| POST extra id/done, title number/space/81урт |400; total, өмнөхTask-ууд өөрчлөгдөхгүй |
| PATCH done = false / done=`"false"` | зөв update /400; бусад ажил хэвээр |
| PATCH `{}`, `{id:99}`, байхгүй id |400 / 400 / 404; бичилтгүй |
| DELETE байгаа id, дарааdetail, дахинDELETE |204/body-гүй;404;404 |
| duplicate/repeated query, limit 0/51/empty, үл мэдэх sort |400;500 болж унахгүй |
| broken JSON / too large body / wrong media |400/413/415; safe error envelope |
| fixture-ийн лимитээс давсан хүсэлт |429 ба Retry-After; хязгаар unknown route-д ч байна |
| async repository failure |500 generic body; rawdiagnostic/stack client-д үгүй |
| шинэ titleStartsWith=`"НОМ"` |id 11, 33 |
| шинэ titleStartsWith=`"унших"` |хоосон; q=`унших` дангаараа id 11 хэвээр |
| titleStartsWith=`ном`, q=`давтах` |зөвхөнid 33 |

HTML мэт title-г JSON текстэн өгөгдөл болгон хадгалж/буцаана; сервер HTML хуудас мэт гүйцэтгэхгүй. Дараа нь UI-д textContent/React text байрлалд харуулах хамгаалалт тусдаа хэрэгтэй. Validation нь authorization биш; энэ шатны server-д «хэрэглэгчийн owner check бүрэн хийсэн» гэж худал тайлагнахгүй.

## Debug ба persistence-ийн нотолгоо

Өөрийн API-ийн нэг bug-ийг дахин гарга. Bug гараагүй бол шалгагч тусдаа хуулбарт нэг өөр алдаа оруулж болно: offset-ийг filter-ээс өмнө хэрэглэх, false-г missing гэж үзэх, unknown field-г raw spread хийх, invalid request-ийн өмнө бичилт хийх гэх мэт. Түүний байрлал/шийдлийг урьдчилж хэлэхгүй.

Нотолгоо: тогтмол request → эхний таамаг → breakpoint/логийн requestId/утга → яг шалтгаан → засвар → HTTP regression test. Багшийн q RED-ийн түүх таны шинэ bug fix-ийн нотолгоо биш.

Өөрийн server process-д шинэ ажил үүсгээд POST→GET-р батал; process-ийг зогсоож дахин асаа. Шинэ ажил яагаад арилсныг тайлбарла. Зөвхөн браузер refresh хийснээ process restart гэж бүү нэрлэ. Дараагийн M07-ийн SQL хэрэгцээг энэхүү үр дүнтэй холбо.

## Хүлээлгэн өгөх зүйл ба үнэлгээ

- Өөрийн source, lockfile, .gitignore, README, endpoint contract; ямар port, ямар жишээ data, хэрхэн start/test хийх заавар.
- Unit болон бодит HTTP integration test. Test бүрийн шинэ fixture/server, port0, cleanup; бүх сүлжээ/хариуг mock хийгээд бодит HTTP гэж нэрлэхгүй. DB/browser байхгүй хилээ хэл.
- Шинэ requirement-ийн functional RED ба GREEN, өөрийн bug-ийн regression, valid/empty/invalid/409/413/415/429/500 кейсүүд.
- Өөрийн ажиллах source бүгд орсон statements/branches/functions/lines 80%-ийн босго; numerator/denominator, excluded generated/config/dependency-гээ тайлбарласан coverage. Чухал security/data-integrity кейсийг тоогоор нөхөхгүй.
- Log/client response-ийн мэдээллийн зааг ба restart-ийн дүн; авсан тусламж, шалгаагүй зүйл.

| Үзүүлэлт |0|1|2|
|---|---|---|---|
|Тайлбар|request-ийн зам/өгөгдлөө тайлбарлахгүй|зарим холбоосыг тусламжтай|нэгrequest-ийг parse/schema/service/repository/response-оор нь мөрдөж, Node/I/O ба memory-ийн хязгаарыг тайлбарласан|
|Хэрэгжүүлэлт|CRUD/өгөгдлийн integrity эвдэрсэн|гол урсгал тусламжтай, edgeкейс дутуу|contract ба зайлшгүй кейсийг өөрөө хэрэгжүүлж, invalid input бичилтгүйг тестэлсэн|
|Алдаа засалт|тааж өөрчилсөн, шалтгаангүй|bug олсон ч ажиглалт/regression дутуу|request-ээр дахин гаргасан, үндсэн шалтгаан нотолсон, HTTP regression-тай|
|Шилжүүлэлт|шинэ query хийж чадахгүй|алхамчилсан тусламжтай|titleStartsWith-ийг өөрөө тестээс эхэлж нэмээд өмнөхcontract-оо хадгалсан|

**Давах:** нийт 7/8-аас доошгүй, хэрэгжүүлэлт ба шилжүүлэлт тус бүр 2, аль ч 0 биш, дээрх шаардлагууд хангагдсан. Unsafe raw message/secret exposure, invalid request data өөрчилсөн, өөрTask санамсаргүй өөрчлөх зэрэг зөрчлийг нийт оноогоор нөхөхгүй. Хичээлийн зохиогчийн16 pass нь суралцагчийн шалгалтын оноо биш.

## Дутуу бол нөхөх маршрут

|Цоорхой|Нөхөх ID|Шинэ дахин шалгах ажил|
|---|---|---|
|Node/browser, asyncCPU, env будилсан|M06-01|өөр fixture унших ба нэг CPU delay-ийн тайлбар|
|method/header/body/status хольсон|M06-02|өөр resource-ийн raw ба Express request-ийг харьцуулах|
|params/query/body, pagination буруу|M06-03|шинэseed дээр filter→sort→page үр дүнг тооцох|
|UI-г тойроход буруу input бичигдсэн|M06-04|unknown/repeated query ба false-г API-р шууд шалгах|
|layer/error/log зааг алдагдсан|M06-05|өөр repository substitute-ийн failure-г safe response болгох|
|test fixture хольсон, функциональRED үгүй|M06-06|өөр жижигAPI requirement-д шинэ test server-тай RED→GREEN|

Зөвхөн дутуу суурийг нөхөөд шинэ ойролцоо ажил өгнө. Тусламжтай оролдлогыг `assisted`; бие даан шалгасан хэсгийг `independent`; хугацааны зайтай дахин өөрөө хийснийг `retained` гэж ялгана.

```text
ID: M06 CHECKPOINT
Огноо, өөрийн project/source/test-ийн зам:
Хамруулсан endpoint ба body/query contract:
Бодит команд/HTTP status/test гаралт:
RED→GREEN ба bug fix-ийн нотолгоо:
Restart-ийн ажиглалт, memory хязгаар:
Тайлбар / хэрэгжүүлэлт / debug / transfer: _ / _ / _ / _
Тусламж авсан хэсэг:
Шийдээгүй цоорхой, нөхөхID:
Дахин шалгах шинэ ажил/огноо:
ДараагийнID: M07-01 (давсан бол)
```

Сэргээн санах богино давтлагыг дараагийн суултад, өөр input бүхий дахин шалгалтыг ойролцоогоор нэг долоо хоногийн дараа төлөвлө; бодит алдаанд нь тааруулж хугацааг тохируул. Энэ нь хичээлийн хэмнэлийн жишиг, урьдчилан олгосон mastery биш.

**Тулгасан эх:** [FULLSTACK_PLAN — M06 ба үнэлгээний7-р хэсэг](../../../FULLSTACK_PLAN.md), [AI_TUTOR_GUIDE — бие даасан нотолгоо/тусламж](../../../AI_TUTOR_GUIDE.md). Техникийн primary эхийн шалгасан хэсэг,2026-10-30 огноо M06-01–06 бүрд бий. Шалгалтын шинэ contract нь сургалтын зохиосон requirement.

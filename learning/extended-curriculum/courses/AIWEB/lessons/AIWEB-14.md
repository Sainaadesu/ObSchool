---
course_id: AIWEB
unit_id: AIWEB-14
material_status: source_checked
prepared_date: 2026-11-12
---
# AIWEB-14 · Ажиллуулах орчин ба release

[Курс](../README.md) · [Суулт](../SESSIONS.md#aiweb-14) · [Шалгуур](../CHECKPOINT.md)

## Миний машин дээрээс давтагдах орчин руу

Хөгжүүлэгчийн компьютер дээр app ажилладаг боловч өөр машинд package, env, schema дутуу байж болно. Release гэдэг нь source-ийг сонгосон хувилбараар build хийж, шаардлагатай тохиргоо/өгөгдөлтэй орчинд шалгаж, хэрэглэгчид үйлчилдэг хувилбар болгох үйл явц. Зүгээр process ассан нь гол урсгал ажилласан гэсэн үг биш.

Нэг release-ийн давтагдах бүртгэлд source revision, lock, runtime version, build command, config-ийн нэрс, migration version, test evidence, буцаах арга орно. Нууц утгыг бүртгэлд хийхгүй. Lockfile-тай байх нь тухайн хувилбар эмзэг байдалгүй гэсэн амлалт биш; харин юу ажиллуулсныг тодорхой болгоно.

## Багшийн локал rehearsal

[C11-05](../../../../lessons/C11/C11-05.md) болон [quality-bridge README](../../../../examples/C11/quality-bridge/README.md)-д FastAPI/PostgreSQL service, migration, limited app role, health, CI, restore-ийн ялгааг заасан. Энэ удаа Windows дээр шинэ loopback cluster үүсгэж required tests, actual HTTP/browser API, dependency failure, шинэ DB restore ажилласан. Compose config, Linux service, hosted CI-ийн файлтай байгаа нь тэдгээр runtime ажилласан гэсэн үг биш.

App DB role нь өдөр тутмын хэрэгцээндээ л эрхтэй, schema migration/provisioning нь тусдаа эрхтэй процесс байна. App role-д бүхнийг CREATE/DROP хийх эрх өгөх нь deploy-ийг хялбар болгож болох ч boundary-г сулруулна. Build context-д `.env`, private archive, QA datadir, node_modules зэрэг зүйл орохгүйг шалгана. Нууцыг image layer-д COPY хийгээд дараа устгавал өмнөх layer-д үлдэж болно.

## Release дараалал ба шалгах цэг

| Үе | Шалгах асуулт | Зогсох нөхцөл |
| --- | --- | --- |
| Build | Source/lock-оос artifact давтагдах уу? | Type/build failure |
| Migration rehearsal | Хуучин synthetic өгөгдөл хадгалагдав уу? | Schema/data mismatch |
| Start | Config/secret/service зөв үү? | Readiness fail |
| Smoke | Хэрэглэгчийн жижиг гол үйлдэл ажиллав уу? | Save/read/permission fail |
| Release decision | Evidence ба rollback хангалттай юу? | Шийдээгүй critical risk |

CI нь энэ дарааллыг автомат хийж болох орчин. Локал тест ногоон нь hosted runner дээр service, secret, artifact эрх зөв гэсэн баталгаа биш. Workflow-ийн dependency, action pinning, artifact-д нууц орох эсэх, DB client/server compatibility-г review хийнэ. Hosted run байхгүй бол URL/run ID зохиохгүй.

## Rollback ба өгөгдлийн нийцэл

Кодын өмнөх хувилбарт буцах нь DB-г өмнөх агшинд буцаахтай адилгүй. Migration шинэ утга үүсгэсэн, хуучин code тэр утгыг уншихгүй бол rollback аюултай. Backward-compatible schema өөрчлөлт, үе шаттай migrate, backup/restore эсвэл forward fix-ийн сонголтыг case-аар шийд. Source restore нь хүний шинээр хадгалсан note-ийг алдаж болохгүйг урьдчилан үнэл.

## Дэмжлэгтэй ажил

Өөрийн app-ын нэг release runbook-д command working directory, шаардлагатай env **нэр**, хүлээх safe гаралт, fail үед зогсох цэг, өөрийн process зогсоох алхам бич. Hint: «npm install хийгээд ажиллуул» нь lock/build/migration баталгаагүй.

## Бие даасан өөрчилсөн ажил

Шинэ release note-ийн баганын утгыг өөрчилсөн бөгөөд хуучин app уншихад алдаа гарна. Public deploy хийхгүйгээр isolated staging rehearsal, compatibility gate, rollback/forward-fix шийдвэр, data-preservation нотолгоог төлөвлөж хэрэгжүүл. VM/Docker байхгүй бол тэр runtime-ийг pending тэмдэглэ; системийн global тохиргоог хүчээр өөрчлөхгүй.

## Шалгах ба дараагийн алхам

Runbook-ийг өөр хүн зөвхөн энэ баримтаар давтаж чадах уу? Public/paid үйлчилгээний өмнө reviewable локал үр дүн, зардал, сэргээх зам бэлэн байна. Дараа [AIWEB-15](AIWEB-15.md)-т хэрэглэгчийн амжилт ба сэргээх зорилтоо хэмж.

## Эх ба хязгаар

2026-11-12: [NIST SSDF1.1](https://csrc.nist.gov/pubs/sp/800/218/final), secure lifecycle abstract/document history; [PostgreSQL18 SQL Dump](https://www.postgresql.org/docs/18/backup-dump.html), restoring dump. Нийтийн deploy/төлбөртэй API, Docker/Linux/hosted CI runtime энэ бэлтгэлээр хийгдээгүй. Fresh Windows runtime-ийн evidence BUILD_STATUS-д бий.

# AIWEB · Бэлтгэл ба шалгасан хүрээ

2026-11-12 · [Курс](README.md) · [Төлөвлөгөө](PLAN.md) · [Нэгжийн inventory](lesson-manifest.json)

**16/16 бүтэн Markdown хичээл**, өөр багшийн жишээ, шийдээгүй өөрчилсөн ажил, hint, эх/хязгаар, SESSIONS/CHECKPOINT бэлтгэсэн. Зохиогчийн хоёр дахь педагогикийн уншлага хийсэн; тусдаа review болон нэгдсэн холбоос/catalog/native шалгалт дуусаагүй бол нийт сангийн тайланд pending хэвээр байна.

## Энэ удаа бодитоор дахин ажиллуулсан жишээ

Жишээнүүд нь өмнөх эх файлтайгаа хэвээр. Шинэ суралцагчийн номын CRUD app-ын бэлэн шийдэл биш. Өмнөх runtime тайланг `.obsidian/library-audit/extended-lessons-2026-11-12/runtime-before/`-д нөөцөлсөн.

| Команд/орчин | Бодит үр дүн | Яг хамрах хүрээ |
| --- | --- | --- |
| C08 quality-bridge: existing `.venv` Python3.14.3 `qa_cluster.py` |24passed,0skip; required coverage96.24% combined |6app module:371/382statement,64/70branch; бодит шинэ PostgreSQL18cluster/limited role,5real DB test |
| Тэр rehearsal-ийн actual Uvicorn+Chromium API fetch |pass|Password login,own200,other404,logout204,replay401,B хэвээр 200,forwarded-IP spoof429 |
| Тэр rehearsal-ийн dependency drill |pass|Өөрийн QA DB roleNOLOGIN/холболт таслах→ready503/live200→LOGIN/reconnect→ready200 |
| Custom dump→шинэ DB target restore |pass|Ordered card rows,constraint count,migration version; source DB reset хийгээгүй |
| bridge_demo/frontend `npm run test:coverage` |26passed;5source бүх 4 үзүүлэлт 100%|Unit/component/jsdom; real DB/browser E2E биш |
| bridge_demo/frontend `npm run build` |TypeScript+Vite pass|Одоогийн lock-ийн React/TS build; public hosting биш |

Backend [coverage](../../../examples/C11/quality-bridge/coverage-results.json), [rehearsal](../../../examples/C11/quality-bridge/rehearsal-result.json), [QA provisioning](../../../examples/C08/quality-bridge/qa-result.json); [жишээний README](../../../examples/bridge_demo/README.md)-ээс lock/асаах/зогсоох дүрмийг унш. Python coverage.py тусдаа function metric өгөөгүй; тэр хэмжүүрийг зохиогоогүй. Frontend function27/27,statement73/73,branch60/60,line68/68.

## Ялгаж үлдээсэн хүрээ

- Fresh password/card browser API fetch нь React login DOM flow биш; өнгөний component tests нь шинэ номын аппын E2E биш.
- Хүний судалгаа, шинэ номын аппын design/a11y/assistive-technology evaluation, бүх WCAG conformance audit хийгдээгүй. Хичээлд тэдгээрийн бодит хийх арга/шалгуур бий.
- Docker engine/Linux systemd/hosted CI/public TLS/cloud/paid API/production load/урт хугацааны SLO/олон бүсийн DR runtime ажиллуулаагүй. Байгаа файлыг live evidence болгоогүй.
- Багшийн жишээг шинээр өөрчлөөгүй тул түүхэн RED-г давтан хийсэн гэж тайлагнаагүй. Суралцагч өөрийн шинэ behavior-д criterion-оос RED→GREEN гаргана.
- Root PROGRESS ба хувийн READING-д record/session/минут/сонголт нэмээгүй.

## Хоёр дахь тайлбарын аудит

Нэгж 01–04:хэрэгцээ→flow→criterion→data boundary;05–09:task brief→жижиг бүтэн урсгал→data→auth→security;10–12:AT/дизайн/тест;13–16:failure→release→monitoring/restore→шинэ шаардлага гэсэн шилжилтийг уншсан. Багшийн өөр бодлого ба independent app-ийн заагийг 06/08/16-д тодорхойлсон. Жишээний тусламжийг learner coding mastery болгож дэвшүүлээгүй.

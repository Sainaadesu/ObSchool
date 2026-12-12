# 05 — Нэг workload-ийн хариуцлага ба нэгжтэй зардал

**Нэмэлт тайлбар · 2026-11-12.** Энэ бол сонголтоо тоогоор хамгаалах сургалтын ажил. Бүх rate нь **зохиомол USD**, ямар ч provider-ийн үнэ, санал, татвар эсвэл баталгаат төсөв биш. Account/resource үүсгэхгүй.

## Зорилго

Номын сангийн жижиг каталог апп сардаа2 сая хүсэлт авч,100GB өгөгдөл хадгална. “VM хямд”, “PaaS аюулгүй”, “private тул бүхнийг хянана” гэсэн гурван өгүүлбэр шийдвэр гаргахад хангалтгүй. Юуг хэн хариуцах, юуг ямар нэгжээр төлөх, ачаалал өөрчлөгдвөл аль нөхцөлд сонголт солигдохыг гаргана.

Төгсөх бүтээл: responsibility matrix, assumptions/rate/date хүснэгт, хоёр хувилбарын total cost ба sensitivity, security/recovery owner, шинэ workload-ийн шийдвэр. Тооны хариугаас гадна тооцоонд ороогүй зүйлээ нэрлэнэ. Хугацаагаар агуулгыг тайрахгүй.

## 1. Cloud нэртэй бүх зүйл ижил contract биш

NIST-ийн загварт self-service, broad network access, resource pooling, elasticity, measured service гэсэн шинжүүд бий. Өөрийн байгууллагын сүлжээн дэх private cloud ч broad network access-тай байж болно; public internet-д заавал нээлттэй биш. Хэмжилттэй service нь заавал нэг ижил pay-as-you-go billing contract гэсэн үг биш. Elasticity ч quota/capacity/policy-гүй хязгааргүй нөөц гэсэн утгагүй.

Эсрэг жишээ: зөвхөн VPN-ээр ханддаг, API-аар capacity хүсдэг байгууллагын pooled platform. “Internet биш тул cloud биш” гэж шууд хасахгүй; бусад шинжийг мөн шалгана. Харин нэг remote VM-ийг админд имэйл бичиж гараар томруулдаг нь дангаараа бүх шинжийг нотлохгүй.

Public/private нь хэнд зориулсан хэрэглээ/удирдлагын загвар; IaaS/PaaS/SaaS нь үйлчилгээний түвшин. Аль нэг нэр data classification, зөв эрх, patch, backup/restore, incident response-ийг автоматаар батлахгүй.

## 2. Багшийн хоёр хувилбар

**A — public IaaS:** хоёр VM дээр апп ажиллуулна; guest OS/runtime-аа баг удирдана. **B — managed application platform:** хоёр instance дээр ижил апп; platform-ийн OS/runtime contract provider-т шилжсэн гэж энэ **сургалтын assumption**-д авна. Бодит service-ийн contract өөр байж болно.

| Ажил/эрсдэл | A: VM | B: managed platform | Нотлох зүйл |
| --- | --- | --- | --- |
| Physical host/hypervisor | Provider | Provider | Service contract/audit boundary |
| Guest OS/runtime patch | Манай ops | Provider-ийн тохирсон layer; манай dependency хэвээр | Version support, patch window, EOL |
| App/input/access control | Манай app баг | Манай app баг | Negative permission test, dependency review |
| Data/read/delete/key | Манай data owner + IAM | Манай data owner + IAM | Role policy, key recovery, retention |
| Backup schedule/restore acceptance | Манай recovery owner | Managed feature-г сонгож, restore-ийг манай owner батална | Fresh target content/constraint, RPO/RTO |
| Incident/escalation | Манай on-call + provider | Манай on-call + provider | Contact/alert/action owner |

“Provider backup хийдэг” гэсэн мөр байлаа ч ямар өгөгдөл, хэдэн агшин, хэдий хугацаанд хадгалж, customer delete/key loss үед юу болохыг contract-аас тулгана. Нэг тал hardware хариуцсан нь аппын буруу эрхийг хариуцлагаас гаргахгүй.

## 3. Нэгжийг эхэлж тогтоо

Сургалтын сар30 өдөр буюу720 цаг. GB-ийг энд **billing-ийн зохиомол decimal GB** гэж авсан; GiB-тэй чимээгүй солихгүй. Request rate нь **нэг сая хүсэлт тутамд**. Хоёр хувилбарыг ижил workload, ижил өгөгдөл/recovery assumption-тай харьцуулна; хоёр instance нь өөрөө HA/SLO батлахгүй.

| Мөр | Quantity | Rate | A subtotal | B subtotal |
| --- | ---: | ---: | ---: | ---: |
| Compute | 2 instance ×720 h | A0.040; B0.065 USD/instance-h | 57.60 | 93.60 |
| Active storage | 100 GB-month | 0.10 USD/GB-month | 10.00 | 10.00 |
| Request | 2 million | 0.50 USD/million | 1.00 | 1.00 |
| Outbound transfer | 80 GB | 0.09 USD/GB | 7.20 | 7.20 |
| Logs | 10 GB ingestion | 0.50 USD/GB | 5.00 | 5.00 |
| Backup | 50 GB-month | 0.04 USD/GB-month | 2.00 | 2.00 |
| Support | 1 month | flat20 USD/month | 20.00 | 20.00 |
| Ops labor | A2 h; B0.5 h | 15 USD/h | 30.00 | 7.50 |
| **Нийт** | | | **132.80** | **146.30** |

Жишээний compute: `2 × 720 h × 0.040 USD/h = 57.60 USD`. Request: `2,000,000 / 1,000,000 × 0.50 = 1.00 USD`. “0.50/request” гэж бодвол1 сая дахин зөрнө. Rate бүрийн denominator-ийг заавал бич.

Энд minimum billing, idle capacity, ingress/cross-zone/cross-region path, read/write operation tier, retention, extra logging, observability, VAT/FX, incident/downtime, migration/training болон DB/license зардал ороогүй. Бодит шийдвэрт эдгээрийг scope-аар нэмнэ; жишээний жижиг table-г production invoice гэж үзэхгүй.

## 4. Багшийн тооцоог replay хийх

`practice/cloud06-<өөрийн-тэмдэг>/cost.mjs` файлд хадгалж `node cost.mjs` ажиллуул. Account/pricing API ашиглахгүй.

```javascript
import assert from 'node:assert/strict';
const workload = { hours: 720, instances: 2, storageGB: 100, requests: 2_000_000, egressGB: 80, logsGB: 10, backupGB: 50 };
const common = w => w.storageGB * 0.10 + w.requests / 1_000_000 * 0.50
  + w.egressGB * 0.09 + w.logsGB * 0.50 + w.backupGB * 0.04 + 20;
const total = (w, computeRate, opsHours, wage) =>
  Number((common(w) + w.instances * w.hours * computeRate + opsHours * wage).toFixed(2));
assert.equal(total(workload, 0.040, 2, 15), 132.80);
assert.equal(total(workload, 0.065, 0.5, 15), 146.30);
const moreTransfer = { ...workload, egressGB: 800 };
assert.equal(total(moreTransfer, 0.040, 2, 15), 197.60);
assert.equal(total(moreTransfer, 0.065, 0.5, 15), 211.10);
assert.equal(total(workload, 0.040, 2, 24), total(workload, 0.065, 0.5, 24));
assert.ok(total(workload, 0.065, 0.5, 30) < total(workload, 0.040, 2, 30));
console.log('PASS: unit costs, transfer sensitivity and labor threshold');
```

Хоёр хувилбарын compute ялгаа36 USD, ops labor ялгаа1.5 цаг. Тиймээс бусад assumption хэвээр бол break-even wage `36/1.5 = 24 USD/h`. Wage30 болоход B-ийн labor saving compute premium-ээс давна. Энэ нь managed platform **үргэлж** хямд гэсэн дүгнэлт биш; ops hour-ийн бодит хэмжилт өөрчлөгдвөл босго бас өөрчлөгдөнө.

Egress80→800GB үед хоёуланд64.80 USD нэмэгдсэн учраас ranking өөрчлөгдөөгүй. Rate tier/network path өөр бол хоёр хувилбарт ижил delta гэж авч болохгүй. Sensitivity гэдэг нь нэг assumption-ийг өөрчилж үр дүн хэр хөдөлснийг шалгах ажил.

## 5. Чиглүүлсэн decision memo

Багшийн memo: “Синтетик base case-д A13.50 USD бага. Гэхдээ манай баг guest OS patch хариуцах2 цагийн estimate-ээ хэмжээгүй. B нь тохирсон platform layer-ийн ажлыг багасгаж болох тул labor24 USD/h-аас дээш, бусад нөхцөл ижил үед тоон давуу талтай. Аль алинд customer IAM/data/app/restore acceptance үлдэнэ. Public/private нэрээр security-г батлахгүй.”

Энэ memo-д option, workload, arithmetic, uncertainty, owner байна. Сонголтыг ганц үнэ эсвэл security adjective-ээр дуусгаагүй. RPO/RTO-гаа хоёр service үнэхээр хангаж чадахгүй байвал эхлээд architecture/recovery-г өөрчилж, дараа нь үнийг дахин бодно.

## 6. Дадлага ба өөрийгөө шалгах — өөр нөхцөл

Бие даалт: workload сарын эхний10 өдөр2 instance, үлдсэн20 өдөр4 instance шаардана. Request6 сая, outbound240GB, logs30GB, storage150GB-month, backup100GB-month. A ops5 h, B ops1.5 h, wage18 USD/h; бусад synthetic rate хэвээр. Compute instance-hours-ийг эхэлж гаргаад total, cost per1000 requests, wage break-even-ээ тооц. Дээрх worked solution-ийн хариуг хуулж болохгүй.

Дараа хоёр өөр constraint нэм:

- Data owner сэргээсний дараа сүүлийн24 цагийн confirmed write алдаж болохгүй гэж хүсэв. Backup нь өдөрт нэг удаа, restore drill хийгдээгүй. Энэ мэдээллээс RPO-г баталж болох уу? Ямар measurement/backup mechanism шаардах вэ?
- B service сонгосон region-д шаардагдсан feature байхгүй, A-д guest patch хийх хүн байхгүй. Үнэ бага байсан ч “шууд deploy” гэсэн шийдвэрийн оронд ямар gate/owner тавих вэ?

Өөрийн responsibility matrix-д “IAM role review”, “secret rotation”, “restore acceptance”, “budget alert investigation” дөрвөн мөрийн **нэг тодорхой owner** өг. “Бүгд хариуцна” гэдэг нь гүйцэтгэх owner биш.

**Hint:** first10days=`10×24×2` instance-h; remaining=`20×24×4`. Labor threshold-д common cost цуцлагдах нь зөвхөн rate/path/quantity ижил үед. Backup schedule ба restore success хоёрыг ялга.

## 7. Шалгуур ба суулт

Суулт1: NIST counterexample + responsibility. Суулт2: quantity/rate/unit хүснэгт + replay. Суулт3: шинэ workload memo + recovery gate. Шаардлага гүйцэх хүртэл суулт нэм; нийт цаг/нэгжийн хатуу таазгүй.

Тэнцэхэд units/total/threshold зөв, 2 хувилбар ижил assumption-тай, орхигдсон зардал ил, customer/provider boundary тодорхой, өөр case-д cost ба safety/recovery шийдвэрээ хамгаалсан байна. Actual quote хэрэгтэй үед provider/region/currency/tax/date/offer-аар rate бүрийг шинээр шалгана; энэ хичээлийн synthetic rate-г хуулж төсөв батлуулахгүй.

## Дүгнэлт

Cloud model нь үүрэг/contract-ийг ялгах хэл; cost table нь assumption-ийг тоонд холбох хэрэгсэл. Хэн, юуг, ямар нотолгоогоор хариуцахыг тогтоосны дараа workload-ийн нэгжтэй хэмжээнээс сонголтоо бодно.

## Эх ба шалгасан хүрээ

2026-11-12-нд [NIST SP800-145, тодорхойлолт/5 шинж/service/deployment models, printed pp2–3](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf), [AWS shared responsibility — service-ээс хамаарах customer/provider boundary](https://aws.amazon.com/compliance/shared-responsibility-model/)-г нээж тулгасан. NIST тодорхойлолт нь security/compliance certification биш. Workload, USD rate, labor estimate, memo бүгд өөрийн зохиосон. Тооцооны replay-г implementation тайлангаас тулга; real pricing/billing/cloud deployment/restore runtime шалгаагүй.

➡️ Дараагийн модуль: [Cloud практик](../07-cloud-practice/README.md)

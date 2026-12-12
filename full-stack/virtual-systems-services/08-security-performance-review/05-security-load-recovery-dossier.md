# 05 — Эрх, ачаалал, сэргээх ажиллагааны dossier

**Нэмэлт тайлбар · 2026-11-12.** Курсийн ойлголтуудыг нэг жижиг local HTTP service-д нэгтгэнэ. Dossier гэдэг нь шийдвэрээ хамгаалах нотолгооны багц: оролт/тохиргоо, команд/гаралт, fault-ийн тайлбар, засварын дараах шалгалт, хэмжээгүй хязгаар.

## Зорилго

Манай тэмдэглэлийн service-д reader уншина, editor нэмнэ. Олон хүсэлт ирэхэд багтаамжаас хэтэрснийг503 гэж буцаана. Өгөгдлийн файл эвдэрвэл шинэ target-д backup сэргээж агуулгыг тулгана. “Сервер Running” гэсэн ганц төлөв эдгээрийн алийг ч дангаараа батлахгүй.

Төгсөх бүтээл: allow/deny, log/secret/image review, хоёр load profile-ийн latency/throughput/error/saturation, fault→fresh restore, RPO/RTO/SLO/cost тайлбар, өөр нөхцөлийн бие даасан ажил. Уншсан эсвэл AI-ийн test ногоон болсон нь learner mastery биш.

## 1. Хил ба prerequisite

Node24+ хэрэгтэй. Шинэ `practice/cloud08-<өөрийн-тэмдэг>/` хавтас дотор `dossier.mjs` үүсгэнэ. `node dossier.mjs ./new-run-01` гэж ажиллуул; target folder байхгүй байх ёстой. Программ зөвхөн127.0.0.1-ийн ephemeral port дээр server нээж, хязгаарлагдмал хүсэлт явуулаад finally-д хаана. Гаднын hostname/URL, cloud bill, admin/global setting-д хүрэхгүй.

Өгөгдөл нь synthetic notes JSON файл. Энэ нь DB transaction/fsync/crash-consistent storage, multi-process writer, production authentication/authorization-ийн бэлэн загвар биш. Random bearer capability-ийг process дотор үүсгэж зөвхөн local test client-д өгнө; secret-ийг source/log/report-д бичихгүй. Production-д TLS, баталгаажсан identity, expiry/revocation, request бүрийн permission ба durable DB contract тусдаа хэрэгтэй.

## 2. Багшийн бүтэн ажиллах жишээ

Кодын эхний хэсэг storage ба permission boundary-г байгуулна. Existing folder-ийг overwrite хийхгүй. File path нь HTTP request-ээс ирэхгүй; path traversal endpoint байхгүй.

```javascript
import assert from 'node:assert/strict';
import http from 'node:http';
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { performance } from 'node:perf_hooks';

if (process.argv.length !== 3) throw new Error('Usage: node dossier.mjs NEW-FOLDER');
const folder = resolve(process.argv[2]);
mkdirSync(folder); // existing folder is an error; no reset
const primary = join(folder, 'notes.json');
const backup = join(folder, 'backup.json');
const recovered = join(folder, 'recovered.json');
const initial = [{ id: 1, title: 'alpha' }, { id: 2, title: 'beta' }];
writeFileSync(primary, JSON.stringify(initial), { flag: 'wx' });
const tokens = { reader: randomBytes(32).toString('hex'), editor: randomBytes(32).toString('hex') };
const same = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
function roleFor(header) {
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7);
  return Object.keys(tokens).find(role => same(token, tokens[role])) ?? null;
}
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
function readRows(path) {
  const rows = JSON.parse(readFileSync(path, 'utf8'));
  if (!Array.isArray(rows) || rows.some((r, i) => r.id !== i + 1 || typeof r.title !== 'string' || !r.title.trim() || r.title.length > 80)) throw new Error('invalid store');
  return rows;
}
function startService(path, capacity = 4) {
  let state = { active: 0, peak: 0, rejected: 0, logs: [] };
  const server = http.createServer(async (req, res) => {
    const role = roleFor(req.headers.authorization);
    const reply = (status, body) => {
      state = { ...state, logs: [...state.logs, { method: req.method, path: req.url, role, status }] };
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (!role) return reply(401, { error: 'unauthorized' });
    if (req.url !== '/notes') return reply(404, { error: 'not found' });
    if (!['GET', 'POST'].includes(req.method)) return reply(405, { error: 'method' });
    if (req.method === 'POST' && role !== 'editor') return reply(403, { error: 'forbidden' });
    if (state.active >= capacity) {
      state = { ...state, rejected: state.rejected + 1 };
      return reply(503, { error: 'busy' });
    }
    state = { ...state, active: state.active + 1, peak: Math.max(state.peak, state.active + 1) };
    try {
      await new Promise(resolve => setTimeout(resolve, 10)); // synthetic service time
      const rows = readRows(path);
      if (req.method === 'GET') return reply(200, rows);
      const chunks = [];
      let bodyBytes = 0;
      for await (const chunk of req) {
        bodyBytes += chunk.length;
        if (bodyBytes > 1024) return reply(413, { error: 'too large' });
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks).toString('utf8');
      let data;
      try { data = JSON.parse(body); } catch { return reply(400, { error: 'invalid JSON' }); }
      if (typeof data?.title !== 'string' || !data.title.trim() || data.title.length > 80) return reply(400, { error: 'invalid title' });
      const next = [...rows, { id: rows.length + 1, title: data.title.trim() }];
      writeFileSync(path, JSON.stringify(next));
      return reply(201, next.at(-1));
    } catch {
      return reply(503, { error: 'store unavailable' });
    } finally {
      state = { ...state, active: state.active - 1 };
    }
  });
  return {
    async listen() {
      await new Promise((ok, fail) => { server.once('error', fail); server.listen(0, '127.0.0.1', ok); });
      return `http://127.0.0.1:${server.address().port}`;
    },
    metrics: () => structuredClone(state),
    async close() { server.closeAllConnections(); await new Promise(ok => server.close(ok)); },
  };
}
async function request(url, role = 'reader', method = 'GET', data) {
  const started = performance.now();
  const response = await fetch(`${url}/notes`, {
    method, headers: { Authorization: `Bearer ${tokens[role] ?? 'invalid'}`, 'Content-Type': 'application/json' },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }), signal: AbortSignal.timeout(3000),
  });
  const body = await response.json();
  return { status: response.status, body, ms: performance.now() - started };
}
async function load(url, concurrency, count = 40) {
  const started = performance.now();
  const workers = await Promise.all(Array.from({ length: concurrency }, async (_, worker) => {
    const rows = [];
    for (let index = worker; index < count; index += concurrency) {
      const attemptStarted = performance.now();
      try { rows.push({ ...(await request(url)), attemptId: index }); }
      catch (error) {
        const errorKind = ['AbortError', 'TimeoutError', 'TypeError', 'SyntaxError'].includes(error.name) ? error.name : 'Error';
        rows.push({ attemptId: index, status: 0, ms: performance.now() - attemptStarted, errorKind });
      }
    }
    return rows;
  }));
  const rows = workers.flat(), elapsedSeconds = (performance.now() - started) / 1000;
  const success = rows.filter(r => r.status === 200).map(r => r.ms).sort((a, b) => a - b);
  const percentile = p => success.length ? success[Math.ceil(p * success.length) - 1] : null;
  return { concurrency, count: rows.length, errors: rows.filter(r => r.status !== 200).length,
    elapsedSeconds, completedRps: rows.length / elapsedSeconds, successRps: success.length / elapsedSeconds,
    successP50ms: percentile(0.50), successP95ms: percentile(0.95), successP99ms: percentile(0.99),
    attempts: rows.map(({ attemptId, status, ms, errorKind }) => ({ attemptId, status, ms, ...(errorKind ? { errorKind } : {}) })) };
}
let service = startService(primary);
try {
  let url = await service.listen();
  assert.equal((await request(url, 'invalid')).status, 401);
  assert.equal((await request(url, 'reader', 'POST', { title: 'denied' })).status, 403);
  assert.deepEqual(readRows(primary), initial); // denied effect unchanged
  assert.equal((await request(url, 'editor', 'POST', { title: '' })).status, 400);
  assert.deepEqual(readRows(primary), initial);
  copyFileSync(primary, backup);
  const baseline = await load(url, 2);
  const stressed = await load(url, 10);
  assert.equal(baseline.errors, 0);
  assert.ok(stressed.errors > 0);
  assert.ok(service.metrics().peak <= 4);
  assert.ok(service.metrics().rejected > 0);
  assert.equal((await request(url, 'editor', 'POST', { title: 'gamma' })).status, 201);
  const confirmedBeforeFault = readRows(primary);
  assert.equal(confirmedBeforeFault.length, 3);
  const faultAt = performance.now();
  writeFileSync(primary, 'corrupted'); // own new lab file only
  assert.equal((await request(url)).status, 503);
  const metricsBeforeRecovery = service.metrics();
  await service.close(); service = null;
  const earlyTransport = await load(url, 1, 1); // old local listener has been closed
  assert.equal(earlyTransport.attempts[0].status, 0);
  assert.ok(earlyTransport.attempts[0].ms >= 0 && earlyTransport.attempts[0].ms < 2500);
  assert.equal(earlyTransport.attempts[0].errorKind, 'TypeError');
  assert.equal(existsSync(recovered), false);
  copyFileSync(backup, recovered);
  assert.equal(hash(recovered), hash(backup));
  assert.deepEqual(readRows(recovered), initial);
  service = startService(recovered);
  url = await service.listen();
  const restored = await request(url);
  assert.equal(restored.status, 200);
  assert.deepEqual(restored.body, initial);
  assert.equal((await request(url, 'reader', 'POST', { title: 'still denied' })).status, 403);
  assert.deepEqual(readRows(recovered), initial);
  const recoveryMs = performance.now() - faultAt;
  const logs = JSON.stringify([...metricsBeforeRecovery.logs, ...service.metrics().logs]);
  assert.ok(Object.values(tokens).every(token => !logs.includes(token)));
  writeFileSync(join(folder, 'report.json'), JSON.stringify({ baseline, stressed, earlyTransport,
    peakActive: metricsBeforeRecovery.peak, rejected: metricsBeforeRecovery.rejected,
    recoveryMs, lostConfirmedIds: [3], result: 'PASS: scoped security/load/fresh restore fixture' }, null, 2));
  console.log(readFileSync(join(folder, 'report.json'), 'utf8'));
} finally {
  if (service) await service.close();
}
```

JSON файлыг бүхлээр нь synchronous write хийсэн нь жижиг local fixture-ийн хялбаршуулалт. Concurrent POST нь body унших зуур interleave хийж lost update үүсгэж болох тул энэ код multi-writer correctness батлахгүй; load нь GET-only. Production-д 07-ын нэг transaction/shared constraint зарчим, durable DB, concurrency test хэрэгтэй. Host crash дундах partial file write, disk flush, tamper-resistant audit шалгаагүй.

Кодыг нэг дор цээжлэхгүй. Нэг request-ийг дараах дарааллаар уншаад хэсэг бүрийн оролт/гаралтыг тайлбарла:

| Хэсэг | Бодит үүрэг, яагаад энэ дарааллаар вэ? |
| --- | --- |
| `roleFor` | Bearer утгыг process доторх random capability-тай тулган role эсвэл null буцаана. Client өөрөө `role=editor` гэж хэлээд эрх авдаггүй |
| Эхний `if`-үүд | Identity→path/method→write permission. Permission үгүй бол storage-д хүрэхээс өмнө401/403 гарна |
| `active/capacity` | Энэ request-д боловсруулах slot байна уу? Үгүй бол503; байгаа бол finally-д заавал суллана |
| `readRows` | File parse төдийгүй fixture-ийн id/title contract зөв үү? Corrupt бол public error нь file path/stack задлахгүй |
| Body chunks | 1024 byte-ийг давуулахгүй цуглуулж **дараа нь** UTF8 decode хийнэ. Нэг Монгол үсгийн byte хоёр chunk-д хуваагдаж болно |
| `next` ба write | Хуучин array-г засахгүй шинэ record-той array үүсгэнэ. Энэ local file write нь DB transaction-ийг орлохгүй |
| `load` | Хэдэн client worker хэдэн GET хийснийг, failed attempt-ийг хамт хадгална. Жижиг run-д жинхэнэ production traffic тархалт байхгүй |
| Fresh recovery | Хуучин primary-ийг overwrite хийж PASS болгохгүй; тусдаа file/service дээр expected content ба deny-г дахин шалгана |

**Чиглүүлсэн тайлбар:** reader POST хийхэд ямар function storage-г уншихаас өмнө зогсоох вэ? Editor empty title явуулбал permission давсан ч validation яагаад400 болох вэ? Энэ хоёрт file content ижил хэвээр байх assert-ийг кодоос ол. Capability secret log-д байхгүй ч URL/body зэрэг бусад сувагт secret орж болохыг тусад нь бод.

## 3. Хэмжүүрийг зөв унших

`successP95ms` нь амжилттай HTTP200-уудын95-р percentile; error latency-г үүнд хольж хурдан503-ыг “latency сайжрав” гэж тайлбарлахгүй. `completedRps`-д error орно, `successRps`-д зөвхөн200. Error0 статус нь transport/timeout/response-parse error-ийг тэмдэглэсэн; `ms` нь тухайн оролдлогын бодит elapsed хугацаа. 3000ms timeout setting нь error бүр3000ms үргэлжилсэн гэсэн observation биш.

Report-д attempt бүрийн id/status/ms/safe error kind хадгална; token/body/URL оруулахгүй. Хаасан local listener рүү нэг хүсэлт явуулах negative test нь early connection failure-ийн хэмжсэн хугацааг timeout setting-ээс ялгана. Жижиг40 request-ээс урт хугацааны p99 SLO батлахгүй.

Capacity4, synthetic delay10ms гэдэг нь CPU4 core эсвэл actual database saturation биш. `peakActive`, rejected нь **энэ admission model**-ийн saturation evidence. Нэг process дотор client/server ажиллаж байгаа нь shared event-loop/cache/warm-up bias-тай. Ижил machine/config дээр хэд хэдэн bounded run хийж raw result-аа хадгал; production capacity, container/VM overhead, интернет latency гэж ерөнхийлөхгүй.

Сургалтын run-ийн target: baseline GET40-д error0, success p95<200ms гэж **урьдчилан** тавьж болно. Hardware/process load-оос болж босго давбал target fail гэж бичээд шалтгааныг судал; энэ нь OS/VM-аас болсон гэдгийг шууд батлахгүй. p95-ийн хариуг мэдсэний дараа target-аа өөрчилж pass болгохгүй. Stressed case-д overload503 гарч, state эвдээгүй нь availability/capacity policy-ийн trade-off.

## 4. Recovery ба RPO/RTO

Backup дээр alpha/beta хоёр байна; gamma-г нэмсний дараа primary эвдэрсэн. Fresh restore хоёр мөрийг зөв сэргээсэн ч **confirmed gamma алдагдсан**. “Restore PASS” гэдэг нь RPO0 гэсэн үг биш. Энэ run-д lostConfirmedIds=[3] гэдгийг ил бичсэн. Wall-clock write timestamp/schedule бүртгээгүй тул цагийн RPO-г тооцож батлаагүй.

`recoveryMs` нь програм fault үүсгэсэн үеэс fresh service-ийн HTTP/content/deny шалгалт дуустал elapsed хугацаа. Хүн fault мэдрэх, on-call ирэх, backup олох, image/key/network сэргээх production RTO ороогүй. Энэ local auto-recovery хугацааг business RTO гэж бүү нэрлэ. Backup нэг host-д тул host loss-д хоёулаа алга болно.

Сэргээсний дараа агуулга төдийгүй permission дахин шалгасан. Real DB-д schema/constraint/identity/owner/grant нэмнэ; CLOUD03-ын fresh DB restore ажил үүний жишээ. IaC state backup-ийг сэргээх нь notes/DB өгөгдлийг сэргээхгүй.

## 5. Secret, image ба incident review

Багшийн код Authorization header-ийг log-д хуулдаггүй. Гэхдээ энэ нь **бүх** log redaction батлагдсан гэсэн үг биш: URL query, request body, dependency error, proxy log, crash dump-ийг production-д тусад нь шалгана. Энэ lab-д URL тогтмол, token process memory-д, report synthetic aggregate байна.

Image dossier-д CLOUD04-ийг бодитоор хийсэн бол `imageID`, registry/tag/digest/date, source/provenance, SBOM/scanner version/report, fixable issue/support window, nonroot/capability/securityContext-оо холбо. Хийгээгүй бол `image_scan_not_run` бич; tag-аас “аюулгүй” гэж дүгнэхгүй. Scan ногоон нь permission/secret/runtime isolation-ийн баталгаа биш.

Incident tabletop: “reader token log-д гарсан” гэсэн **шинэ зохиомол** нөхцөл. Эхлээд affected log/artifact-ийн хүрээг тогтоо; хандалтыг хязгаарла; token revoke/rotate, dependent client update, old-token deny, new-token expected access шалга; retention/evidence хамгаал; шалтгаан болсон logging-ийг зас. Нотолгоог арилгахын тулд бүх log-ийг устгахгүй. Энэ алхмуудыг хийсэн мэт биш, owner/command/expected evidence-тэй төлөвлөгөө болгон бич.

## 6. Дадлага ба өөрийгөө шалгах — өөр fault, өөр load

Бие даалт: шинэ **шинэ run folder**-д GET/POST холимог workload загварчил. Зэрэг POST-аар lost update гарч болохыг эхлээд тайлбарлаад энэ file fixture-ийг production-safe гэж нэрлэхгүй. CLOUD07-ийн SQLite transaction repository эсвэл өөрийн serialization/unique constraint бүхий тусгаар шийдэл сонгож, хоёр writer-ийн exact final rows-ийг шалгах test нэм. Багшийн title-г солих төдий ажил биш.

Дараа backup readable боловч **wrong version/content** гэсэн recovery fault өг. Хэш нь backup-тай таарч байсан ч business content буруу байж болох уу? Expected known record/constraint, backup timestamp/sequence, restore point, customer confirmation-ийг ямар дарааллаар шалгах вэ? Restore success-ийг content acceptance-гүй зарлахгүй.

Сонгосон representative payload, concurrency profile, request count, warm-up, resource config-оо run-ээс өмнө бич. Baseline/өөр profile-ийн latency distribution, success/error throughput, saturation-г ялга; provider/region/date-ийн **синтетик** unit cost assumption өгөөд cost per1000 **successful** requests тооц. Actual cloud billing гэж нэрлэхгүй. RPO/RTO/SLO target-аас аль нь хангагдсан, аль нь хэмжигдээгүйг хүснэгтэд тэмдэглэ.

**Hint:** hash нь хоёр file ижил эсэх, semantic record нь хүссэн агшин мөн эсэхийг шалгана. Өнгөрсөн successful request count-ийг total attempts-тай бүү соль. Authentication/authorization deny нь effect unchanged гэсэн assertion-тай байвал илүү утгатай.

## 7. Шалгуур ба суулт

Суулт1: объект/threat/permission/target. Суулт2: local negative security + bounded baseline/stress. Суулт3: fresh recovery/content/deny + loss boundary. Суулт4: өөр writer/fault/load dossier, дараа өдөр тэмдэглэлгүйгээр boundary-г тайлбарлах. Цаг хүрэхгүй бол schedule сунгана.

| Шалгуур | Нотолгоо |
| --- | --- |
| Least privilege | Invalid401, reader write403, editor valid201, denied/invalid effect unchanged |
| Load | Урьдчилсан target, 2 profile, success latency/throughput/error, model saturation ба хязгаар |
| Recovery | Fresh target, hash+exact content, lost confirmed write, permission recheck |
| Operational judgment | Secret/image/not-run, шинэ incident/fault, RPO/RTO/SLO/cost-ийн ялгаа |
| Бие даалт | Шинэ concurrency/content кейсийн өөрийн test/тайлбар; assisted/independent ялгаатай |

Материал бэлтгэгдсэн нь курс үзсэн ахиц биш. Live VM/K8s/cloud ownership/recovery туршлага энэ local dossier-оор автоматаар батлагдахгүй.

## Дүгнэлт

Нэг системийн зөвшөөрөл, ачаалал, сэргээх үр дүнг хамт шалгахад тодорхой trade-off харагдана. “Тест ногоон” гэхээс илүү ямар target, өгөгдөл, fault, хязгаарын хүрээнд ногоон болсныг хэлж сурна.

## Эх ба шалгасан хүрээ

2026-11-12-нд [Google SRE — Monitoring Distributed Systems, four golden signals/tail latency](https://sre.google/sre-book/monitoring-distributed-systems/), [Node24 HTTP server lifecycle](https://nodejs.org/docs/latest-v24.x/api/http.html), [AWS shared responsibility](https://aws.amazon.com/compliance/shared-responsibility-model/), [Kubernetes security context](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/)-ийн холбогдох хэсгийг нээж шалгав. Node/HTTP жишээ, rate/capacity/target/data/fault нь өөрийн зохиосон. Actual local replay ба source access-ийн нарийн бүртгэл implementation тайланд байна; actual image scan, VM/container resource benchmark, public cloud, production identity/recovery ажиллуулаагүй.

⬅️ [Курсийн эхлэл](../README.md)

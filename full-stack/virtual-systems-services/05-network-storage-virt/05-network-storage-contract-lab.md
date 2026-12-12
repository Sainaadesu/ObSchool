# 05 — Хүсэлтийн зам ба хадгалалтын contract-ийг шалгах

**Нэмэлт тайлбар · 2026-11-12.** Сүлжээ/хадгалалтын нэрийг жагсаахын оронд нэг хүсэлт хаана зогссоныг, нэг өгөгдөл ямар үйлдлээр өөрчлөгдөхийг мөрдөнө. Доорх model нь бодит router, NAS, SAN эсвэл object service биш.

## Зорилго

VM доторх апп `https://catalog.example.test/books/7`-г хүсэв. Нэр нь олдохгүй байх, firewall хориглох, destination дээр процесс сонсохгүй байх гурав ижил алдаа биш. Сүлжээ амжилттай байсан ч өгөгдлийн permission/backup contract буруу бол файл алдагдаж болно.

Төгсөх бүтээл: хүсэлтийн зургаан алхмын мөр, хоёр өөр fault-ийн онош, block/file/object-ийн update/delete/recreate/restore хүснэгт, шинэ workload-д үндэслэсэн сонголт. Тогтмол цагт шахахгүй; хүснэгтийн мөр бүрийг тайлбарлаж шалгана.

## 1. Нэрээс process хүртэл

Энэ нь **зохиомол trace**. `198.51.100.20`, `203.0.113.9` нь тайлбарын documentation address; тэдгээр рүү бодит хүсэлт явуулахгүй.

| Алхам | Оролт → үйлдэл → гаралт | Шалгах нотолгоо |
| --- | --- | --- |
| DNS | catalog.example.test → нэрийг resolve → 198.51.100.20 | DNS answer/error; нэр олдсон нь TCP хүрсэн баталгаа биш |
| Route | destination IP → routing decision → VM-ийн gateway | Guest route/interface; буруу gateway нь DNS-ээс өөр fault |
| NAT | 10.0.2.15:51000 → outbound mapping → 203.0.113.9:62000 | Connection mapping; reply-г guest рүү буцаах state |
| Filter | destination:443 → rule evaluation → allow/deny | Аль interface/direction/rule, deny log |
| Listener | destination:443 → TCP listener → connection | Server listener/process; allow rule процесс асаадаггүй |
| TLS/HTTP | TLS peer verification → HTTP path → status/body | Certificate/hostname, status, body; TCP success = апп success биш |

NAT нь address/port хувиргалт; authentication/authorization эсвэл бүх traffic-д firewall болдог нэр биш. VirtualBox-ийн энгийн NAT-д outbound эхэлсэн connection-ийн reply ирж болно; inbound guest service-д port forwarding зэрэг тусдаа тохиргоо хэрэгтэй. Host-only нь host-той холбодог, internal нь сонгосон VM-үүдийн дотоод сүлжээ; бүх adapter/share-ийг хамт шалгана.

## 2. Багшийн оношилгооны model

Шинэ `practice/cloud05-<өөрийн-тэмдэг>/contracts.mjs`-д хадгалж `node contracts.mjs` ажиллуул. External network, routing table, host firewall-ийг өөрчлөхгүй.

```javascript
import assert from 'node:assert/strict';
const baseline = { dns: true, route: true, nat: true, allow: true, listener: true, tls: true };
function trace(config) {
  const stages = ['dns', 'route', 'nat', 'allow', 'listener', 'tls'];
  const failed = stages.find(stage => !config[stage]);
  return failed ? { stop: failed, http: null } : { stop: null, http: 200 };
}
assert.deepEqual(trace(baseline), { stop: null, http: 200 });
assert.equal(trace({ ...baseline, dns: false }).stop, 'dns');
assert.equal(trace({ ...baseline, allow: false }).stop, 'allow');
assert.equal(trace({ ...baseline, listener: false }).stop, 'listener');
assert.equal(trace({ ...baseline, tls: false }).http, null);
console.log('PASS: distinct request boundaries');
```

Model-ийн stage order нь тайлбарын abstraction; бодит firewall/NAT hook-ийн дараалал platform/direction-оос хамаарна. Timeout ганцаараа аль stage failed гэдгийг тодорхойлохгүй. Нэг fault оруулж, таамгаа нарийсгах нэг ажиглалт сонго; бүх rule-ийг нээхгүй.

**Ажилласан жишээ:** DNS answer зөв, guest route байгаа, filter deny log destination443-г заасан, listener шалгаагүй байна. Нотлогдсон fault нь filter. Listener унтарсан гэж хараахан хэлэхгүй. Зөв rule-ийг хязгаарласан destination/port/source-оор зассаны дараа TLS/HTTP-г дахин шалгана.

## 3. Local loopback дээр бодитоор ажиглах жижиг ажил

Дараахыг тусдаа `loopback.mjs`-д хадгал. Node process зөвхөн `127.0.0.1`-ийн санамсаргүй сул port дээр өөрөө server үүсгэж, шалгаад хаана. Энэ нь OS-ийн нэр тайлах resolver, TCP/HTTP-ийн **локал** ажиглалт. `lookup('localhost')` нь hosts файл зэрэг OS-ийн эх ашиглаж болох тул DNS server рүү query явсан, эсвэл VM NAT, route, firewall, TLS ажилласан гэдгийг батлахгүй.

```javascript
import assert from 'node:assert/strict';
import http from 'node:http';
import { lookup } from 'node:dns/promises';
const addresses = await lookup('localhost', { all: true });
assert.ok(addresses.length > 0);
const server = http.createServer((req, res) => {
  res.writeHead(req.url === '/books/7' ? 200 : 404, { 'Content-Type': 'text/plain' });
  res.end(req.url === '/books/7' ? 'book-7' : 'not-found');
});
try {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const url = `http://127.0.0.1:${server.address().port}`;
  const ok = await fetch(`${url}/books/7`, { signal: AbortSignal.timeout(2000) });
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), 'book-7');
  const missing = await fetch(`${url}/missing`, { signal: AbortSignal.timeout(2000) });
  assert.equal(missing.status, 404);
  await missing.text();
  console.log(JSON.stringify({ addresses, result: 'PASS: local HTTP 200/404' }));
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
```

`localhost` олон IPv4/IPv6 answer-тай байж болно. Client-д127.0.0.1-г зориуд өгсөн тул энэ test resolver-ийн answer бүрийг дамжуулж шалгаагүй. 404 нь server хүрсэн ч path байхгүй гэсэн application-level үр дүн; “интернет тасарсан” гэж оношлохгүй.

## 4. Хадгалалт: объект ба үйлдлийг ялгах

Ижил `ABCDEF` өгөгдлийг гурван interface-ээр үзүүлье. **Block** client-д byte/block байрлал өгнө; filesystem-ийн filename нь өөр давхарга. **File** client path-аар open/read/write хийдэг; permission/locking нь filesystem/protocol-ийн contract. **Object** client key-аар бүхэл value put/get хийдэг нийтлэг API; range read, multipart, conditional update зэрэг боломж нь service-specific. Object key дотор `/` байгаа нь POSIX folder semantics батлахгүй.

Доорхыг `contracts.mjs`-ийн төгсгөлд нэм. Pure in-memory model учраас process дуусвал бүгд алга болно; actual durable storage гэж бүү нэрлэ.

```javascript
const putObject = (store, key, value, canWrite) => {
  if (!canWrite) throw new Error('denied');
  return { ...store, [key]: value };
};
const bytes = [65, 66, 67, 68, 69, 70]; // ASCII ABCDEF
const patched = bytes.map((value, index) => index === 2 ? 88 : value);
assert.equal(String.fromCharCode(...patched), 'ABXDEF');
assert.equal(String.fromCharCode(...bytes), 'ABCDEF');
const files = { '/team/note.txt': 'ABCDEF' };
const updatedFiles = { ...files, '/team/note.txt': 'ABXDEF' };
const originalObjects = { 'team/note.txt': 'ABCDEF' };
const updatedObjects = putObject(originalObjects, 'team/note.txt', 'ABXDEF', true);
assert.throws(() => putObject(originalObjects, 'team/note.txt', 'bad', false), /denied/);
assert.equal(originalObjects['team/note.txt'], 'ABCDEF');
const backup = structuredClone(updatedObjects);
const deleted = Object.fromEntries(Object.entries(updatedObjects).filter(([key]) => key !== 'team/note.txt'));
assert.equal(deleted['team/note.txt'], undefined);
const newClientSameStore = { store: updatedObjects };
assert.equal(newClientSameStore.store['team/note.txt'], 'ABXDEF');
const freshRestoredStore = structuredClone(backup);
assert.equal(freshRestoredStore['team/note.txt'], 'ABXDEF');
assert.equal(updatedFiles['/team/note.txt'], freshRestoredStore['team/note.txt']);
console.log('PASS: update, denied write, delete, client recreation, fresh restore model');
```

Client recreation нь backing store-ийг устгаагүй учраас үлдсэн. Харин store delete нь өөр үйл явдал; өмнө нь авсан тусдаа backup-оос fresh store-д сэргээв. Replication нь зөвшөөрөгдсөн delete/corruption-ийг ч тарааж болдог тул backup retention, versioning, permission, restore verification-ийг орлохгүй.

| Contract | Заавал асуух зүйл |
| --- | --- |
| Update | Byte range, file write, whole-object replacement аль нь вэ? Concurrent writer-ийг яаж зохицуулах вэ? |
| Permission | Read/write/delete тус бүр хэн зөвшөөрөх вэ? Permission deny үед хуучин content хэвээр үү? |
| Persistence | Client/Pod/VM солигдох, volume устах, host/zone алдагдах тус бүрд юу үлдэх вэ? |
| Recovery | Ямар агшны backup, хаана, ямар key/role хэрэгтэй, content/hash ба constraint-ийг яаж шалгах вэ? |

## 5. NAS/SAN-ийг зөв сонгох

NAS нь network file interface, SAN нь network block interface гэсэн ялгаатай. SAN нь FC эсвэл iSCSI зэрэг зам хэрэглэж болно; NAS ч өндөр throughput/parallel workload дэмжиж болно. Нэрээс нь latency/үнэний universal rank гаргахгүй. Өөр backend, cache, network, queue depth, file size, read/write ratio-тай хэмжилтүүдийг шууд харьцуулахгүй.

Ажилласан сонголт: багийн олон client нэг folder-д зураг оруулж, shared path/permission хэрэгтэй бол file service эхний нэр дэвшигч. Зураг нийтэд түгээх, key-based lifecycle/versioned archive хэрэгтэй бол object service + delivery layer үнэл. DB-ийн frequent random page update-д тухайн engine-ийн дэмжсэн block/file contract, latency, fsync/durability, failover шаардлагыг тулгана. “DB учраас SAN заавал”, “object учраас үргэлж хямд” гэсэн шийдвэр биш.

## 6. Дадлага ба өөрийгөө шалгах — өөр workload

Шинэ case: хоёр writer ижил `report.json`-ийн version7-г уншаад өөр өөр засвар бэлтгэв. Эхний write version8 болсон. Хоёр дахь writer хуучин7 дээр тулгуурлан overwrite хийх гэж байна. Fixture-д `expectedVersion` шалгаж зөвхөн таарвал шинэ object буцаадаг **conditional update** нэм; stale write үед content/version хоёулаа хэвээр байх assert бич. Энэ нь бүх object service-ийн ETag/version API яг адил гэсэн үг биш.

Дараах хоёр fault-д тус тус нэг evidence→hypothesis→next check мөр бич:

- DNS lookup fail, destination IP руу холболт шалгаагүй. Firewall rule-ийг нээхээс өмнө юу шалгах вэ?
- DNS success, filter allow, TCP connection refused. File permission засах нь яагаад эхний зөв алхам биш вэ?

Өөрийн workload contract гарга: 20GB зургууд өдөрт1000 нэмэгдэнэ, shared folder editing шаардлагагүй, буруу delete-ээс өчигдрийн байдлыг сэргээх ёстой. Storage interface, write/delete/read principal, retention/restore key, хэмжих хоёр metric, нэг failure domain-оо сонго. Гараар file/object model хийснийг actual NAS/SAN benchmark гэж бүү тайлагна.

**Hint:** permission check-ийг update-ийн өмнө байрлуул. `expectedVersion` нь одоо store-д байгаа version-той харьцуулагдана. Сүлжээний stage-ийн fail нь downstream stage-ийн байдалд нотолгоо биш.

## 7. Шалгуур ба суулт

Суулт1: trace ба хоёр fault. Суулт2: model/loopback-ийн гаралт, storage contract. Суулт3: stale write ба шинэ workload-ийн шийдвэр. Алдаа гарвал тухайн ойлголтын мөрийг дахин ажилла; хугацаагаар тэнцүүлэхгүй.

Тэнцэхэд DNS/route/NAT/filter/listener/TLS ялгаа, model ба loopback-ийн ялгаатай proof, denied write unchanged, restore content, stale version negative case, workload-д суурилсан хэмжих төлөвлөгөө хэрэгтэй. Actual router/NAS/SAN permission/throughput/live backup шалгаагүй бол `not_run` гэж тусад нь бич.

## Дүгнэлт

Interface-ийн нэр нь хүсэлт/өгөгдлийн бүх contract биш. Зөв boundary дээр нотолгоо цуглуулж, update/delete/recovery-ийн тусдаа үр дүнг шалгаснаар шинэ fault-д шийдвэр гаргаж чадна.

## Эх ба шалгасан хүрээ

2026-11-12-нд [Oracle Virtual Networking — NAT/internal/host-only](https://docs.oracle.com/en/virtualization/virtualbox/7.1/user/networkingdetails.html), [EBS block volume/lifecycle](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes.html), [EFS NFS/file service](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html), [S3 object overview](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), [Node HTTP](https://nodejs.org/api/http.html), [Node24 DNS — dnsPromises.lookup/implementation considerations](https://nodejs.org/docs/latest-v24.x/api/dns.html)-г нээв. Node-ийн эх нь OS name resolution ба network DNS query хоёрын ялгааг тайлбарладаг. Model/address/workload нь өөрийн зохиосон; provider pricing/performance claim биш. Loopback/model-ийн actual replay-г implementation тайлангаас тулга. Бодит DNS server config, NAT/firewall, NAS/SAN, EBS/EFS/S3 account-д өөрчлөлт эсвэл хэмжилт хийгээгүй.

➡️ Дараагийн модуль: [Cloud загварууд](../06-cloud-models/README.md)

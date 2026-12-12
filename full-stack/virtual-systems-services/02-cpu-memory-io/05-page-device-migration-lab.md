# 05 — Хаяг, төхөөрөмжийн хүсэлт, migration-ийн тоон мөр

**Нэмэлт тайлбар · 2026-11-12.** Энд kernel бичихгүй. Нэг guest-ийн өгсөн хаяг, нэг төхөөрөмжийн хүсэлт, нэг migration-ийн үлдэгдлийг мөр бүрээр гаргана.

## Зорилго

Guest апп `16913` гэсэн санах ойн хаягаас нэг byte уншихыг хүсэв. Тэр тоо host RAM-ийн яг тэр байрлал гэсэн үг үү? Үгүй: guest-ийн хаягийг guest OS, дараа нь hypervisor-ийн mapping-ээр тайлна. Хуудасны **дугаар** ба хуудсан доторх **offset** хоёрын аль нь өөрчлөгдөхийг тоогоор шалгана.

Төгсөх бүтээл: normal/deny/not-present хаягийн мөр, CPU/device замын тайлбар, pre-copy-ийн iteration хүснэгт ба pause/abort шийдвэр. Бодит KVM хэмжилт гэсэн нэр өгөхгүй.

## 1. Хаягийн тоог хуваах

Манай зохиомол систем нэг хуудсыг 4096 byte гэж авна. `16913 = 4 × 4096 + 529`: guest virtual page (GVP) 4, offset 529. Offset гэдэг нь энэ хуудасны эхлэлээс 529 byte зайд байна гэсэн утгатай.

| Давхарга | Mapping | Зөвшөөрөл |
| --- | --- | --- |
| Guest page table | GVP 4 → guest physical page 9 | read/write |
| Guest page table | GVP 5 → guest physical page 10 | read only |
| Nested mapping | guest physical page 9 → host physical page 30 | read/write |
| Nested mapping | guest physical page 10 → host physical page 31 | read only |

Эхлээд GPA = `9×4096+529 = 37393`. Дараа нь HPA = `30×4096+529 = 123409`. Хуудасны хэмжээ ижил энэ загварт offset хэвээр үлдэнэ. Зөвшөөрөл хоёр давхаргад хоёуланд нь нийцэх ёстой. Guest write зөвшөөрсөн ч nested mapping write хориглосон байвал бичих боломжгүй.

Бодит x86 дээр TLB нь орчуулгын cache; EPT/NPT нь hardware-ийн хоёр дахь шатны mapping-д тусална. Энд TLB hit/miss, олон шаттай table walk, huge page, MMIO address range-ийг хэрэгжүүлээгүй. Guest page fault ба nested fault/exit нь өөр шалтгаан; “алдаа бүр host RAM дууссан” гэж дүгнэхгүй.

## 2. Багшийн ажилласан fixture

Шинэ `practice/cloud02-<өөрийн-тэмдэг>/trace.mjs` файлд хадгалж `node trace.mjs` ажиллуул. Физик RAM, VM, сүлжээнд хандахгүй.

```javascript
import assert from 'node:assert/strict';
const pageBytes = 4096;
const guest = { 4: { page: 9, write: true }, 5: { page: 10, write: false } };
const nested = { 9: { page: 30, write: true }, 10: { page: 31, write: false } };
function translate(address, operation, g = guest, n = nested) {
  if (!Number.isSafeInteger(address) || address < 0) throw new Error('bad address');
  if (!['read', 'write'].includes(operation)) throw new Error('bad operation');
  const page = Math.floor(address / pageBytes);
  const offset = address % pageBytes;
  const first = g[page];
  if (!first) return { fault: 'guest-not-present', page, offset };
  if (operation === 'write' && !first.write) return { fault: 'guest-permission', page, offset };
  const second = n[first.page];
  if (!second) return { fault: 'nested-not-present', page, offset };
  if (operation === 'write' && !second.write) return { fault: 'nested-permission', page, offset };
  return { gpa: first.page * pageBytes + offset, hpa: second.page * pageBytes + offset, offset };
}
assert.deepEqual(translate(16913, 'read'), { gpa: 37393, hpa: 123409, offset: 529 });
assert.equal(translate(5 * pageBytes + 7, 'write').fault, 'guest-permission');
assert.equal(translate(6 * pageBytes, 'read').fault, 'guest-not-present');
const restricted = { ...nested, 9: { ...nested[9], write: false } };
assert.equal(translate(16913, 'write', guest, restricted).fault, 'nested-permission');
assert.equal(translate(16913, 'read', guest, {}).fault, 'nested-not-present');
console.log('PASS: address, offset and both permission boundaries');
```

`guest-not-present`-д guest OS demand paging хийж болох ч энэ fixture автоматаар дискнээс хуудас уншихгүй. `nested-permission`-д hypervisor ямар арга хэмжээ авахыг configuration шийднэ; дангаар нь халдлага гэж нэрлэхгүй. Тоон хариу зөв ч яагаад гэдгийг тайлбарлаж чадахгүй бол эхний хүснэгт рүү буц.

## 3. CPU ба device хүсэлтийн зам

Guest CPU `7+5` тооцоход virtual CPU ажиллаж буй host CPU дээр зөвшөөрсөн энгийн instruction шууд гүйцэтгэгдэж болно. **Instruction бүр** hypervisor руу software call болдоггүй. Харин intercepted I/O зэрэг тохируулсан үйл явдал VM-exit үүсгэж, hypervisor/VMM шалтгааныг боловсруулсны дараа guest үргэлжилнэ. Exit-ийн тоо дангаараа нийт performance биш; exit бүрийн ажил, scheduling, I/O мөн нөлөөлнө.

100 byte сүлжээгээр илгээхийг хоёр замаар мөрдөе:

| Алхам | Emulated device | Paravirtualized device-ийн хялбаршуулсан зам |
| --- | --- | --- |
| 1 | Guest driver virtual NIC register-д хүсэлт өгнө | Virtio driver shared queue-д descriptor байрлуулна |
| 2 | Intercept/exit, VMM hardware register-ийн утгыг emulate хийнэ | Backend descriptor-ийг уншина; notification/exit batching байж болно |
| 3 | Host backend жинхэнэ I/O хийнэ | Host backend жинхэнэ I/O хийнэ |
| 4 | Completion/interrupt → guest driver | Used queue/completion notification → guest driver |

Descriptor нь “аль buffer, хэдэн byte, ямар чиглэл” гэсэн хүсэлтийн тайлбар. Virtio хэрэглэсэн нь guest kernel-ийг бүхэлд нь paravirtualized болгосон гэсэн үг биш; hardware-assisted CPU + PV I/O зэрэгцэж болно. DMA passthrough-д IOMMU/permission тусдаа boundary; энэ table passthrough-ийг шалгаагүй.

**Чиглүүлсэн ажил:** “guest send хүсэлт өгсөн, backend packet явуулсан, completion notification алдагдсан” гэхэд guest юу мэдэх, external receiver юу харсан байж болохыг тусад нь бич. Guest timeout = packet огт гараагүй гэсэн баталгаа юу? Нэг хүсэлтийн retry нь давхар effect үүсгэж болохыг 07-ын event lab-тай холбо.

## 4. Pre-copy-г тоогоор бодох

VM-ийн 1024 MiB RAM-ийг 256 MiB/s **үр ашигтай** хурдаар зөөнө. Workload секундэд 64 MiB өөр хуудсыг dirty болгож байна гэж хялбаршуулъя. Эхний copy 4 s үргэлжилж, энэ хооронд 256 MiB дахин dirty болно. Үлдэгдлийг дараагийн round-д хуулна.

| Round | Хуулах MiB | Copy хугацаа s | Энэ хооронд dirty MiB |
| --- | ---: | ---: | ---: |
| 0 | 1024 | 4 | 256 |
| 1 | 256 | 1 | 64 |
| 2 | 64 | 0.25 | 16 |

16 MiB үлдсэн үед VM-ийг pause хийж хуулбал RAM-ийн copy дангаараа `16/256 = 0.0625 s`. Device state ба switchover overhead-ийг **зохиомлоор** 0.02 s гэж нэмбэл 0.0825 s. Сургалтын pause target 0.1 s-д багтана. Энэ нь бодит downtime-ийн benchmark/амлалт биш; storage/network/device handoff, repeated dirty pages, compression, bandwidth variation-ийг загварчилсангүй.

Томьёог хүснэгтийн дараа нэрлэе: `nextMiB = currentMiB × dirtyMiBps / copyMiBps`. Dirty/copy харьцаа 1-ээс бага бол энэ загварт үлдэгдэл багасна; 1 буюу их бол багасах баталгаа алга. RAM-ийн хэмжээнээс их үлдэгдэл гарвал RAM-аар cap хийнэ — нэг page-ийг олон удаа бичсэн нь олон шинэ page гэсэн үг биш.

```javascript
const rounds = (ram, copy, dirty, count) => {
  if (![ram, copy, dirty, count].every(Number.isFinite) || ram <= 0 || copy <= 0 || dirty < 0 || !Number.isInteger(count) || count < 1) throw new Error('bad rates');
  return Array.from({ length: count }).reduce((rows) => {
    const mib = rows.length ? rows.at(-1).nextMiB : ram;
    const seconds = mib / copy;
    return [...rows, { mib, seconds, nextMiB: Math.min(ram, dirty * seconds) }];
  }, []);
};
assert.deepEqual(rounds(1024, 256, 64, 3).map(r => r.nextMiB), [256, 64, 16]);
assert.deepEqual(rounds(1024, 256, 320, 3).map(r => r.nextMiB), [1024, 1024, 1024]);
assert.equal(16 / 256 + 0.02, 0.0825);
console.log('PASS: converging and non-converging pre-copy fixtures');
```

Энэ блокийг өмнөх `trace.mjs`-ийн төгсгөлд нэм. Өндөр dirty rate-д “арай олон round хийвэл заавал дуусна” гэж хүлээхгүй. Migration-ийг хойшлуулах/abort хийх, workload write rate-ийг тохиролцон бууруулах, илүү bandwidth эсвэл өөр арга сонгохыг үнэлнэ. Post-copy нь өөр failure trade-off-той; pre-copy-ийн zero-downtime шидэт хувилбар биш.

## 5. Дадлага ба өөрийгөө шалгах — өөр өгөгдөл, өөр шийдвэр

1. Page size 4096 хэвээр, guest page 7→GPP 12 read/write, nested page12→HPP40 **read only**. `7×4096+4095` хаягийг read ба write хийх үр дүнг тайлбарла. Дараагийн byte буюу `8×4096`-д яагаад ижил mapping автоматаар хэрэглэхгүй вэ? Өөрийн assert нэм; багшийн mapping-ийг засахын оронд шинэ объект үүсгэ.
2. Guest-ийн read хууль ёсны ч nested mapping байхгүй бол аль түвшинд юу нотлогдсон, юуг хараахан мэдэхгүйг бич.
3. 2048 MiB RAM, copy128 MiB/s, dirty96 MiB/s, overhead0.03 s, pause target0.12 s, ихдээ **зургаан pre-copy round** гэсэн workload contract өгөгдөв. Round хүснэгт, үлдсэн pause тооцоо, continue/abort шийдвэр гарга. Зургаан round бол сургалтын алгоритмын stop condition; сурах цагийн cap биш.
4. Дараа нь dirty160 MiB/s болсон кейсийг харьцуул. VM ажиллаж байгаа үед source-ийг шууд устгах нь яагаад зөв cleanup биш вэ? Target resume/ownership handoff батлагдаагүй бол source lifecycle-ийг яаж хамгаалах вэ?

**Hint:** offset-ийн хамгийн их утга4095; дараагийн byte шинэ page. Migration-д MiB ба MiB/s-ийг хуваахад секунд гарна. Боломжтой pause-оос overhead-ийг хасаад үлдсэн RAM copy budget-ээ бод.

## 6. Шалгуур, суулт, хязгаар

Суулт 1: хаяг/зөвшөөрлийн хоёр давхаргыг гараар мөрдөж fixture-ээр тулга. Суулт 2: энгийн instruction, intercepted I/O, virtio completion-ийн input→process→output-ийг тайлбарла. Суулт 3: migration-ийн шинэ rate/capacity case-д шийдвэрээ хамгаал. Шаардлагатай давталтад тогтмол цаг тулгахгүй.

Тэнцэхэд **offset boundary + guest/nested deny + not-present**, төхөөрөмжийн амжилт/notification-ийн ялгаа, нэг converging ба нэг non-converging хүснэгт, pause/abort-ийн нэгжтэй үндэслэл бүгд хэрэгтэй. Нэрийн жагсаалт эсвэл PASS мөр дангаараа хангалтгүй. VM-exit count, actual TLB/migration downtime-ийг хэмжээгүй бол `not_measured` гэж бич.

## Дүгнэлт

Виртуалчлалын механизм нь оролтын хаяг/хүсэлт/төлөвийг тодорхой дүрмээр хөрвүүлдэг. Хоёр давхаргын зөвшөөрөл, completion-ийн хил, copy/dirty-ийн харьцааг мөрдөж чадвал зураг дээрх сум бодит утгатай болно.

## Эх ба шалгасан хүрээ

2026-11-12-нд [Linux KVM API — KVM_RUN, exits, memory regions, dirty log](https://docs.kernel.org/virt/kvm/api.html), [QEMU Migration framework — guest/device state, iterative migration](https://www.qemu.org/docs/master/devel/migration/main.html), [Oracle virtio networking](https://docs.oracle.com/en/virtualization/virtualbox/7.1/user/networkingdetails.html)-ийг нээж тулгав. Тоон address/rate/overhead нь зохиомол; эхийн benchmark биш. Кодын ажиллуулалтын нотолгоог implementation тайлангаас тулгана. Энэ удаа бодит KVM, CPU counter, IOMMU, device passthrough эсвэл live migration ажиллуулаагүй.

➡️ Дараагийн модуль: [Контейнер ба Docker](../03-containers-docker/README.md)

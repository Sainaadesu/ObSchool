# 04 — Live migration, нөөцийн удирдлага

> Ажиллаж байгаа VM-ийг унтраалгүйгээр өөр сервер рүү зөөх — виртуалчлалын гайхалтай чадвар. Энэ нь дата төв, cloud-ийн уян хатан байдлын суурь.

## 🎯 Зорилго

- Live migration гэж юу вэ
- Хэрхэн ажилладаг
- Яагаад чухал вэ
- Нөөцийн динамик удирдлага

---

## 1. Live migration гэж юу вэ?

**Live migration** бол VM-ийг source host дээр ажиллаж байх үеэс нь target host руу state-ийг шилжүүлж, богино switchover pause-тай үргэлжлүүлэх арга. Зорилго нь downtime-ийг багасгах; хэрэглэгч огт мэдэхгүй, нэг ч хүсэлт алдагдахгүй гэсэн баталгаа биш.

```
Host A: VM ажиллаж байна  →  Host B: VM үргэлжлэн ажиллана
        (богино switchover pause байж болно; хэмжинэ)
```

> Application timeout/retry, network session, storage/device compatibility зөв үед богино pause хэрэглэгчид анзаарагдахгүй байж болно. Гэхдээ latency-sensitive connection тасарч болох тул migration-ийг хэмжиж, maintenance/failure contract-тай байна.

VM-ийн RAM, CPU/device state, storage/network dependency-г тохирсон target-д шилжүүлж ownership handoff хийдэг. Зөвхөн диск файл copy хийх нь live migration биш.

---

## 2. Хэрхэн ажилладаг вэ? (хялбаршуулсан)

Live migration нь VM-ийн санах ойг (RAM) ажиллаж байх зуур хуулна:

```
1. VM Host A дээр ажиллаж байна
2. Hypervisor VM-ийн RAM-ийг Host B руу хуулж эхэлнэ (ажиллаж байх зуур)
3. Хуулах зуур өөрчлөгдсөн хуудсуудыг (dirty pages) дахин хуулна
4. Switchover-д VM-ийг түр pause хийж үлдсэн state-ийг хуулна
5. Host B дээр VM-ийг үргэлжлүүлнэ
6. Target resume/ownership handoff батлагдсаны дараа source execution-ийг зогсоож scoped cleanup хийнэ; shared disk-ийг сохроор устгахгүй
```

**Гол сорилт:** RAM dirty rate network copy rate-аас өндөр бол pre-copy converge хийхгүй, pause уртсах эсвэл migration abort болж болно. Downtime нь workload, RAM, bandwidth, storage/device, platform-аас хамаарна — тогтмол “миллисекунд” амлахгүй.

> Энэ аргыг **pre-copy** migration гэдэг (эхлээд RAM-ийг хуулаад, дараа нь өөрчлөлтийг). Өөр арга (post-copy) ч бий, гэхдээ зарчим ижил — downtime-ийг хамгийн бага байлгах.

**Шаардлага:** source/target CPU feature, hypervisor, network, storage/device compatibility болон хангалттай bandwidth/capacity. Shared storage ашиглаж болно; зарим platform storage block-ийг хамт copy хийдэг тул shared storage universal шаардлага биш. Passthrough/SR-IOV device migration-ийг хязгаарлаж болно.

---

## 3. Яагаад live migration чухал вэ?

### 1. Засвар үйлчилгээ (maintenance)
Физик серверийг засварлах (hardware солих, шинэчлэх) хэрэгтэй бол — дээрх VM-үүдийг өөр сервер рүү зөөж, серверийг чөлөөлнө. Хэрэглэгчид тасалдалгүй.

### 2. Ачааллын тэнцвэр (load balancing)
Нэг сервер хэт ачаалагдвал — зарим VM-ийг сул сервер рүү зөөж тэнцвэржүүлнэ.

### 3. Эрчим хүч хэмнэх (power management)
Шөнө ачаалал бага үед VM-үүдийг цөөн сервер дээр төвлөрүүлж, бусдыг унтраана (эрчим хүч хэмнэх).

### 4. Алдаанаас сэргийлэх
Сервер эвдрэх шинж тэмдэг (hardware анхааруулга) гарвал — урьдчилан VM-үүдийг зөөнө.

> 🔑 Live migration нь дата төв/cloud-ийг **уян хатан, найдвартай** болгоно. Энэ нь full-stack курсын Module 14-02-ийн "high availability" санаатай холбоотой — систем тасралтгүй ажиллах.

---

## 4. Нөөцийн динамик удирдлага

Виртуалчлалын зарим platform/licensing/config нь нөөцийн автомат удирдлага өгдөг:

### DRS (Distributed Resource Scheduler)
**DRS** нь VMware-ийн product feature/name; policy/licensing зөв бол ачааллыг хэмжиж migration санал болгох эсвэл автомат хийх боломжтой. Бусад platform өөр нэр/механизмтай.

### Dynamic resource allocation
CPU share/cap, ballooning/hot-add зэрэг capability platform ба guest support-оос хамаарна. Нөөц автоматаар нэмэгдэх нь default биш, physical capacity-г давж бий болгохгүй.

### High Availability (HA)
Сервер унавал, дээрх VM-үүдийг автоматаар өөр сервер дээр **дахин асаана** (live migration биш — унасан тул, гэхдээ хурдан сэргээнэ).

> Cluster resource pool/reconciliation нь placement-ийг автоматжуулж **болно**. Policy, affinity, licensing, capacity, data/device locality-аас шалтгаалан manual intervention хэрэгтэй хэвээр.

---

## 5. Cloud дахь хэрэглээ

Cloud provider maintenance behavior instance/service-ээс хамаарна: live migrate, host maintenance event, stop/start, reboot, replacement зэрэг байж болно. Workload provider notification/metadata-г уншиж, redundancy ба graceful failover-той байх ёстой.

> VM-ийн physical placement abstraction-тай ч maintenance/restart event хэрэглэгчид харагдаж болно. “Provider заавал чимээгүй migrate хийнэ” гэж найдахгүй; service-ийн одоогийн SLA/maintenance contract-ийг шалга.

---

## 📝 Дүгнэлт

- **Live migration** — ажиллаж байгаа VM-ийн state-ийг өөр host руу богино switchover pause-тай зөөж downtime-ийг багасгах.
- Хэрхэн: RAM-ийг ажиллаж байх зуур хуулна → өөрчлөгдсөн хуудас (dirty pages) дахин → маш богино зогсоолт → шинэ host дээр үргэлжилнэ (pre-copy).
- Шаардлага: CPU/hypervisor/network/storage/device compatibility ба capacity; shared storage нэг боломж, universal шаардлага биш.
- **Яагаад чухал:** засвар (maintenance), ачааллын тэнцвэр, эрчим хүч хэмнэх, алдаанаас сэргийлэх.
- Нөөцийн автомат удирдлага: **DRS** (тэнцвэр), dynamic allocation, **HA** (сервер унавал дахин асаах).
- Cloud maintenance behavior service-specific; live migration-ийг availability-ийн ганц хамгаалалт гэж бүү тооц.

---

## ✅ Өөрийгөө шалгах

1. Live migration гэж юу вэ? Яагаад "live" гэдэг вэ?
2. Хэрхэн ажилладгийн үндсэн алхмуудыг хэл (RAM, dirty pages, downtime).
3. Live migration-ийн 3 практик хэрэглээг хэл.
4. Live migration-д ямар шаардлага хэрэгтэй вэ (storage, network)?
5. DRS ба HA гэж юу вэ? Ялгаа нь?
6. Cloud-д live migration хэрхэн ашиглагддаг вэ?

---

## Дадлагаар батлах үр дүн

Дээрх нэр/онол нь унших агуулга. Дараах [address/device/migration trace лаборатори](./05-page-device-migration-lab.md) нь worked example, өөр нөхцөлтэй бие даалт, шалгууртай. Материал үзсэн нь learner mastery гэсэн баталгаа биш; fixture/static/local/live нотолгоог тусад нь тэмдэглэнэ.

➡️ Дараагийн хичээл: [05-page-device-migration-lab.md](./05-page-device-migration-lab.md)

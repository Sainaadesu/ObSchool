# 04 — SAN, NAS, cloud storage

> Дата төвд хадгалалтыг хэрхэн зохион байгуулдаг вэ? SAN, NAS гэж юу вэ? Энэ хичээлд хадгалалтын архитектур, cloud storage-ийг үзнэ.

## 🎯 Зорилго

- DAS, NAS, SAN-ийн ялгаа
- Тус бүр хэзээ тохирох
- Cloud storage

---

## 1. Гурван хадгалалтын архитектур

Хадгалалтыг сервертэй хэрхэн холбохоор гурван үндсэн архитектур бий:

```
1. DAS — Direct Attached Storage (шууд холбосон)
2. NAS — Network Attached Storage (сүлжээний файл)
3. SAN — Storage Area Network (хадгалалтын сүлжээ)
```

---

## 2. DAS — Direct Attached Storage

**DAS** бол сервертэй **шууд холбогдсон** диск (дотор нь эсвэл кабелиар). Хамгийн энгийн.

```
Сервер ── диск (шууд холбогдсон)
```

**Онцлог:**
- Шууд attachment; actual үнэ/performance нь disk/controller/workload-оос хамаарна.
- Шууд attachment нь тухайн host-д; host OS/app-аар network share гаргах нь тусдаа layer.
- 📉 Масштаблахад хязгаартай.

> Жишээ: компьютерийн дотоод хатуу диск, шууд залгасан USB диск. Эдгээр нь host-д шууд залгаатай; host OS эсвэл апп нь өгөгдлийг сүлжээгээр хуваалцаж болно. Тэр үед сүлжээний file service-ийн эрх, locking, availability нь тусдаа contract болно.

---

## 3. NAS — Network Attached Storage

**NAS** бол **сүлжээнд холбогдсон** хадгалалтын төхөөрөмж — олон компьютер сүлжээгээр **файлын түвшинд** хуваалцана (Module 05-03-ийн file storage).

```
┌────────┐ ┌────────┐ ┌────────┐
│Сервер 1│ │Сервер 2│ │Сервер 3│
└───┬────┘ └───┬────┘ └───┬────┘
    └──────────┼──────────┘
          Сүлжээ (LAN)
               │
         ┌───────────┐
         │    NAS     │ ← файлын хадгалалт (хуваалцсан)
         └───────────┘
```

**Онцлог:**
- 📁 **Файлын түвшинд** хуваалцана (folder/file — Module 05-03).
- 🔗 Олон компьютер нэг хадгалалтад хандана.
- File sharing/admin contract нь implementation-аас хамаарна; үнэ/нийлмэл байдлыг тусад нь үнэлнэ.
- Latency/throughput нь protocol, backend, cache, network, concurrency/workload-оос хамаарна; SAN-аас заавал удаан биш.

> NAS нь "сүлжээний хуваалцсан диск" — гэр/жижиг оффист файл хуваалцахад түгээмэл. Олон хүн нэг хадгалалтад хандана.

---

## 4. SAN — Storage Area Network

**SAN** бол хадгалалтад зориулсан **тусдаа, өндөр хурдны сүлжээ** — серверүүдэд **блокийн түвшинд** (Module 05-03-ийн block storage) хадгалалт өгнө.

```
┌────────┐ ┌────────┐ ┌────────┐
│Сервер 1│ │Сервер 2│ │Сервер 3│
└───┬────┘ └───┬────┘ └───┬────┘
    └──────────┼──────────┘
      ТУСДАА өндөр хурдны SAN сүлжээ
      (Fibre Channel / iSCSI)
               │
     ┌──────────────────┐
     │  Хадгалалтын сан  │ ← блокийн хадгалалт
     │  (диск массив)    │
     └──────────────────┘
```

**Онцлог:**
- 💾 **Блокийн түвшинд** (диск шиг — Module 05-03). Сервер өөрийн дисктэй мэт.
- Network block interface (жишээ нь Fibre Channel/iSCSI); actual speed-ийг workload-оор хэмжинэ.
- FC fabric эсвэл iSCSI/IP зэрэг implementation-ийн hardware/operation шаардлага өөр.
- 🏢 Том дата төв, DB, өндөр гүйцэтгэлийн ажилд.

> 🔑 SAN нь том байгууллага, дата төвд өндөр гүйцэтгэл шаардлагатай үед (өгөгдлийн сан, ERP). Үнэ/хурд нь implementation ба workload-оос хамаарна. Live migration (Module 02-04) зэрэгт shared storage болж ашиглагдана.

---

## 5. NAS vs SAN (чухал ялгаа)

| Тал | NAS | SAN |
|-----|-----|-----|
| Түвшин | **Файл** (folder/file) | **Блок** (диск шиг) |
| Сүлжээ | File protocol, жнь NFS/SMB | Block protocol, жнь Fibre Channel/iSCSI |
| Хурд | Workload/backend/network-оор хэмжинэ | Workload/backend/network-оор хэмжинэ |
| Үнэ | Capacity/performance/ops contract-оос хамаарна | Capacity/performance/ops contract-оос хамаарна |
| Удирдлага | Share/protocol/permission | Block attachment/filesystem/fabric |
| Тохирол | Файл хуваалцах | DB, өндөр гүйцэтгэл |

> 🔑 NAS = network **file**, SAN = network **block** interface. Үнэ/хурд нь тодорхой workload, service/hardware, permission ба recovery шаардлагаар үнэлэгдэнэ.

---

## 6. Cloud Storage

Cloud provider block/file/object managed storage санал болгодог ч SAN/NAS-ыг бүх тохиолдолд “солих” биш; hybrid/on-prem requirement, latency, appliance/protocol integration хэвээр.

| Төрөл | AWS | Тайлбар |
|-------|-----|---------|
| Block | **EBS** | VM-ийн диск |
| File | **EFS** | Хуваалцсан файл |
| Object | **S3** | Зураг, видео, backup |

**Cloud storage-ийн давуу тал:**
- Capacity/throughput-ийг service quota, account/region, cost ба architecture-ийн хүрээнд тэлнэ.
- 💳 **Pay-as-you-go** — ашигласан чинээгээ төлнө (Module 00-03 OpEx).
- 🛡️ Durability/availability option өндөр байж болно; replication, versioning, backup, retention, cross-account copy нь service/config-specific бөгөөд default-аар “автомат backup” гэж бүү таа.
- 🌍 **Дэлхий даяар** — олон бүс нутагт.

> 🔑 Managed cloud storage hardware procurement/operation-ийг provider-т шилжүүлж болно. Үнэ, egress, lock-in, recovery, encryption/key, residency, SLO ба shared responsibility-г хамт үнэлнэ.

---

## 📝 Дүгнэлт

- **DAS** — host-той шууд attached disk; host OS/app-аар share export хийх нь тусдаа layer.
- **NAS** — сүлжээний **file** interface; client permission/protocol ба workload performance-ийг тулгана.
- **SAN** — network **block** interface; DB зэрэг workload-д engine/storage contract-ийг тулгана.
- **NAS vs SAN:** file vs block; speed/price нь implementation/workload-dependent.
- **Cloud storage** — бүх төрлийг үйлчилгээ болгон (AWS: EBS/EFS/S3). Масштаб, OpEx, найдвартай.

---

## ✅ Өөрийгөө шалгах

1. DAS, NAS, SAN гурвыг товч тайлбарла.
2. NAS ба SAN-ийн **гол ялгаа** юу вэ? (файл vs блок)
3. NAS/SAN-ийг үнэ/хурдны fixed rank-аар сонгож болохгүйг тайлбарла. Ижил workload-д ямар metric/config тулгах вэ?
4. Аль нь файл хуваалцахад, аль нь DB-д тохирох вэ?
5. Cloud storage нь SAN/NAS-аас ямар давуу талтай вэ?
6. AWS-ийн EBS, EFS, S3 тус бүр аль архитектур/төрөлтэй холбоотой вэ?

---

## Дадлагаар батлах үр дүн

Дээрх нэр/онол нь унших агуулга. Дараах [request/storage contract лаборатори](./05-network-storage-contract-lab.md) нь worked example, өөр нөхцөлтэй бие даалт, шалгууртай. Материал үзсэн нь learner mastery гэсэн баталгаа биш; fixture/static/local/live нотолгоог тусад нь тэмдэглэнэ.

➡️ Дараагийн хичээл: [05-network-storage-contract-lab.md](./05-network-storage-contract-lab.md)

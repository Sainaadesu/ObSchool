# 03 — Гүйцэтгэл, масштаб, availability

> Виртуалчлал, cloud системийн чанарыг тодорхойлдог гол хэмжүүрүүд. Эдгээр нь full-stack курсын system design (Module 14)-тэй нягт холбоотой.

## 🎯 Зорилго

- Гүйцэтгэлийн хэмжүүрүүд
- Масштаб (vertical/horizontal) виртуалчлал/cloud-д
- High availability, SLA

---

## 1. Гүйцэтгэлийн хэмжүүрүүд

Систем хэр сайн ажиллаж байгааг хэмжих гол үзүүлэлтүүд (full-stack Module 14-01-тэй ижил):

- ⏱️ **Latency (саатал)** — нэг үйлдлийн хугацаа (мс). Бага нь сайн.
- 📊 **Throughput** — секундэд хэдэн үйлдэл (RPS). Их нь сайн.
- 📈 **Utilization** — нөөц (CPU/RAM) хэр ашиглагдаж байгаа (%).

> Виртуалчлалын гол зорилго (Module 00-01) нь utilization-ийг нэмэгдүүлэх — сул зогссон серверийн хүчин чадлыг ашиглах. Гэхдээ хэт ачаалбал (over-provisioning, Module 00-02) latency өснө. Тэнцвэр чухал.

---

## 2. Виртуалчлалын overhead

Virtualization/container overhead-д тогтмол хувь байхгүй. CPU-bound, syscall/network/storage I/O, NUMA, noisy neighbor, emulation/PV/passthrough, resource limit, security instrumentation-аас үр дүн өөрчлөгдөнө.

> Hardware assistance overhead-ийг багасгаж чадна; container нь full guest OS ажиллуулахгүй. Гэхдээ сонголтыг marketing хувь бус ижил hardware/config дээрх representative benchmark, p95/p99 latency, throughput, cost, isolation requirement-аар хий.

---

## 3. Масштаб виртуалчлал/cloud-д

Full-stack курсын Module 14-02-ийн scaling виртуалчлал/cloud-д хэрэгжинэ:

### Vertical scaling (босоо)
VM-д илүү нөөц (vCPU, RAM) нэмэх. Cloud-д instance type-ийг томруулах.
- Энгийн, гэхдээ хязгаартай (Module 14-02 full-stack).

### Horizontal scaling (хэвтээ)
Илүү олон VM/контейнер нэмэх + load balancer (Module 05-02).
- Нэг машины хязгаараас цааш scale хийж болно; DB/network/quota/coordination хязгаар хэвээр, redundancy дангаараа reliability батлахгүй.

> 🔑 Cloud rapid elasticity нь API-аар хурдан scale хийх боломж. Metric/policy, quota, warm-up, node capacity, downstream capacity-г тохируулсны дараа л autoscaling ажиллана; HPA Pod scale хийхээс node/bill-ийг өөрөө заавал scale хийхгүй.

---

## 4. High Availability (HA) — өндөр хүртээмж

**High availability** бол тодорхой SLO/measurement window-д service usable байх магадлалыг өсгөх design/operations. “Тасралтгүй” гэсэн абсолют биш.

**Хэрхэн хүрэх вэ:**
- 🔄 **Redundancy (илүүдэл)** — нэг хувь биш, олон хувь (нэг унахад бусад ажиллана).
- 🌍 **Олон AZ** (Module 07-01) — нэг дата төв унахад бусад AZ.
- ⚖️ **Load balancing** (Module 05-02) — ачааллыг тараах.
- 🔁 **Failover** — унасан хэсгийг автоматаар орлуулах (Module 02-04 live migration, Module 04 self-healing).

```
Нэг сервер:     унавал систем унана 🔥 (бага availability)
Олон сервер (HA): нэг унавал бусад ажиллана ✅ (өндөр availability)
```

> 🔑 Redundancy/олон zone нь хэрэгсэл. Shared dependency, quorum, data replication, failover, capacity, DNS/LB, deploy, monitoring/on-call, backup/restore-оо architecture ба game-day test-ээр батлахгүй бол target SLO-г автоматаар өгөхгүй. Snapshot нь backup/HA биш.

---

## 5. SLA — Service Level Agreement

**SLA** бол provider/customer-ийн contract: eligible service, SLI formula, measurement period, exclusions, customer architecture/claim requirement, remedy-г заана. Provider SLA нь чиний end-to-end аппын availability баталгаа биш.

```
99.9%   ("гурван 9") = жилд ~8.8 цаг доголдол
99.99%  ("дөрвөн 9") = жилд ~52 минут
99.999% ("таван 9")  = жилд ~5 минут
```

> Дээрх тоо нь 365 хоногийн онолын equivalent; бодит SLA ихэвчлэн сар бүр өөр formula/exclusion-оор хэмждэг. Зөрчлийн remedy нь ихэвчлэн contract-д заасан **service credit** бөгөөд business loss-ийн ерөнхий нөхөн төлбөр биш; одоогийн service SLA-г унш.

> 💡 Business requirement-ээс SLO/error budget гаргаад architecture, test, operations, vendor contract-оор батал. Олон AZ/redundancy ганцаараа target-д хүрснийг нотлохгүй.

---

## 6. Гүйцэтгэл сайжруулах зөвлөмж (нэгтгэл)

Курсын туршид үзсэн аргуудыг нэгтгэвэл:
- 📦 **Зөв нөөц хуваарилах** — over/under-provisioning тэнцвэр (Module 00-02).
- ⚡ **Контейнер** хөнгөн (Module 03), хурдан scale.
- 📈 **Auto-scaling** — ачаалалд тохирох (Module 04, 06).
- 🌍 **CDN, caching** — full-stack Module 14-03 (хурд).
- ⚖️ **Load balancing** — ачаалал тараах (Module 05-02).
- 🔄 **Олон AZ, redundancy** — HA (Module 07-01).
- 📊 **Хяналт** — bottleneck олох (Module 08-02 monitoring).

---

## 📝 Дүгнэлт

- Гүйцэтгэлийн хэмжүүр: **latency** (саатал, бага=сайн), **throughput** (RPS, их=сайн), **utilization** (нөөц ашиглалт).
- Virtualization/container overhead workload-dependent; representative benchmark-аар хэмжинэ.
- **Vertical** vs **horizontal** scaling; elasticity бол capability, autoscaling нь explicit policy/capacity шаарддаг.
- **High availability** — SLO-д чиглэсэн architecture + tested operations; redundancy дангаараа баталгаа биш.
- **SLA** — measurement/exclusion/remedy-тэй provider contract; annual downtime тоо зөвхөн онолын equivalent.
- Гүйцэтгэл: зөв нөөц, контейнер, auto-scaling, CDN/cache, LB, олон AZ, хяналт.

---

## ✅ Өөрийгөө шалгах

1. Latency, throughput, utilization гэж юу вэ?
2. Виртуалчлалын overhead гэж юу вэ? Контейнер яагаад бага overhead-тай вэ?
3. Vertical ба horizontal scaling-ийг виртуалчлал/cloud-д тайлбарла.
4. High availability гэж юу вэ? Хэрхэн хүрдэг вэ?
5. SLA гэж юу вэ? "99.9%" юу гэсэн үг вэ?
6. Cloud elasticity нь scaling-тай хэрхэн холбоотой вэ?

---

➡️ Дараагийн хичээл: [`04-exam-prep.md`](./04-exam-prep.md)

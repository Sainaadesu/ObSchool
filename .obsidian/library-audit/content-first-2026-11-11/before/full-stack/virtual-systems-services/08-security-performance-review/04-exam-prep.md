# 04 — Шалгалтын бэлтгэл: нэгтгэл, гол ойлголт

> Курсын сүүлийн хичээл. Бүх модулийг нэгтгэн дүгнэж, шалгалтад чухал ойлголт, нэр томьёо, түгээмэл асуултуудыг цэгцэлнэ.

## 🎯 Зорилго

- Бүх курсыг нэгтгэн дүгнэх
- Шалгалтад чухал гол ойлголтууд
- Түгээмэл асуултын төрлүүд

---

## 1. Курсын том зураг (нэгтгэл)

```
ВИРТУАЛЧЛАЛ (resource abstraction)   CLOUD (service delivery/operating model)
─────────────────────              ──────────────────────
Module 01-02: VM, hypervisor   →   Module 06: IaaS/PaaS/SaaS
Module 03-04: контейнер, K8s   →   Module 07: AWS/serverless/IaC
Module 05: сүлжээ, хадгалалт   →   (бүгд cloud дээр тогтоно)
                                   Module 08: аюулгүй, гүйцэтгэл
```

> 🔑 **Гол үзэл санаа:** Виртуалчлал (нэг нөөцийг олон болгох) → cloud (тэр нөөцийг түрээслэх). Бүх курс энэ хоёрын эргэн тойронд.

---

## 2. Хамгийн чухал ойлголтууд (шалгалтад)

### Виртуалчлал
- **Hypervisor Type 1 (bare-metal) vs Type 2 (hosted)** — Module 01-02. ⭐ Их асуудаг.
- **Full / para / hardware-assisted virtualization** — Module 01-03.
- **Host vs Guest** — Module 01-01.

### Контейнер
- **Контейнер vs VM** (OS хуваалцах) — Module 03-01. ⭐ Их асуудаг.
- **Namespaces (тусгаарлалт) + cgroups (нөөц)** — Module 03-02.
- **Kubernetes: Pod, Deployment, Service** — Module 04-03.

### Хадгалалт/сүлжээ
- **Block / File / Object storage** — Module 05-03. ⭐ Их асуудаг.
- **NAS vs SAN** — Module 05-04.
- **VLAN, virtual switch, SDN** — Module 05-01/02.

### Cloud
- **NIST 5 онцлог шинж** — Module 06-01. ⭐
- **IaaS / PaaS / SaaS** — Module 06-02. ⭐⭐ ХАМГИЙН их асуудаг!
- **Public / Private / Hybrid** — Module 06-03. ⭐
- **CapEx vs OpEx** — Module 00-03, 06-04.

### Аюулгүй байдал
- **Shared Responsibility Model** — Module 08-02. ⭐
- **Isolation, VM escape** — Module 08-01.

---

## 3. Түгээмэл асуултын төрлүүд

### Тодорхойлолт асуух
*"Hypervisor гэж юу вэ?"* → Module 01-01.
*"IaaS гэж юу вэ?"* → Module 06-02.

### Харьцуулах
*"Type 1 ба Type 2 hypervisor-ийн ялгаа?"* → Module 01-02.
*"VM ба контейнерийн ялгаа?"* → Module 03-01.
*"NAS ба SAN-ийн ялгаа?"* → Module 05-04.

### Ангилах
*"Gmail аль cloud загвар вэ?"* → SaaS (Module 06-02).
*"AWS S3 аль storage төрөл вэ?"* → Object (Module 05-03).

### Диаграм/бүтэц
*"Kubernetes архитектурыг зур."* → Module 04-02.
*"Shared responsibility-г тайлбарла."* → Module 08-02.

### Сонголт/үндэслэл
*"Банк workload-д аль deployment/service model тохирох вэ?"* → data classification/residency, threat model, latency, provider controls/contract, audit, team/TCO-г тодруулж public/private/hybrid-оос үндэслэн сонго; “банк = private” гэсэн ганц хариу биш.

---

## 4. Гол харьцуулалтуудын хүснэгт (хурдан давтлага)

| Сэдэв | A | B |
|-------|---|---|
| Hypervisor | Type 1 (hardware, сервер) | Type 2 (OS дээр, PC) |
| Виртуалчлал | VM (бүтэн OS, хүнд) | Контейнер (OS хуваалцана, хөнгөн) |
| Storage | NAS (network file interface) | SAN (network block interface); үнэ/хурд implementation/workload-оос хамаарна |
| Storage төрөл | Block (диск) / File (фолдер) / Object (cloud) | |
| Cloud сервис | IaaS (дэд бүтэц) → PaaS (платформ) → SaaS (программ) | |
| Cloud байршил | Public (бүгдэд) / Private (нэгд) / Hybrid (хослол) | |
| Зардал | CapEx (хөрөнгө) | OpEx (ажиллагаа); on-prem/cloud аль аль нь хоёултай байж болно |
| Хариуцлага | Provider (дэд бүтэц) | Хэрэглэгч (өгөгдөл, хандалт) |

---

## 5. Нэр томьёо хурдан давтлага

Эдгээрийг тодорхойлж чаддаг эсэхээ шалга (GLOSSARY.md-д бүрэн):

**Виртуалчлал:** hypervisor, VM, host, guest, snapshot, live migration, VT-x/AMD-V.

**Контейнер:** Docker, image, container, namespaces, cgroups, Dockerfile, Kubernetes, Pod, Deployment, Service.

**Сүлжээ/хадгалалт:** VLAN, virtual switch, SDN, block/file/object storage, NAS, SAN.

**Cloud:** IaaS, PaaS, SaaS, FaaS, public/private/hybrid, CapEx/OpEx, serverless, IaC, region, AZ, SLA, IAM, shared responsibility.

---

## 6. Шалгалтын стратеги

- 📖 **Тодорхойлолт цээжил** — гол нэр томьёо (GLOSSARY.md).
- 🔄 **Харьцуулалт ойлго** — "X vs Y" асуултад бэлд (дээрх хүснэгт).
- 📊 **Диаграм дасгал** — Kubernetes, shared responsibility зэргийг зурж дасгал.
- 🎯 **Жишээ ангилах** — бодит бүтээгдэхүүн (Gmail=SaaS, EC2=IaaS) ангилж сур.
- 🧠 **Том зураг** — виртуалчлал→cloud холбоог ойлго (хичээл хоорондын).
- ✍️ **Өөрийгөө шалгах** — хичээл бүрийн төгсгөлийн асуултад хариул.

> 💡 Их сургуулийн шалгалт бүр өөр онцлогтой. Багшийн өгсөн syllabus, өмнөх шалгалт, онцолсон сэдвийг анхаар. Энэ материал нь **суурь, гол ойлголтыг** хамарсан — багшийн онцлох зүйлтэй тулга.

---

## 7. Бүх курсын дүгнэлт

Чи энэ курсээр дараахыг эзэмшлээ:

- ✅ **Module 00:** Виртуалчлал/cloud-ийн суурь, нөөц
- ✅ **Module 01-02:** Виртуалчлалын үндэс (hypervisor, CPU/санах ой/I/O, live migration)
- ✅ **Module 03-04:** Контейнер (Docker), orchestration (Kubernetes)
- ✅ **Module 05:** Сүлжээ, хадгалалтын виртуалчлал
- ✅ **Module 06:** Cloud загварууд (IaaS/PaaS/SaaS, public/private)
- ✅ **Module 07:** Cloud практик (AWS, serverless, IaC)
- ✅ **Module 08:** Аюулгүй байдал, гүйцэтгэл

---

## ✅ Эцсийн өөрийгөө шалгах (нэгтгэл)

1. Виртуалчлал ба cloud хэрхэн холбоотойг тайлбарла (том зураг).
2. Type 1/2 hypervisor, VM/контейнер, NAS/SAN ялгааг хэл.
3. IaaS/PaaS/SaaS-ийг хариуцлагаар нь ялгаж, жишээ нэрлэ.
4. Public/private/hybrid cloud-ийг ялгаж, хэзээ алийг сонгохыг хэл.
5. Shared responsibility model-ийг тайлбарла.
6. NIST-ийн 5 онцлог шинжийг нэрлэ.
7. Kubernetes-ийн архитектур, гол объектуудыг зур.
8. Block/file/object storage-ийг ялгаж, жишээ (AWS) нэрлэ.

---

## 🎓 КУРС ДУУСЛАА — БАЯР ХҮРГЕЕ!

Чи **"Виртуал систем ба сервис" (Virtualization & Cloud Computing)** курсыг бүрэн дуусгалаа!

- ✅ Виртуалчлалын технологийг гүн ойлгосон (hypervisor → контейнер → Kubernetes)
- ✅ Сүлжээ, хадгалалтын виртуалчлал
- ✅ Cloud computing-ийн үндсэн service/deployment model ба практикийн суурь
- ✅ Аюулгүй байдал, гүйцэтгэл
- ✅ Өөрийгөө шалгах хүрээтэй; багшийн syllabus/лаборатори/өмнөх асуултаар бэлэн байдлаа батална

Энэ мэдлэг нь full-stack ур чадварыг дэд бүтцийн суурь ойлголттой холбоно; бодит инженерийн чадварыг лаборатори, design review, failure/recovery test, ажиллагааны туршлагаар үргэлжлүүлэн хөгжүүлнэ.

> 💡 **Цаашид:** certification syllabus-ийн одоогийн хувилбарыг шалгаж, local VM/container лаборатори эсвэл тусгаар sandbox cloud account-д практикаар гүнзгийрүүл. Trial/free offer-ийн нөхцөл өөрчлөгдөнө; MFA, budget/anomaly alert, quota, tag, verified cleanup ашигла.

Амжилт хүсье, шалгалтад амжилт! 🚀

---

⬅️ Эхлэл рүү буцах: [`../README.md`](../README.md)

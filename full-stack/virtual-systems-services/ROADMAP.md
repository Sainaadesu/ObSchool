# 🗺️ Виртуал Систем ба Сервис — Бүрэн төлөвлөгөө (ROADMAP)

**2026-11-12 — агуулга ба хуваарь:** [Агуулгаас эхлэх дүрэм](../../learning/course-quality-review/CONTENT_FIRST_POLICY.md) энэ төлөвлөгөөний бүх нэгжид үйлчилнэ. Доорх цаг, суулт, нийт нэгжийн тоо нь анхны баримжаа. Тайлбар, дадлага, давтлага, төсөл, зайлшгүй шалгуур түүнд багтахгүй бол шаардлагатай хугацаа, нэгжийг нэмнэ. Сэдвийн хүрээг зорилтот чадвар, хэрэглэх нөхцөлөөр тогтооно; долоо хоногийн 10 цаг нь зөвхөн хуанлийн хуваарь. Үүнийг суралцагчийн үзсэн цаг, баталсан чадвар гэж бүртгэхгүй.

Энэ бол курсын дэлгэрэнгүй замын зураг. Модуль бүрд: суралцах зорилго, хичээлүүд, гол ойлголт.

Прогрессоо `[ ]` → `[x]` болгож тэмдэглэж яваарай.

---

## 🧱 Курсын бүтцийн философи

Энэ курс **"доороос дээш"** зарчмаар бүтсэн:

1. **Суурь** (Module 00) — виртуалчлал/cloud гэж юу вэ, яагаад хэрэгтэй.
2. **Виртуалчлал** (Module 01–02) — hypervisor, VM хэрхэн ажилладаг (доод түвшин).
3. **Контейнер** (Module 03–04) — Docker, Kubernetes (орчин үеийн виртуалчлал).
4. **Дэд бүтэц** (Module 05) — сүлжээ, хадгалалтын виртуалчлал.
5. **Cloud** (Module 06–07) — үүлэн тооцоолол, бодит platform.
6. **Чанар** (Module 08) — аюулгүй байдал, гүйцэтгэл, шалгалт.

> Виртуалчлал нь cloud-ийн суурь технологи тул эхэлж виртуалчлалыг, дараа нь түүн дээр тогтсон cloud-ийг үзнэ.

---

## 📍 Модуль 00 — Танилцуулга ба суурь ойлголт
**Хавтас:** `00-introduction`

**Зорилго:** Хичээлийн ерөнхий зураг, виртуалчлал/cloud гэж юу вэ, яагаад үүссэн, ямар асуудал шийддэгийг ойлгох. Нөөц (CPU, санах ой)-ийн суурь сэргээх.

**Хичээлүүд:**
- [ ] `01-what-is-virtualization.md` — Виртуалчлал гэж юу вэ, түүх, яагаад хэрэгтэй
- [ ] `02-computing-resources.md` — Тооцоолох нөөц: CPU, санах ой, хадгалалт, сүлжээ (суурь)
- [ ] `03-why-cloud.md` — Уламжлалт сервер vs cloud, бизнесийн утга

**Төгсгөлд:** Виртуалчлал, cloud-ийн ерөнхий зураг, тэдгээр шийддэг асуудлыг ойлгоно.

---

## 📍 Модуль 01 — Виртуалчлалын үндэс
**Хавтас:** `01-virtualization-basics`

**Зорилго:** Виртуалчлалын гол технологи болох hypervisor, виртуал машин (VM)-ийг гүн ойлгох.

**Хичээлүүд:**
- [ ] `01-vm-and-hypervisor.md` — Виртуал машин, hypervisor гэж юу вэ
- [ ] `02-hypervisor-types.md` — Type 1 (bare-metal) vs Type 2 (hosted)
- [ ] `03-virtualization-types.md` — Full, para, hardware-assisted virtualization
- [ ] `04-vm-lifecycle.md` — VM үүсгэх, удирдах, snapshot, clone

**Төгсгөлд:** Hypervisor хэрхэн VM үүсгэдэг, ямар төрөл байдгийг ялгаж тайлбарлаж чадна.

---

## 📍 Модуль 02 — CPU, санах ой, I/O виртуалчлал
**Хавтас:** `02-cpu-memory-io`

**Зорилго:** Виртуалчлал хэрхэн доод түвшинд (hardware) ажилладгийг гүн ойлгох.

**Хичээлүүд:**
- [ ] `01-cpu-virtualization.md` — CPU виртуалчлал, protection rings, VT-x
- [ ] `02-memory-virtualization.md` — Санах ойн виртуалчлал, shadow page table, EPT
- [ ] `03-io-virtualization.md` — I/O виртуалчлал, device emulation, paravirtual driver
- [ ] `04-live-migration.md` — Live migration, нөөцийн удирдлага

**Төгсгөлд:** CPU/санах ой/I/O хэрхэн виртуалчлагддаг, live migration хэрхэн ажилладгийг ойлгоно.

---

## 📍 Модуль 03 — Контейнер ба Docker
**Хавтас:** `03-containers-docker`

**Зорилго:** Орчин үеийн хөнгөн виртуалчлал болох контейнер, Docker-ийг эзэмших.

**Хичээлүүд:**
- [ ] `01-containers-vs-vm.md` — Контейнер гэж юу вэ, VM-ээс ялгаа
- [ ] `02-namespaces-cgroups.md` — Linux namespaces, cgroups (контейнерийн суурь)
- [ ] `03-docker-basics.md` — Docker, image, container, командууд
- [ ] `04-dockerfile-images.md` — Dockerfile, image бүтээх, Docker Hub
- [ ] `05-docker-compose.md` — Docker Compose, олон контейнер

**Төгсгөлд:** Docker-аар аппликейшнийг контейнержуулж, ажиллуулж чадна.

---

## 📍 Модуль 04 — Container orchestration (Kubernetes)
**Хавтас:** `04-orchestration-kubernetes`

**Зорилго:** Олон контейнерийг үйлдвэрлэлийн түвшинд удирдах Kubernetes-ийг ойлгох.

**Хичээлүүд:**
- [ ] `01-why-orchestration.md` — Яагаад orchestration хэрэгтэй вэ
- [ ] `02-kubernetes-architecture.md` — Kubernetes архитектур (master, node)
- [ ] `03-pods-services-deployments.md` — Pod, Service, Deployment
- [ ] `04-scaling-config.md` — Scaling, ConfigMap, Secret, volume

**Төгсгөлд:** Kubernetes-ийн архитектур, гол объектуудыг ойлгож, контейнер удирдах зарчмыг мэднэ.

---

## 📍 Модуль 05 — Сүлжээ ба хадгалалтын виртуалчлал
**Хавтас:** `05-network-storage-virt`

**Зорилго:** Виртуалчлалын дэд бүтцийн чухал хэсэг болох сүлжээ, хадгалалтыг виртуалчлахыг ойлгох.

**Хичээлүүд:**
- [ ] `01-network-virtualization.md` — Сүлжээний виртуалчлал, VLAN, virtual switch
- [ ] `02-sdn.md` — Software-Defined Networking (SDN)
- [ ] `03-storage-virtualization.md` — Хадгалалтын виртуалчлал, block/file/object
- [ ] `04-san-nas.md` — SAN, NAS, cloud storage

**Төгсгөлд:** Сүлжээ, хадгалалт хэрхэн виртуалчлагддаг, ямар төрөл байдгийг ойлгоно.

---

## 📍 Модуль 06 — Үүлэн тооцооллын загвар
**Хавтас:** `06-cloud-models`

**Зорилго:** Cloud computing-ийн үндсэн загварууд, ойлголтуудыг гүн ойлгох.

**Хичээлүүд:**
- [ ] `01-what-is-cloud.md` — Cloud гэж юу вэ, онцлог шинжүүд
- [ ] `02-service-models.md` — IaaS, PaaS, SaaS (сервисийн загвар)
- [ ] `03-deployment-models.md` — Public, private, hybrid, community (байршуулалт)
- [ ] `04-cloud-economics.md` — CapEx vs OpEx, эдийн засаг, pricing

**Төгсгөлд:** Cloud-ийн сервис/байршуулалтын загваруудыг ялгаж, тохирохыг сонгож чадна.

---

## 📍 Модуль 07 — Cloud практик
**Хавтас:** `07-cloud-practice`

**Зорилго:** Бодит cloud platform, орчин үеийн ойлголтуудыг танилцах.

**Хичээлүүд:**
- [ ] `01-cloud-providers.md` — AWS, Azure, GCP — үндсэн сервисүүд
- [ ] `02-compute-storage-services.md` — Compute (EC2), storage (S3), DB сервисүүд
- [ ] `03-serverless.md` — Serverless, FaaS (AWS Lambda)
- [ ] `04-iac.md` — Infrastructure as Code (Terraform)

**Төгсгөлд:** Том cloud platform-уудын үндсэн сервис, serverless, IaC-ийг ойлгоно.

---

## 📍 Модуль 08 — Аюулгүй байдал, гүйцэтгэл, шалгалт
**Хавтас:** `08-security-performance-review`

**Зорилго:** Виртуалчлал, cloud-ийн аюулгүй байдал, гүйцэтгэлийг ойлгож, шалгалтад бэлдэх.

**Хичээлүүд:**
- [ ] `01-virtualization-security.md` — Виртуалчлалын аюулгүй байдал, isolation, эрсдэл
- [ ] `02-cloud-security.md` — Cloud аюулгүй байдал, shared responsibility
- [ ] `03-performance-scalability.md` — Гүйцэтгэл, масштаб, availability
- [ ] `04-exam-prep.md` — Шалгалтын бэлтгэл: гол ойлголт, нэр томьёо, түгээмэл асуулт

**Төгсгөлд:** Аюулгүй байдал, гүйцэтгэлийг ойлгож, бүх курсыг нэгтгэн шалгалтад бэлэн болно.

---

## 🏁 Курс дууссаны дараа

Энэ курсыг дуусгасан бол дараах руу гүнзгийрч болно:
- DevOps гүнзгий (CI/CD, GitOps)
- Cloud мэргэшлийн сертификат (AWS/Azure/GCP certification)
- Kubernetes гүнзгий (CKA сертификат)
- Site Reliability Engineering (SRE)
- Cloud-native архитектур

---

> **Тэмдэглэл:** Энэ материалыг хэсэгчлэн, чанартай бэлдэнэ. Модуль бүр бэлэн болох тусам энэ жагсаалт шинэчлэгдэнэ.

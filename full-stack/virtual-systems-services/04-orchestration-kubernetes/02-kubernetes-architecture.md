# 02 — Kubernetes архитектур

> Kubernetes хэрхэн зохион байгуулагдсан вэ? Энэ хичээлд кластерийн бүтэц — control plane (хуучин материалд “master”) ба worker node-уудыг үзнэ.

## 🎯 Зорилго

- Kubernetes кластерийн бүтэц
- Control plane (master)-ийн бүрэлдэхүүн
- Worker node-ийн бүрэлдэхүүн

---

## 1. Cluster — кластер

Kubernetes нь **cluster** (кластер) дээр ажиллана. Cluster бол хамтран ажиллах **бүлэг сервер**:

- **Control plane (master)** — кластерийг удирдана ("тархи").
- **Worker nodes** — апп (контейнер)-ыг ажиллуулна ("ажилчид").

```
┌─────────────────────────────────────────────┐
│            KUBERNETES CLUSTER                 │
│                                               │
│  ┌─────────────────┐                          │
│  │ CONTROL PLANE    │  ← удирдана (тархи)      │
│  │ (master)         │                          │
│  └─────────────────┘                          │
│         │ удирдана                             │
│         ▼                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Worker   │ │ Worker   │ │ Worker   │       │
│  │ Node 1   │ │ Node 2   │ │ Node 3   │       │
│  │ [Pods]   │ │ [Pods]   │ │ [Pods]   │       │
│  └──────────┘ └──────────┘ └──────────┘       │
│         (контейнерууд энд ажиллана)            │
└─────────────────────────────────────────────┘
```

> 🔑 **Гол санаа:** Control plane "тархи" (юу хийхийг шийднэ), worker node-ууд "булчин" (ажлыг гүйцэтгэнэ). Чи control plane-д "хүссэн байдлаа" хэлнэ, тэр worker-уудыг удирдана.

---

## 2. Control Plane (master) — кластерийн тархи

Control plane нь кластерийг удирдах хэд хэдэн бүрэлдэхүүнтэй:

### API Server
Kubernetes API-ийн authenticated/authorized entry point. `kubectl`, controller, scheduler зэрэг client API Server-тэй харьцана. Энэ нь application traffic чиглүүлдэг Module 14-06-ийн API Gateway-ээс өөр control-plane API.

### etcd
Kubernetes API object-ийн durable state-ийг хадгалдаг consistent key-value store. Маш чухал тул production-д HA, encryption at rest, access control, тогтмол backup ба **restore drill** төлөвлөнө. etcd unavailable үед existing workload хэсэг хугацаанд ажиллаж болох ч control-plane өөрчлөлт/сэргээх чадвар доголдоно.

### Scheduler
Шинэ контейнер (pod)-ыг **аль worker node** дээр ажиллуулахыг шийднэ (нөөц, ачааллаас хамаарч). Full-stack курсын Module 02-04-ийн DRS-тэй төстэй санаа.

### Controller Manager
"Хүссэн байдал"-ыг хадгалах **хянагчид**. Жишээ: "3 хувь байх ёстой" гэснийг хянаж, нэг унавал шинийг асаах команд өгнө (self-healing).

```
CONTROL PLANE:
  ┌─────────────┐  API Server   — хаалга (kubectl энд хандана)
  ┌─────────────┐  etcd         — төлөв хадгалах DB
  ┌─────────────┐  Scheduler    — pod-ыг аль node-д шийдэх
  ┌─────────────┐  Controller   — хүссэн байдлыг хадгалах
```

---

## 3. Worker Node — ажилчид

Worker node бол апп (контейнер) бодитоор ажилладаг сервер. Бүрэлдэхүүн:

### Kubelet
Node бүр дээрх "агент" — control plane-аас команд авч, контейнерүүдийг ажиллуулж, төлвийг буцаана. Node ба control plane-ийн "холбоо".

### Container Runtime
CRI (Container Runtime Interface)-тай runtime контейнерийг ажиллуулна (жнь: **containerd**, **CRI-O**). Kubernetes-ийн built-in Docker Engine integration болох dockershim 1.24-өөс хасагдсан; Docker/OCI image-үүд containerd/CRI-O дээр ажилласаар. Docker Engine-ийг шууд runtime болгоход тусдаа CRI adapter шаардана.

### Сүлжээний бүрэлдэхүүн
CNI plugin нь Pod network-ийг хэрэгжүүлнэ. `kube-proxy` эсвэл зарим eBPF dataplane Service virtual IP/traffic rule-ийг хэрэгжүүлдэг; kube-proxy бүх кластерийн заавал ганц хувилбар биш. CoreDNS ихэвчлэн Service discovery DNS өгнө.

```
WORKER NODE:
  ┌─────────────┐  Kubelet           — агент (control plane-тэй холбоо)
  ┌─────────────┐  Container Runtime  — контейнер ажиллуулна
  ┌─────────────┐  CNI + service data plane — Pod/Service сүлжээ
  ┌─────────────┐  [Pods]             — апп контейнерууд
```

---

## 4. Бүгд хэрхэн хамтран ажилладаг вэ?

Жишээ — "myapp 3 хувьтай ажиллуул" гэж зарлахад:

```
1. Чи kubectl-ээр команд илгээнэ → API Server
2. API Server төлвийг etcd-д хадгална ("3 хувь хүсч байна")
3. Scheduler аль node-д ажиллуулахыг шийднэ
4. Тухайн node-ийн Kubelet контейнер ажиллуулна
5. Controller байнга хянана: "3 хувь байна уу?"
   - Нэг унлаа → шинийг асаах команд → 3 болгоно (self-healing)
```

> 🔑 Энэ урсгал нь Module 04-01-ийн declarative санааг бодитоор харуулна. Чи зөвхөн "хүсэл"-ээ хэлнэ (API Server-ээр), control plane түүнийг байнга биелүүлнэ (worker-уудаар).

---

## 5. Managed Kubernetes (cloud)

Kubernetes-ийг өөрөө бүрэн тохируулах нийлмэл. Тиймээс cloud provider-ууд **managed Kubernetes** санал болгодог — control plane-ийг тэд хариуцна, чи зөвхөн апп deploy хийнэ:

- **AWS EKS** (Elastic Kubernetes Service).
- **Google GKE** (Google Kubernetes Engine).
- **Azure AKS** (Azure Kubernetes Service).

> Managed Kubernetes нь control plane-ийн зарим ажиллагааг provider-т шилжүүлнэ. Харин workload security, IAM/RBAC, node/pod config, network policy, data/backup, upgrade compatibility, cost/SLO зэрэг shared responsibility хэвээр; service бүрийн contract-ийг шалга.

---

## 6. Minikube — сурахад

Локалд Kubernetes сурахын тулд **Minikube** (эсвэл kind, Docker Desktop-ийн Kubernetes) ашиглана — нэг компьютер дээр жижиг кластер үүсгэнэ.

> Production кластер биш, гэхдээ Kubernetes-ийг сурах, туршихад тохиромжтой. `kubectl` командуудыг практиклахад.

---

## 📝 Дүгнэлт

- Kubernetes нь **cluster** (бүлэг сервер) дээр ажиллана: **control plane** (тархи) + **worker nodes** (ажилчид).
- **Control plane:** **API Server** (хаалга), **etcd** (төлөв хадгалах DB), **Scheduler** (pod-ыг аль node-д), **Controller** (хүссэн байдлыг хадгалах).
- **Worker node:** **Kubelet**, CRI runtime (containerd/CRI-O), CNI/service dataplane, **Pods**.
- Урсгал: kubectl → API Server → etcd → Scheduler → Kubelet → контейнер; Controller байнга хянана.
- **Managed Kubernetes** (EKS/GKE/AKS) — control plane-ийг cloud хариуцна.
- **Minikube** — локалд сурахад.

---

## ✅ Өөрийгөө шалгах

1. Kubernetes cluster-ийн хоёр үндсэн хэсгийг нэрлэ (диаграм зур).
2. Control plane-ийн 4 бүрэлдэхүүнийг нэрлэж, тус бүрийн үүргийг хэл.
3. Worker node-ийн бүрэлдэхүүнийг нэрлэ.
4. etcd ямар үүрэгтэй вэ? Яагаад чухал вэ?
5. Scheduler юу хийдэг вэ?
6. Managed Kubernetes гэж юу вэ? 3 жишээ нэрлэ.

---

➡️ Дараагийн хичээл: [`03-pods-services-deployments.md`](./03-pods-services-deployments.md)

# Модуль 04 — Container orchestration (Kubernetes)

> Олон node/workload, rollout, availability requirement өсөхөд orchestration хэрэгтэй болж болно. Kubernetes desired-state scheduling/reconciliation өгдөг өргөн хэрэглэгддэг сонголт.

## Яагаад энэ модуль чухал вэ?

Docker Engine/Compose нэг host stack-д сайн тохирно. Олон node placement, controller-managed recovery, metric-based scaling, progressive rollout шаардвал гараар удирдах нь удаан/алдаатай болдог. **Kubernetes (K8s)** эдгээрийг тохируулгын дагуу автоматжуулж чадна. Бүх production-д заавал хэрэглэхгүй; managed platform/VM/Compose илүү энгийн байж болно.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-why-orchestration.md`](./01-why-orchestration.md) | Яагаад orchestration хэрэгтэй вэ |
| 02 | [`02-kubernetes-architecture.md`](./02-kubernetes-architecture.md) | Kubernetes архитектур |
| 03 | [`03-pods-services-deployments.md`](./03-pods-services-deployments.md) | Pod, Service, Deployment |
| 04 | [`04-scaling-config.md`](./04-scaling-config.md) | Scaling, ConfigMap, Secret, volume |
| 05 | [`05-namespace-fault-rollout-lab.md`](./05-namespace-fault-rollout-lab.md) | namespace/probe/fault/rollout — хэрэглэх/алдаа/шалгах бүтээл |

## Энэ модулийг дуусгахад чи:

- Container orchestration яагаад хэрэгтэйг ойлгоно
- Kubernetes-ийн архитектур (control plane, worker node)-ыг мэдэх
- Гол объектууд (Pod, Service, Deployment)-ыг ойлгоно
- Scaling, тохиргооны удирдлагыг мэдэх

> Kubernetes-ийн bounded applied үр дүн нь 05 дахь нэг local workload-ийн lifecycle/fault/rollback. Энэ нь cluster admin certification биш; бэлэн cluster байхгүй бол live хэсэг runtime_pending хэвээр.

## Хэрэглэж шалгах хүрээ

05 хичээлд namespace/probe/fault/rollout ажлыг бодит объект/жишээ → учир → өөр кейс → шалгуураар гүйцэтгэнэ. Хугацаа/нэгжийн тоо нь агуулгын cap биш; шаардлагатай суултаа сунгана. Worked example/fixture, learner independent ажил, live runtime-ийг ялгана. Material authored нь root PROGRESS-д сурсан record биш.

---

➡️ Эхлэх: [`01-why-orchestration.md`](./01-why-orchestration.md)

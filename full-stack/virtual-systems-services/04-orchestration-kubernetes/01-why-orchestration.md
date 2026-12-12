# 01 — Яагаад orchestration хэрэгтэй вэ

> Kubernetes руу орохоосоо өмнө "ямар асуудлыг шийддэг вэ" гэдгийг ойлгоё. Энэ нь Kubernetes-ийн бүх боломжийг ойлгох суурь.

## 🎯 Зорилго

- Олон контейнер удирдах асуудал
- Orchestration гэж юу вэ
- Kubernetes юу шийддэг

---

## 1. Асуудал — production дахь контейнер

Module 03-д нэг сервер дээр хэдэн контейнер ажиллууллаа. Гэхдээ бодит production апп бол:

- 📦 Нэг host-оор удирдахад төвөгтэй болох хэмжээний олон workload/container.
- 🖥️ **Олон сервер** дээр тархсан.
- 🔄 Тасралтгүй ажиллах ёстой (24/7).

Гараар удирдах боломжгүй болно. Жишээ асуудлууд:

### Контейнер унавал?
Нэг контейнер crash болвол — хэн анзаарч, дахин асаах вэ? Шөнө дунд?

### Ачаалал нэмэгдвэл?
Хэрэглэгч олшорвол — хэн шинэ контейнер нэмж, ачааллыг тэнцвэржүүлэх вэ?

### Сервер унавал?
Нэг физик сервер эвдэрвэл — дээрх контейнерүүдийг хаана дахин асаах вэ?

### Шинэчлэлт хийхэд?
Шинэ хувилбар гаргахад — хэрэглэгчдийг тасалдуулахгүйгээр яаж шинэчлэх вэ?

> Хэмжээ, availability шаардлага өсөхөд гараар хийх нь удаан, алдаатай, давтагдахгүй болдог. Desired-state автоматжуулалт хэрэгтэй — энэ нь **orchestration**.

---

## 2. Orchestration гэж юу вэ?

**Container orchestration** бол олон контейнерийг **автоматаар** удирдах: байршуулах, scale хийх, сэргээх, шинэчлэх, сүлжээгээр холбох.

> 🎼 **Зүйрлэл:** Найрал хөгжмийн удирдаач (orchestra conductor). Олон хөгжимчин (контейнер)-ийг зохицуулж, хэн хэзээ юу хийхийг удирдана. Нэг хүн (удирдаач) олон хэсгийг эв нэгдэлтэй ажиллуулна.

Orchestration хэрэгсэл нь:
- 🚀 Контейнерүүдийг серверүүдэд **автоматаар байршуулна** (scheduling).
- 🔄 Restart policy/controller-ийн дагуу failed workload-ийг дахин үүсгэнэ (self-healing нь data corruption/app bug-ийг засахгүй).
- 📈 HPA/metrics/resource request-ийг тохируулсан бол replica-г scale хийж чадна; node capacity-г тусдаа node autoscaler/provisioning шийднэ.
- ⚖️ Service ба network implementation-аар ready endpoint-үүд рүү traffic тарааж чадна.
- 🔄 Readiness probe, replica, update strategy зөв бол rolling update-аар тасалдлыг багасгаж чадна.

---

## 3. Kubernetes — өргөн хэрэглэгддэг orchestrator

**Kubernetes (товчоор K8s)** бол container orchestration-д өргөн хэрэглэгддэг open-source platform. Google-ийн Borg туршлагаас санаа авч 2014 онд open-source болсон бөгөөд одоо CNCF төсөл.

> "K8s" гэдэг нь "K" + 8 үсэг ("ubernete") + "s" = Kubernetes. Грекээр "удирдаач, жолооч" гэсэн утга.

**Бусад сонголт:** managed container platform, HashiCorp Nomad, cloud provider-ийн өөрийн scheduler, Docker Swarm зэрэг. Kubernetes хүчтэй ч бүх workload-д хамгийн бага зардалтай сонголт биш.

---

## 4. Kubernetes юу хийдэг вэ? (гол боломжууд)

### Self-healing (өөрөө эдгэрэх)
Controller-ийн удирдсан Pod/контейнер унавал restart эсвэл replacement Pod үүсгэнэ. Node unavailable бол replacement Pod-ийг тохирох өөр node-д schedule хийж болно; persistent data, capacity, disruption budget, storage attach нөхцөл биелэх ёстой.

### Auto-scaling (автомат масштаб)
HPA болон metrics pipeline-ийг тохируулбал metric-ийн дагуу Pod replica нэмэх/хасах боломжтой (full-stack Module 14-02). Энэ нь default-аар өөрөө асдаг боломж биш.

### Load balancing (ачаалал тэнцвэр)
Хүсэлтийг олон контейнерт тараана (Module 14-02).

### Rolling updates (тасалдалгүй шинэчлэлт)
Deployment шинэ хувилбарыг RollingUpdate strategy-аар аажмаар гаргаж чадна. Failed rollout ихэвчлэн progress deadline/condition-оор илэрч эсвэл зогсох ч Kubernetes Deployment **өөрөө хуучин revision рүү автоматаар rollback хийхгүй**; CI/CD/operator `kubectl rollout undo` хийх эсвэл GitOps desired state-ийг буцаана. Zero downtime нь readiness, capacity, backward compatibility, `maxUnavailable`/`maxSurge`-ээс хамаарна.

### Service discovery
Service/CoreDNS тохируулгаар workload-ууд тогтвортой нэрээр endpoint-ээ олж болно (Module 03-05-ийн Compose DNS-тэй төстэй).

### Declarative configuration
"Би ийм байдлыг хүсч байна" гэж тунхаглавал (жнь: "энэ апп үргэлж 3 хувьтай байх"), Kubernetes тэр байдлыг **байнга хадгална**. Нэг унавал автоматаар 3 болгож сэргээнэ.

> 🔑 **Declarative — гол ойлголт:** Чи "юу болохыг" (desired state) зааж өгнө, Kubernetes "яаж хүрэхийг" автоматаар хийнэ. Жишээ: "3 хувьтай бай" → нэг унавал Kubernetes 4 дэх хувийг асааж 3 болгоно. Энэ нь full-stack курсын React-ийн declarative санаатай (Module 08-01) ойролцоо.

---

## 5. Жишээ — declarative-ийн хүч

```
Чи зарлав: "myapp 3 хувьтай ажиллах ёстой"
        ↓
Kubernetes байнга хянана:
  - 3 хувь ажиллаж байна ✅
  - Нэг унлаа → автоматаар 4 дэхийг асаана → 3 болгоно ✅
  - Сервер унлаа → бусад сервер дээр сэргээнэ ✅
  - HPA/metric “5 болго” гэж тооцвол, cluster capacity хүрэлцэх үед нэмнэ ✅
```

Чи зөвхөн "хүссэн байдал"-аа зарлана. Kubernetes түүнийг **байнга биелүүлнэ**. Энэ бол orchestration-ийн гол үнэ цэнэ.

---

## 6. Хэзээ Kubernetes хэрэгтэй вэ?

> ⚠️ Kubernetes хүчтэй ч **нийлмэл**. Жижиг апп-д хэт их (overkill) байж болно.

**Kubernetes хэрэгтэй:**
- 🏢 Олон microservices, том систем.
- 📈 Динамик масштаб шаардлагатай.
- 🔄 Хэмжигдэх availability SLO, rollout/failure automation хэрэгтэй.
- 👥 Олон баг, нийлмэл deploy.

**Kubernetes хэрэггүй (overkill):**
- 🔰 Жижиг апп, нэг хоёр контейнер → Docker Compose (Module 03-05) эсвэл энгийн платформ (Render — full-stack Module 10-07).
- 🚀 Хурдан прототип.

> 🔑 Full-stack курсын "scope хяна" зарчим (Module 11-01) энд: Kubernetes-ийг бодит хэрэгцээ (масштаб, нийлмэл) гарахад л ашигла. Жижигт Compose хангалттай.

---

## 📝 Дүгнэлт

- Production-д олон зуун контейнер, олон сервер — гараар удирдах боломжгүй.
- Асуудлууд: контейнер/сервер унах, ачаалал, шинэчлэлт.
- **Orchestration** — олон контейнерийг автоматаар удирдах (найрал хөгжмийн удирдаач).
- **Kubernetes (K8s)** — өргөн хэрэглэгддэг open-source orchestrator (2014, CNCF).
- Боломжууд: desired-state reconciliation, scheduling, Service discovery, тохируулгатай scaling ба rolling updates; data/app bug/rollback-ийг автоматаар бүрэн шийдэхгүй.
- **Declarative** — "хүссэн байдлаа" зарлахад Kubernetes байнга биелүүлнэ (гол ойлголт).
- Kubernetes том системд; жижигт Compose хангалттай (overkill-ээс сэргийл).

---

## ✅ Өөрийгөө шалгах

1. Production-д контейнерийг гараар удирдахад ямар асуудал гарах вэ? (3 жишээ)
2. Orchestration гэж юу вэ? Найрал хөгжмийн зүйрлэлээр тайлбарла.
3. Kubernetes-ийн 4 гол боломжийг нэрлэ.
4. "Declarative configuration" гэж юу вэ? Жишээ хэл.
5. Self-healing хэрхэн ажилладаг вэ?
6. Kubernetes хэзээ overkill вэ? Тэр үед юу ашиглах вэ?

---

➡️ Дараагийн хичээл: [`02-kubernetes-architecture.md`](./02-kubernetes-architecture.md)

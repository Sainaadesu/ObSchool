# 04 — Scaling, ConfigMap, Secret, volume

> Kubernetes-ийн нэмэлт чухал боломжууд. Автомат масштаб, тохиргоо удирдах, нууц хадгалах, өгөгдөл хадгалах.

## 🎯 Зорилго

- Scaling (гар, автомат)
- ConfigMap ба Secret
- Volume (хадгалалт)
- Rolling update

---

## 1. Scaling — масштаблах

Kubernetes-ийн гол давуу тал бол хялбар масштаблах (full-stack курсын Module 14-02-ийн horizontal scaling).

### Гар scaling

```bash
kubectl scale deployment myapp --replicas=5
```

Deployment-ийн хувийн тоог 3-аас 5 болгоно — Kubernetes 2 шинэ pod үүсгэнэ.

### Автомат scaling (HPA)

**HPA (Horizontal Pod Autoscaler)** нь resource/custom/external metric-ийн дагуу controller-ийн replica тоог өөрчилж чадна:

```bash
kubectl autoscale deployment myapp --min=2 --max=10 --cpu=70%
```

`70%` нь Pod-уудын бодит CPU-г container-ийн **CPU request**-тэй харьцуулсан target average utilization. Энэ нь нэг удаа 70%-аас давмагц шууд нэг Pod нэмнэ гэсэн энгийн threshold биш; HPA ratio, tolerance, stabilization/behavior-оор desired replicas тооцно.

```
Ачаалал бага → 2 pod
Ачаалал ихсэв → автоматаар 5, 8, 10 pod хүртэл
Ачаалал буурав → буцаад 2 pod
```

> 🔑 CPU HPA ажиллахын тулд metrics pipeline (жнь: Metrics Server), container-ийн зөв `resources.requests.cpu`, scale хийх боломжтой workload, cluster/node capacity хэрэгтэй. HPA зөвхөн Pod replica-г өөрчилнө; шинэ node үүсгэх, cloud bill-ийг бууруулахыг өөрөө батлахгүй. Load test-ээр startup time, downstream DB, min/max, scale-down behavior-оо шалга.

---

## 2. ConfigMap — тохиргоо удирдах

**ConfigMap** нь аппын тохиргоог (нууц биш) контейнерээс **тусдаа** хадгална. Кодоо өөрчлөхгүйгээр тохиргоог солих боломж.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_MODE: "production"
  MAX_CONNECTIONS: "100"
```

Pod-д ашиглах:
```yaml
envFrom:
  - configMapRef:
      name: app-config
```

> ConfigMap нь full-stack курсын Module 10-06-ийн environment config-той ойролцоо санаа — тохиргоог кодоос салгаж, орчин бүрд (dev/prod) өөр болгох.

`envFrom`-оор авсан утга ConfigMap өөрчлөгдөхөд running container дотор автоматаар шинэчлэгдэхгүй; rollout/restart хэрэгтэй. Volume mount хэлбэрийн update eventual байж болох бөгөөд апп file reload дэмжих ёстой. ConfigMap нь sensitive биш ч integrity/authorization чухал config агуулж болно — RBAC ба review хэрэглэ.

---

## 3. Secret — нууц хадгалах

**Secret** нь нууц утгыг Pod-д дамжуулах Kubernetes API object. `data` дахь base64 нь **шифрлэлт биш**; олон кластерийн etcd-д Secret default-аар plaintext-equivalent хэлбэрээр хадгалагдаж болно. RBAC, API/etcd access, encryption at rest/KMS, audit, rotation, namespace boundary-г cluster owner тохируулна.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-secret
type: Opaque
data:
  password: <BASE64_VALUE> # жишээ placeholder; бодит secret-ийг Git-д бүү бич
```

> ⚠️ Secret object ашиглалаа гээд аюулгүй болчихгүй. Secret manifest, Helm value, CI log, Git history, `kubectl` output-д утга бүү үлдээ. External secret manager + short-lived workload identity/CSI integration үнэл. Secret унших эрх болон namespace-д Pod үүсгэх эрхийг least privilege-ээр хязгаарла; Pod үүсгэж чаддаг этгээд тухайн namespace-ийн Secret-д шууд бус замаар хүрч болдог.

---

## 4. Volume — байнгын хадгалалт

Pod түр зуурын (Module 04-03) тул дотор нь өгөгдөл **алга болно**. Байнга хадгалахын тулд **Volume** ашиглана (Module 03-03-ийн Docker volume-тэй ижил санаа).

**Persistent Volume (PV)** — байнгын хадгалалтын нөөц (диск).
**Persistent Volume Claim (PVC)** — pod-ийн хадгалалт хүсэлт.

```
Pod → PVC (хадгалалт хүсэх) → PV (бодит диск)
      Pod унаж дахин үүсэх ч өгөгдөл PV-д үлдэнэ
```

> PVC нь Pod lifecycle-оос storage-г салгана, гэхдээ “өгөгдөл алдагдахгүй” гэсэн баталгаа биш. StorageClass/access mode/reclaim policy, zone/node attachment, encryption, capacity, snapshot/backup, restore drill-ийг төлөвлө. Database-д StatefulSet/operator эсвэл managed DB хэрэгтэй байж болно; volume ганцаараа replication/consistency/backup өгдөггүй. `hostPath` нь нэг node-т хамаарах тул portable/HA persistent storage-ийн production default биш.

---

## 5. Rolling Update — тасалдалгүй шинэчлэлт

Deployment-ийн default `RollingUpdate` strategy нь `maxSurge`, `maxUnavailable`-ийн дагуу шинэ ReplicaSet-ийг өсгөж хуучныг бууруулна. Заавал “нэг нэгээр”, заавал zero downtime биш.

```
Хуучин: [v1] [v1] [v1]
Алхам 1: [v2] [v1] [v1]   ← нэгийг шинэчилнэ
Алхам 2: [v2] [v2] [v1]   ← дараагийнх
Алхам 3: [v2] [v2] [v2]   ← бүгд шинэ
(хэрэглэгч ямар ч үед ажиллаж буй pod-той)
```

**Rollback:** Шинэ хувилбар асуудалтай бол Deployment өөрөө хуучин revision рүү автоматаар буцахгүй. Monitoring/CI/CD/operator шийдвэр гаргаж, жишээ нь:
```bash
kubectl rollout undo deployment myapp
```

> 🔑 Readiness/startup probes, дор хаяж хэрэгцээт ready capacity, graceful shutdown, schema/API backward compatibility, PDB ба update strategy-г хамт туршсанаар тасалдлыг багасгана. `kubectl rollout status` ба metrics/log-оор батал; буруу migration-г image rollback дангаараа засахгүй.

---

## 6. Kubernetes объектуудын нэгтгэл

Бид одоо Kubernetes-ийн гол объектуудыг үзлээ:

| Объект | Үүрэг |
|--------|-------|
| **Pod** | Контейнер ажиллах нэгж (Module 04-03) |
| **Deployment** | Pod-уудыг удирдах (replicas, self-healing) |
| **Service** | Тогтвортой хандалт, load balancing |
| **ConfigMap** | Тохиргоо (нууц биш) |
| **Secret** | Нууц мэдээлэл |
| **Volume (PV/PVC)** | Байнгын хадгалалт |
| **HPA** | Автомат scaling |

> Эдгээр нь Kubernetes workload-ийн **суурь building block**. Production-д threat model, service account/RBAC, security context, NetworkPolicy, ingress/Gateway/TLS, resource/disruption policy, observability/alert, backup/restore, rollout/SLO/on-call ажиллагааг workload-аар нэмнэ.

---

## 📝 Дүгнэлт

- **Scaling:** гар (`kubectl scale`) эсвэл автомат (**HPA** — ачааллаас хамаарч pod нэмэх/хасах).
- **ConfigMap** — тохиргоо (нууц биш) кодоос тусад нь.
- **Secret** — secret дамжуулах API object; base64 нь encryption биш, RBAC/encryption/rotation/external manager хэрэгтэй.
- **Volume (PV/PVC)** — Pod lifecycle-оос storage салгана; durability/backup/HA-г тусад нь зохионо.
- **Rolling update** — strategy/probe/capacity зөв үед тасалдлыг багасгана. Rollback нь monitoring ба operator/automation-ийн explicit үйлдэл.
- Гол объектууд: Pod, Deployment, Service, ConfigMap, Secret, Volume, HPA — workload-ийн суурь; production-д security, observability, recovery, SLO/operations нэмнэ.

---

## ✅ Өөрийгөө шалгах

1. Гар ба автомат scaling-ийн ялгаа юу вэ? HPA гэж юу вэ?
2. ConfigMap ба Secret-ийн ялгаа юу вэ?
3. Secret нь full-stack курсын ямар ойлголттой төстэй вэ (Module 07)?
4. Яагаад volume хэрэгтэй вэ? (pod-ийн түр зуурын чанартай холбо)
5. Rolling update-ийн `maxSurge`, `maxUnavailable`, readiness ямар үүрэгтэй вэ? Rollback яагаад default-аар automatic биш вэ?
6. Kubernetes-ийн 7 гол объектыг нэрлэ.

---

## 🎉 Модуль 04 дууслаа!

Чи одоо:
- ✅ Orchestration яагаад хэрэгтэйг ойлгосон
- ✅ Kubernetes архитектур (control plane, worker node)
- ✅ Гол объектууд (Pod, Deployment, Service)
- ✅ Scaling (HPA), ConfigMap, Secret, Volume, rolling update

Дараагийн модульд виртуалчлалын өөр чухал хэсэг — **сүлжээ, хадгалалтын виртуалчлал** руу орно.

---

➡️ Дараагийн модуль: [`../05-network-storage-virt/README.md`](../05-network-storage-virt/README.md)

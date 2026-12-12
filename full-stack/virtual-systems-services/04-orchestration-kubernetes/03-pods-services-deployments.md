# 03 — Pod, Service, Deployment

> Kubernetes-ийн гол объектууд. Эдгээрийг ойлгох нь Kubernetes-ийг ашиглах суурь. Шалгалтад тус бүрийн үүргийг асуудаг.

## 🎯 Зорилго

- Pod — хамгийн жижиг нэгж
- Deployment — pod-уудыг удирдах
- Service — сүлжээ, хандалт

---

## 1. Pod — хамгийн жижиг нэгж

**Pod** бол Kubernetes-ийн **хамгийн жижиг** ажиллах нэгж. Pod нь нэг (эсвэл хэд хэдэн нягт холбоотой) контейнер агуулна.

```
┌─────────────────┐
│      POD         │
│  ┌───────────┐  │
│  │ Container │  │  ← ихэвчлэн нэг контейнер
│  └───────────┘  │
│  өөрийн IP хаяг  │
└─────────────────┘
```

**Гол санаанууд:**
- Pod нь ихэвчлэн **нэг контейнер** агуулна (заримдаа туслах контейнертэй — "sidecar").
- Pod бүр **өөрийн IP хаягтай**.
- Pod бол **түр зуурын (ephemeral)** — унаж, дахин үүсэж болно (шинэ IP-тэй).

> ⚠️ **Практик default:** Урт ажиллах stateless аппын Pod-ыг шууд үүсгэхээс илүү Deployment ашиглана. Харин one-off debug, Job/CronJob, StatefulSet, DaemonSet зэрэг өөр controller хэрэгтэй тохиолдол бий; Deployment бүх workload-д тохирохгүй.

---

## 2. Deployment — pod-уудыг удирдах

**Deployment** бол pod-уудыг **удирддаг** объект. "Хэдэн хувь (replica) ажиллах, ямар image ашиглах" гэдгийг зааж, Kubernetes тэр байдлыг **байнга хадгална** (declarative — Module 04-01).

```
Deployment: "myapp, 3 хувь, image: myapp:1.0"
        ↓ удирдана
┌──────┐ ┌──────┐ ┌──────┐
│ Pod 1│ │ Pod 2│ │ Pod 3│  ← 3 хувь
└──────┘ └──────┘ └──────┘
```

**Deployment-ийн боломжууд:**
- 🔢 **Replicas** — хэдэн хувь pod ажиллах (жнь: 3).
- 🔄 **Self-healing** — pod унавал автоматаар шинийг үүсгэж тоог хадгална.
- 📈 **Scaling** — хувийн тоог нэмэх/хасах (Module 04-04).
- 🚀 **Rolling update** — шинэ хувилбарыг аажмаар гаргах (Module 04-04).

**Ажиллах боломжтой минимал Deployment YAML:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
        - name: myapp
          image: registry.example.com/myapp:1.0.0
          imagePullPolicy: IfNotPresent
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              memory: 256Mi
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 15
            periodSeconds: 20
```

`spec.selector.matchLabels` нь Pod template-ийн label-тэй яг таарна; `apps/v1` Deployment-д selector шаардлагатай бөгөөд үүссэний дараа өөрчлөхөд хязгаарлагдмал. Production-д CI-ийн шалгасан immutable image digest, security context, service account/RBAC, graceful shutdown, startup probe зэрэг нэмнэ. Liveness endpoint dependency доголдлоо гээд process-ийг хязгааргүй restart хийх ёсгүй; readiness нь traffic авах эсэхийг илэрхийлнэ.

> 🔑 Чи Deployment-д "3 хувь хүсч байна" гэж зарлахад, Kubernetes 3 pod байнга барина. Нэг унавал → шинийг үүсгэнэ. Энэ бол Module 04-01-ийн self-healing-ийн бодит хэрэгжүүлэлт.

---

## 3. Асуудал — pod-ийн IP өөрчлөгддөг

Pod түр зуурын тул, унаж дахин үүсэхэд **шинэ IP** авна. Тэгвэл бусад апп яаж тогтвортой хандах вэ?

```
Pod унлаа (IP: 10.0.0.5) → шинэ Pod (IP: 10.0.0.9)
Бусад апп хуучин IP рүү хандвал → олдохгүй! 🔥
```

Шийдэл: **Service**.

---

## 4. Service — тогтвортой хандалт

**Service** бол pod-уудад **тогтвортой хаягаар** хандах объект. Pod-ууд унаж дахин үүсэн IP өөрчлөгдсөн ч, Service-ийн хаяг **тогтвортой** хэвээр.

```
        ┌─────────────┐
Хандах →│   SERVICE    │ (тогтвортой хаяг/нэр)
        └─────────────┘
              │ ачааллыг тараана
        ┌─────┼─────┐
        ▼     ▼     ▼
     ┌────┐┌────┐┌────┐
     │Pod ││Pod ││Pod │  (IP өөрчлөгдсөн ч Service олно)
     └────┘└────┘└────┘
```

**Service-ийн үүрэг:**
- 🎯 **Тогтвортой хаяг/нэр** — pod-ийн IP өөрчлөгдсөн ч Service хаяг хэвээр.
- ⚖️ **Load balancing** — хүсэлтийг олон pod-д тараана (Module 14-02 full-stack).
- 🔍 **Service discovery** — нэрээр олох (Module 03-05-ийн Compose-ийн санааны том хувилбар).

**Service-ийн түгээмэл төрлүүд:**
- **ClusterIP** — зөвхөн кластер дотор (дотоод сервисүүд).
- **NodePort** — node бүрийн портод expose хийнэ; ихэвчлэн LB/сургалт/тусгай integration-д, шууд public default биш.
- **LoadBalancer** — cloud эсвэл installed implementation байвал external load balancer provision хийж болно.

Service selector мөн `app: myapp` label-тай таарах ёстой:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: myapp
spec:
  type: ClusterIP
  selector:
    app: myapp
  ports:
    - name: http
      port: 80
      targetPort: 3000
```

Public HTTP(S)-д LoadBalancer Service, Ingress эсвэл Gateway API implementation сонгож, TLS, authentication, rate limit, source restriction-аа тусад нь тохируулна. Service зөвхөн label сонгодог тул буруу/өргөн label нь хүсээгүй Pod руу traffic явуулж болно.

> 🔑 **Deployment + Service хослол:** Deployment нь pod-уудыг ажиллуулж, тоог хадгална. Service нь тэдгээрт тогтвортой хандалт, load balancing өгнө. Хоёулаа хамт бодит апп-ийн суурь.

---

## 5. Бүгд хэрхэн нийлдэг вэ?

```
┌──────────────────────────────────────┐
│  SERVICE (тогтвортой хаяг)             │
│         ↓ load balance                 │
│  DEPLOYMENT (3 хувь хадгална)          │
│    ┌──────┐ ┌──────┐ ┌──────┐          │
│    │ Pod  │ │ Pod  │ │ Pod  │          │
│    │[конт]│ │[конт]│ │[конт]│          │
│    └──────┘ └──────┘ └──────┘          │
└──────────────────────────────────────┘
```

- **Pod** — контейнер ажиллах нэгж.
- **Deployment** — pod-уудыг үүсгэж, тоог хадгална (self-healing, scaling).
- **Service** — pod-уудад тогтвортой хандалт, load balancing.

---

## 6. kubectl — Kubernetes команд

`kubectl` бол Kubernetes-тэй харьцах команд (API Server-т хандана — Module 04-02):

```bash
kubectl apply -f deployment.yaml   # YAML-аас объект үүсгэх/шинэчлэх
kubectl get pods                   # pod-уудыг харах
kubectl get services               # service-үүдийг харах
kubectl get deployments            # deployment-үүдийг харах
kubectl scale deployment myapp --replicas=5   # хувийн тоо өөрчлөх
kubectl logs <pod-name>            # pod-ийн лог
kubectl rollout status deployment/myapp # rollout дууссан эсэх
kubectl get endpointslices -l kubernetes.io/service-name=myapp # ready endpoint
kubectl delete -f deployment.yaml  # устгах
```

> `kubectl apply -f file.yaml` — declarative (Module 04-01): YAML-д "хүссэн байдлаа" бичээд apply хийхэд Kubernetes биелүүлнэ.

---

## 📝 Дүгнэлт

- **Pod** — Kubernetes scheduling/deployment-ийн хамгийн жижиг нэгж (1+ container, shared network/storage context). Түр зуурын; урт ажиллах workload-д controller ашиглана.
- **Deployment** — pod-уудыг удирдана: **replicas** (хэдэн хувь), self-healing, scaling, rolling update. Declarative.
- Pod-ийн IP өөрчлөгддөг → бусад апп тогтвортой хандах асуудал.
- **Service** — pod-уудад **тогтвортой хаягаар** хандах + **load balancing** + service discovery. Төрөл: ClusterIP, NodePort, LoadBalancer.
- **Deployment + Service** нь stateless аппын суурь; production readiness/security/data/observability нэмэлт contract шаарддаг.
- **kubectl** — Kubernetes команд (`apply`, `get`, `scale`, `logs`).

---

## ✅ Өөрийгөө шалгах

1. Pod гэж юу вэ? Яагаад "түр зуурын" гэдэг вэ?
2. Яагаад Pod-ыг шууд удирддаггүй вэ? Юугаар удирддаг вэ?
3. Deployment ямар үүрэгтэй вэ? (replicas, self-healing)
4. Pod-ийн IP өөрчлөгдөх асуудлыг юу шийддэг вэ?
5. Service ямар 3 үүрэгтэй вэ?
6. Service-ийн 3 төрлийг нэрлэ.

---

➡️ Дараагийн хичээл: [`04-scaling-config.md`](./04-scaling-config.md)

# 05 — Нэг namespace-д probe, алдаа, rollout-ийг шалгах

**Нэмэлт тайлбар · 2026-11-12.** Архитектурын зурагнаас нэг workload-ийн ажиллагаанд шилжинэ. Бэлэн тусгаар local cluster байхгүй бол manifest/алдааны мөрийг шалгаад live хэсгийг хүлээгдсэн гэж тэмдэглэнэ; cluster суулгах, Docker Desktop Kubernetes асаах ажил энэ хичээлд ороогүй.

## Зорилго

Хоёр HTTP Pod-ийн нэг нь ассан ч үйлчлүүлэхэд бэлэн биш бол Service тэр Pod руу хүсэлт дамжуулах ёстой юу? Шинэ image татагдахгүй бол хуучин ажиллаж буй Pod-уудыг яаж хамгаалах вэ? Нэг namespace-д эдгээрийг ажиглан тайлбарлана.

Төгсөх бүтээл: manifest, version/context/imageID, ready endpoint/response-ийн нотолгоо, image/selector/readiness/Pending/OOM таван алдааны ялгаа, failed rollout→undo, эрх/storage-ийн хилтэй ажиллагааны тайлан. Нэр цээжлэх нь дангаар нь ашиглах outcome биш.

## 1. Объект ба хүсэлтийн зам

`lab-web` Deployment хоёр Pod хүснэ. Pod дотор Node HTTP процесс8080 дээр сонсоно. `lab-web` Service-ийн `app: lab-web` selector нь ижил label-тай **ready** Pod-уудын endpoint-ийг олно. ConfigMap-д нууц биш `server.cjs` байна. Service-ийн IP нь процесс биш; label/port/readiness contract-оор backend-тэй холбогдоно.

`/live` процесс хүсэлт боловсруулж байна уу гэдгийг, `/ready` энэ Pod-д traffic өгөх үү гэдгийг шалгана. Readiness fail нь container restart хийхгүй; liveness/startup fail тодорхой босго давбал restart-д хүргэнэ. Readiness-ийн dependency timeout-ийг шууд liveness болговол ажиллаж болох процессоо дахин дахин унагаах эрсдэлтэй.

## 2. Орчны gate

Доорх нь **PowerShell**. Эхлээд read-only шалгана:

```powershell
kubectl version --client --output=json
kubectl config get-contexts
```

Зөвхөн өөрийн хаяж болох local cluster-ийн context-ийг хараад `$cloudContext`-д яг нэрээр нь өг. Context байхгүй, эсвэл shared/production cluster байвал mutation хийхгүй. Context нэр local мэт харагдах нь ownership-ийн баталгаа биш; endpoint/owner-ийг өөрөө тулга.

```powershell
$cloudContext = 'YOUR-VERIFIED-LOCAL-CONTEXT'
if ($cloudContext -eq 'YOUR-VERIFIED-LOCAL-CONTEXT') { throw 'Choose your isolated local context first' }
$cloudNs = 'cloud04-' + [guid]::NewGuid().ToString('N').Substring(0, 10)
function Invoke-Cloud04Kube {
    & kubectl --context $cloudContext --namespace $cloudNs @args
    if ($LASTEXITCODE -ne 0) { throw 'kubectl failed; inspect before continuing' }
}
& kubectl --context $cloudContext cluster-info
if ($LASTEXITCODE -ne 0) { throw 'Cluster unavailable' }
& kubectl --context $cloudContext create namespace $cloudNs
if ($LASTEXITCODE -ne 0) { throw 'Namespace was not created' }
```

Шинэ `practice/cloud04-<өөрийн-тэмдэг>/` хавтас дотор доорхыг `workload.yaml` нэрээр хадгал. Namespace-ийг YAML-д hardcode хийгээгүй; helper-ийн explicit scope хэрэглэнэ. `node:24-alpine` нь official image-ийн mutable teaching tag; ажиллуулахдаа `imageID`-г хадгалж, дараах давталтад шалгасан digest-ээр pin хийнэ. Tag нь reproducible artifact гэсэн үг биш.

## 3. Багшийн manifest

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: lab-web
automountServiceAccountToken: false
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: lab-web-code
data:
  server.cjs: |
    const http = require('node:http');
    const fs = require('node:fs');
    http.createServer((req, res) => {
      const unready = req.url === '/ready' && fs.existsSync('/work/not-ready');
      res.writeHead(unready ? 503 : 200, { 'Content-Type': 'text/plain' });
      res.end(unready ? 'waiting\n' : 'cloud04 ok\n');
    }).listen(8080, '0.0.0.0');
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: lab-web
spec:
  replicas: 2
  revisionHistoryLimit: 4
  progressDeadlineSeconds: 60
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: lab-web }
  template:
    metadata:
      labels: { app: lab-web }
    spec:
      serviceAccountName: lab-web
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        runAsGroup: 1000
        fsGroup: 1000
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: web
          image: node:24-alpine
          command: [node, /app/server.cjs]
          ports: [{ name: http, containerPort: 8080 }]
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { cpu: 250m, memory: 128Mi }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: [ALL] }
          startupProbe:
            httpGet: { path: /live, port: http }
            periodSeconds: 2
            failureThreshold: 15
          readinessProbe:
            httpGet: { path: /ready, port: http }
            periodSeconds: 2
            failureThreshold: 1
          livenessProbe:
            httpGet: { path: /live, port: http }
            periodSeconds: 5
            failureThreshold: 3
          volumeMounts:
            - { name: code, mountPath: /app, readOnly: true }
            - { name: work, mountPath: /work }
      volumes:
        - name: code
          configMap: { name: lab-web-code }
        - name: work
          emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: lab-web
spec:
  selector: { app: lab-web }
  ports: [{ port: 8080, targetPort: http }]
```

Энд `requests` нь scheduler-д хэрэгтэй capacity хүсэлт, `limits` нь хэрэгжүүлэх resource boundary. 128Mi нь энэ жишээний эхний утга; measured workload-ийн production sizing биш. `emptyDir` нь Pod устахад алга болно. Энэ апп бизнесийн өгөгдөл хадгалахгүй, database/PVC хэрэгжүүлээгүй.

## 4. Deploy → ажиглах → хүсэлт

```powershell
Invoke-Cloud04Kube apply --dry-run=server -f ./workload.yaml
Invoke-Cloud04Kube apply -f ./workload.yaml
Invoke-Cloud04Kube rollout status deployment/lab-web --timeout=90s
Invoke-Cloud04Kube get pods -l app=lab-web -o wide
Invoke-Cloud04Kube get endpointslices -l kubernetes.io/service-name=lab-web -o yaml
Invoke-Cloud04Kube get pods -l app=lab-web -o jsonpath='{.items[*].status.containerStatuses[*].imageID}'
Invoke-Cloud04Kube port-forward --address=127.0.0.1 service/lab-web 18084:8080
```

Сүүлийн команд foreground ажиллана. Өөр terminal-д `Invoke-WebRequest http://127.0.0.1:18084/` хийж `200`, `cloud04 ok`-г шалга. Local port эзлэгдсэн бол зөвхөн өөрийн сул port сонго. `Ctrl+C` forward-ийг зогсооно. **Port-forward нь Kubernetes Service data plane/load balancing/NetworkPolicy-г end-to-end шалгахгүй**; API-аар нэг Pod руу tunnel үүсгэдэг. Service path-ийг Pod дотроос доорх Node client-аар тусад нь шалгана:

```powershell
Invoke-Cloud04Kube exec deployment/lab-web -- node -e 'fetch("http://lab-web:8080/").then(async r=>{if(r.status!==200)throw Error("status");console.log(await r.text())}).catch(e=>{console.error(e.message);process.exitCode=1})'
```

Cluster DNS, selector/EndpointSlice, ready Pod-ийн холбоосыг diagram-тайгаа тулга. Энэ нь cluster-ийн бүх networking/CNI feature-ийг батлахгүй.

## 5. Багшийн алдаа: муу image → rollback

Ажиллаж буй baseline-ийн rollout history, ready count-ийг эхэлж хадгал. Дараах invalid tag нь шинэ Pod image татаж чадахгүй болгоно; байгаа хоёр ready Pod-ийг `maxUnavailable:0` хамгаалах ёстой. Capacity хүрэлцэхгүй бол rollout өөр шалтгаанаар ч гацаж болно.

```powershell
Invoke-Cloud04Kube rollout history deployment/lab-web
Invoke-Cloud04Kube set image deployment/lab-web web=node:cloud04-no-such-tag
Invoke-Cloud04Kube get pods -l app=lab-web
Invoke-Cloud04Kube describe deployment lab-web
Invoke-Cloud04Kube get events --sort-by=.metadata.creationTimestamp
```

Шинэ Pod-ийн нэрийг `get pods`-оос яг авч `describe pod <нэр>` хий. `ErrImagePull/ImagePullBackOff` нь process log хараахан үүсээгүй байж болохыг хэлнэ. Registry permission, network, tag/digest аль нь болохыг event-ийн message-ээс ялга; зөвхөн status-аас бүү таа. `ProgressDeadlineExceeded` нь автоматаар undo хийсэн гэсэн үг биш.

```powershell
Invoke-Cloud04Kube rollout undo deployment/lab-web
Invoke-Cloud04Kube rollout status deployment/lab-web --timeout=90s
Invoke-Cloud04Kube get pods -l app=lab-web
Invoke-Cloud04Kube get endpointslices -l kubernetes.io/service-name=lab-web -o yaml
```

Шинэ image хэрэглэж schema өөрчилсөн DB байвал image undo нь DB-г буцаахгүй. Энэ lab-д DB байхгүй учраас rollout-ийн нэг boundary-г л шалгав.

## 6. Чиглүүлсэн оношилгоо

Нэг удаад нэг fault үүсгээд зассаны дараа baseline-ийг батал. Энэ замд хугацааны timeout нь команд хязгаарлах зориулалттай; сурах цагийг багасгах cap биш.

| Fault | Ажиглах нотолгоо | Ялгах асуулт ба сэргээх алхам |
| --- | --- | --- |
| Readiness | Нэг Pod `/ready`503; restartCount өөрчлөгдөхгүй; endpoint-ийн ready condition false | Өөрийн тэр Pod-ийн нэрээр `Invoke-Cloud04Kube exec <нэр> -- node -e 'require("node:fs").writeFileSync("/work/not-ready", "1")'`; сэргээхдээ мөн scoped helper-ээр `Invoke-Cloud04Kube exec <нэр> -- node -e 'require("node:fs").unlinkSync("/work/not-ready")'` ажиллуул |
| Selector | Service `app:missing` бол ready backend алга | Доорх patch; Pod хэвийн байхад selector/label зөрүүг олж baseline selector руу буцаа |
| Pending | `PodScheduled=False`, event `FailedScheduling`, node selector таарахгүй | Node сонгогдоогүй тул container log хүлээх хэрэггүй; workload-ийн nodeSelector-ийг доорх explicit patch-аар арилга |
| OOM | **Зохиомол trace:** lastState.terminated.reason=OOMKilled, exitCode137, restartCount3, limit128Mi | 137 дангаараа OOM батлахгүй; reason + events + memory profile/limit-ийг тулга. Энэ удаа зориуд host memory дүүргэхгүй |

Service selector fault-ийг scope-той, PowerShell quoting-оос ангид файлд хадгал:

```powershell
@'
{"spec":{"selector":{"app":"missing"}}}
'@ | Set-Content -LiteralPath ./selector-fault.json -Encoding utf8
Invoke-Cloud04Kube patch service lab-web --type=merge --patch-file ./selector-fault.json
Invoke-Cloud04Kube get endpointslices -l kubernetes.io/service-name=lab-web -o yaml
Invoke-Cloud04Kube apply -f ./workload.yaml
```

`kubectl patch`-аар нэмсэн field нь baseline-ийн last-applied config-д байгаагүй бол baseline `apply` түүнийг заавал арилгахгүй. Node selector fault-д зөвхөн өөрийн Deployment-ийн field-ийг null болгож устгана; node label/global setting өөрчлөхгүй:

```powershell
@'
{"spec":{"template":{"spec":{"nodeSelector":null}}}}
'@ | Set-Content -LiteralPath ./clear-node-selector.json -Encoding utf8
Invoke-Cloud04Kube patch deployment lab-web --type=merge --patch-file ./clear-node-selector.json
Invoke-Cloud04Kube rollout status deployment/lab-web --timeout=90s
Invoke-Cloud04Kube get pods -l app=lab-web -o wide
```

Readiness fault-ийн `exec`-ийг хийхдээ Pod-оо яг нэрээр сонго. Хоёр Pod-ийг нэгэн зэрэг unready болгох шаардлагагүй. Readiness сэргэсний дараа condition/response/restartCount гурвыг тулга.

## 7. Эрх, Secret, PVC-ийн хил

Апп API унших хэрэггүй тул service-account token automount=false, RoleBinding өгөөгүй. Админ impersonation эрхтэй бол зөвхөн энэ subject-ийн deny-г шалга:

```powershell
& kubectl --context $cloudContext --namespace $cloudNs auth can-i get secrets --as="system:serviceaccount:${cloudNs}:lab-web"
# Хүлээгдэх: no. Impersonation Forbidden бол admin access дутсан; workload deny гэж бүү бич.
```

Cluster-wide/default grant өөрчлөгдсөн бол `yes` гарч болно; шалтгааныг судал, wildcard эрх бүү нэмж зас. Namespace нь дангаараа network/security isolation биш. ConfigMap-д secret бүү хадгал; base64 Secret encryption биш. Энэ demo нь Secret value хэрэглэхгүй.

DB нэмэхээр бол PVC-ийн StorageClass, accessModes, zone/node attachment, capacity, reclaimPolicy-г эхэлж унш. Pod recreation persistence, host loss, PVC delete гурвыг тусад нь restore contract болго. Namespace устгавал PVC ч устаж, `Delete` reclaim policy backing storage устгаж болно; “namespace cleanup data-safe” гэж бүү ерөнхийл. Энэ stateless lab-д PVC үүсгээгүй.

## 8. Дадлага ба өөрийгөө шалгах — өөр fault

Бие даалт — **хоёр resource-ийн зэрэг fault**: шинэ Deployment revision-ийн Pod `Pending/FailedScheduling` бөгөөд `cloud04-unavailable:true` nodeSelector-той; ийм label-тай node байхгүй. Хуучин хоёр Pod `Ready` хэвээр боловч Service-ийн selector-ийг `app:lab-web-v2` болгосон, Pod label нь `app:lab-web` хэвээр. Зөвхөн `rollout undo` хийсний дараа Service path яагаад сэргэхгүй байж болохыг тайлбарла. Нэг resource-ийн rollback нөгөөгийн тохиргоог буцаах уу?

Эхлээд таамаг, дараа Deployment/Pod/EndpointSlice/Service-ийн ямар evidence хэрэгтэйг бич. Тус бүрд scope доторх хамгийн бага засвар ба recheck сонго; node/global label-ийг өөрчлөхгүй. Бэлэн local cluster байвал зөвхөн өөрийн namespace-д хоёр fault-ийг үүсгэж дарааллаар зас; байхгүй бол ил шошготой fixture dossier хэвээр. Нэг fault-ийн командын нэр солих төдий ажил биш.

Дараа OOM fixture ба readiness fault-ийг харьцуул: restart хийх, memory limit нэмэх, traffic түр салгах гурваас аль нь **нотолгоотой** вэ? Шийдлийг бүрэн өгөөгүй; 128Mi limit гэдэг нь actual RSS яг128Mi байсан гэсэн баталгаа эсэхийг тайлбарла.

**Hint:** `describe pod`-ийн scheduled condition-ийг container status-аас өмнө хар. Selector нь Service-д байна уу, Pod scheduling-д байна уу гэдгийг ялга. Засварын дараа зөвхөн `Running` бус ready endpoints ба HTTP-г батал.

## 9. Шалгуур, суулт, cleanup

Суулт1: object/request path + YAML review. Суулт2: боломжтой local runtime baseline + bad image/undo. Суулт3: readiness/selector ба шинэ Pending/OOM dossier. Суулт4: эрх/storage хилээ өөр үгээр хамгаал; хэрэгтэй бол өмнөх суултаа давт.

Тэнцэх баримт нь manifest/source review, таван fault-ийн evidence→hypothesis→нэг өөрчлөлт→recheck мөр, runtime хийсэн хэсгийн command/output, хийгээгүй хэсгийн `not_run` шошго. Cluster байхгүй бол бүрэн live-use competency батлагдаагүй хэвээр. YAML parse ногоон нь API admission/scheduling/image startup-ийн баталгаа биш.

Cleanup: forward-оо Ctrl+C; өөрийн `$cloudContext`, `$cloudNs`-ийг дахин тулгаж `get all,configmaps,secrets,pvc`-ээр зөвхөн өөрийн resource-ийг хар. Өгөгдөлтэй PVC үүсгэсэн бол restore/retention шийдээгүй үед namespace delete хийхгүй. **Зөвхөн энэ stateless lab namespace** бол `kubectl --context $cloudContext delete namespace $cloudNs`; дараа namespace NotFound-ийг батал. Cluster/node/global settings-ийг устгахгүй.

## Дүгнэлт

Workload ашиглах нь manifest apply-аар дуусахгүй. Ready traffic, fault-ийн шалтгаан, explicit rollback, эрх ба өгөгдлийн хилээ нотолгоогоор хамгаална.

## Эх ба шалгасан хүрээ

2026-11-12-нд [Kubernetes probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/), [Deployments — rollout/status/undo](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [Services](https://kubernetes.io/docs/concepts/services-networking/service/), [RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/), [PV reclaim policy](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)-г нээж, Context7 албан Kubernetes docs-оор probe semantics-ийг давхар тулгав. Code/fixture нь зохиосон, production template биш.

Нэмэлт хяналт: мөн өдөр [declarative configuration — apply-ийн өөрчлөлт тооцох хил](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/declarative-config/), [kubectl patch — merge patch](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/update-api-object-kubectl-patch/)-ийг дахин нээж, baseline-д байгаагүй `nodeSelector`-ийг explicit null patch-аар арилгах тайлбартай тулгасан. Fault үүсгэх ба сэргээх `exec` хоёулаа сонгосон context/namespace-ийн helper-ийг ашиглана; current context-ийг далдуур өөрчлөхгүй.

Мөн [Node official image-ийн24-alpine tag](https://hub.docker.com/_/node)-ийг энэ өдөр нээж тулгасан; tag нь immutable digest биш. Энэ машинд kubectl v1.36.1 байгаа ч context байхгүй. Cluster/Pod/Service/probe/rollback/RBAC runtime **ажиллуулаагүй**. Manifest parse, embedded script/PowerShell static QA-г implementation тайлангаас тулга. OOM trace нь синтетик; бодит OOM үүсгэсэн гэсэн үг биш.

➡️ Дараагийн модуль: [Сүлжээ ба хадгалалт](../05-network-storage-virt/README.md)

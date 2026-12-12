# 03 — Serverless, FaaS (AWS Lambda)

> "Сервергүй" гэдэг нь сервер байхгүй гэсэн үг биш — сервер удирдахгүй гэсэн үг. Orchin үеийн cloud-ийн чухал загвар.

## 🎯 Зорилго

- Serverless гэж юу вэ
- FaaS (Function as a Service)
- Давуу/сул тал, хэзээ тохирох

---

## 1. Serverless гэж юу вэ?

**Serverless** бол server provisioning/OS/runtime-ийн тодорхой ажиллагааг provider-т abstraction хийсэн managed execution загвар. Provider physical/server platform-ийг хариуцах ч хэрэглэгч code, dependency, input validation, IAM, data, secret, config, observability, cost/quotа-г хариуцна.

> ⚠️ **Нэрийн андуурал:** Сервер бий; provider provisioning/OS/runtime-ийн тодорхой ажиллагааг abstraction хийнэ. Customer code/data/IAM/config/observability/cost responsibility хэвээр.

```
Уламжлалт:  Чи сервер авч, удирдаж, масштаблаж, кодоо ажиллуулна
Serverless: Чи зөвхөн КОД бичнэ → provider бусдыг бүгдийг хийнэ
```

---

## 2. FaaS — Function as a Service

Serverless-ийн хамгийн түгээмэл хэлбэр бол **FaaS** — функц (код хэсэг)-ийг cloud-д байршуулж, **эвент дээр** ажиллуулна.

```
Эвент болов (HTTP хүсэлт, файл upload, цаг г.м)
        ↓
Provider execution environment allocate/reuse хийнэ → handler ажиллана
        ↓
Ашигласан хугацааны төлөө л төлнө
```

**Жишээ FaaS:**
- **AWS Lambda** (хамгийн түгээмэл).
- Azure Functions.
- Google Cloud Functions.

---

## 3. Жишээ — AWS Lambda функц

```javascript
// Conceptual handler: trigger/integration/IAM/deployment config энд байхгүй (Node.js)
export const handler = async (event) => {
  const rawName = typeof event?.name === "string" ? event.name.trim() : "";
  const name = rawName.length > 0 && rawName.length <= 80 ? rawName : "дэлхий";
  return {
    statusCode: 200,
    body: `Сайн уу, ${name}!`,
  };
};
```

Энэ функц нь:
- Эвент (жнь: HTTP хүсэлт) ирэхэд **автоматаар асна**.
- Ажиллаад хариу буцаана.
- Execution environment дараагийн invocation-д reuse хийгдэх эсвэл устах нь provider-ийн implementation detail; local memory-д durable state гэж найдахгүй.
- Үнэ нь duration/requests/provisioned capacity/data transfer/adjacent service-ээс хамаарч болно; одоогийн pricing-г шалгана.

> 🔑 Express handler-тай төстэй ч execution environment lifecycle-г provider удирдаж, reuse хийж болно. Server provisioning/OS-ийг бага удирдах боловч timeout, concurrency, IAM, dependency, data, log/metric, cost-оо хариуцна.

---

## 4. Serverless-ийн давуу тал

- 🚫 **Server provisioning/OS бага удирдана** — provider platform layer-ийг, customer workload layer-ийг хариуцна.
- 💰 Usage-based байж болно, гэхдээ minimum/provisioned capacity, log, storage, network, downstream service зардал гарч болно.
- 📈 Concurrency quota, regional capacity, cold start, downstream DB/API limit-ийн хүрээнд scale хийж болно; “нэгээс сая хүртэл асуудалгүй” гэсэн баталгаа биш.
- ⚡ Boilerplate багасч болно; trigger, IAM, network, secret, DLQ, observability, deployment config нь дэд бүтэц хэвээр.

---

## 5. Serverless-ийн сул тал

- ❄️ **Cold start** — функц удаан ашиглагдаагүй бол эхний дуудалт удаан (асахад хугацаа). Хойшид хурдан.
- ⏱️ **Хугацааны хязгаар** — функц тодорхой хугацаанд (жнь: 15 мин) дуусах ёстой. Урт ажилд тохирохгүй.
- 🔄 **Stateless** — функц төлөв хадгалахгүй (Module 14-02 full-stack-ийн stateless). Өгөгдөл гадны DB/storage-д.
- 🔧 **Debug хэцүү** — тархмал, түр зуурын тул.
- 🔒 **Vendor lock-in** — provider-ийн тусгай форматтай (Module 07-01).

> ⚠️ **Cold start** нь serverless-ийн гол сул тал. Функц "унтарсан"-аас асахад хэдэн зуун миллисекунд - секунд зарцуулж болзошгүй. Байнга ашиглагддаг функц "дулаан" хэвээр (хурдан), ховор ашиглагддаг нь cold start-тай.

---

## 6. Хэзээ serverless тохирох вэ?

**Serverless тохирох:**
- ⚡ Эвентэд суурилсан, богино ажил (файл боловсруулах, мэдэгдэл).
- 📊 Хувьсамтгай, урьдчилан таамаглах боломжгүй ачаалал.
- 🔧 API endpoint (хүсэлтэд хариу).
- 💰 Цөөн/тогтмол бус хэрэглээ (хямд).

**Serverless тохирохгүй:**
- ⏱️ Урт хугацааны ажил (хязгаараас хэтрэх).
- 🔄 Байнгын, өндөр ачаалал (тогтмол сервер хямд байж болно).
- ⚡ Маш бага latency шаардлагатай (cold start асуудал).

> 🔑 Serverless нь богино/event-driven workload-д тохирч **болно**. Delivery нь at-least-once/retry байж болох тул event ID-аар idempotent болго, timeout/DLQ/alert төлөвлө. Тогтмол ачаалалд ч operational value нь cost-оос давж болох тул хэмжиж сонго.

---

## 7. Serverless ба бусад compute (нэгтгэл)

Module 07-02-ийн compute дэвшилтийг гүйцээе:

```
EC2 (VM)         — сервер бүрэн удирдана (IaaS)
ECS/EKS (контейнер) — контейнер удирдана
Lambda (serverless) — provider-managed execution, customer workload/config

← их хяналт/удирдлага      бага хяналт/удирдлага →
← control/steady-capacity preference    event/managed-elastic preference →
```

> Сонголт нь хэрэгцээгээр: тогтвортой том ачаалал → VM/контейнер; эвент/хувьсамтгай → serverless. Олон апп хосолуулдаг (гол нь сервер дээр, зарим ажил Lambda-д).

---

## 📝 Дүгнэлт

- **Serverless** — серверийг удирдахгүйгээр код ажиллуулах (сервер бий, гэхдээ provider далд удирдана).
- **FaaS** — handler-ийг event дээр provider-managed environment-д ажиллуулах; environment reuse/destruction нь implementation detail.
- Давуу: server provisioning/OS ажиллагаа багасна, usage-based pricing ба managed scaling боломжтой.
- Сул: **cold start** (асах саатал), хугацааны хязгаар, stateless, debug хэцүү, lock-in.
- Тохирол: эвент/богино ажил, хувьсамтгай ачаалал, API. Тохирохгүй: урт ажил, байнгын өндөр ачаалал.

---

## ✅ Өөрийгөө шалгах

1. "Serverless" гэдэг нь сервер байхгүй гэсэн үг үү? Тайлбарла.
2. FaaS гэж юу вэ? Функц хэрхэн ажилладаг вэ (асах/унтрах)?
3. Serverless-ийн 3 давуу талыг хэл.
4. Cold start гэж юу вэ? Яагаад сул тал вэ?
5. Serverless хэзээ тохирох, хэзээ тохирохгүй вэ?
6. Lambda нь full-stack курсын Express route-той юугаараа төстэй, ялгаатай вэ?

---

**Нэмэлт тайлбар, 2026-11-12:** [Lambda async retry](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html)-г нээв. Invocation mode/event source бүрийн retry contract өөр; hello response нь durable effect, retry/idempotency, deployment батлахгүй. [05 lab](./05-durable-event-iac-lab.md)-д local SQLite effect ба IaC state review-г шалгана.

➡️ Дараагийн хичээл: [`04-iac.md`](./04-iac.md)

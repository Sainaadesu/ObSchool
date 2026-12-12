# 11 — Production readiness ба observability

> Deploy амжилттай болсон нь “систем найдвартай ажиллана” гэсэн үг биш. Асуудлыг хурдан илрүүлэх, шалтгааныг олох, аюулгүй буцаах, өгөгдлөө сэргээх нотолгоо хэрэгтэй.

## 🎯 Зорилго

- Production readiness-ийг хэмжигдэх evidence-ээр үнэлэх
- Secret-гүй structured log болон request ID хэрэгжүүлэх
- Liveness, readiness, graceful shutdown-ийг ялгаж ашиглах
- Metrics/traces-ээр алдаа, latency, ачааллыг ажиглах
- Migration, backup/restore, rollback бүхий release төлөвлөгөө гаргах
- Dependency ба security check-ийг CI/release gate-д оруулах

---

## 1. “Deploy болсон” ба “ажиллуулахад бэлэн”

| Асуулт | Нотолгооны жишээ |
|---|---|
| Зөв build гарсан уу? | Reproducible `npm ci`, lint/typecheck/test/build pass |
| Хэрэглэгч гол ажлаа хийж чадах уу? | Smoke + critical Playwright E2E pass |
| Traffic авч чадах уу? | Readiness dependency-үүдээ шалгаад 200 буцаасан |
| Алдаа гарвал яаж олох вэ? | Request ID-тай redacted logs, metrics, trace |
| Шинэ release муу бол яах вэ? | Туршсан rollback procedure, өмнөх artifact |
| Өгөгдөл эвдэрвэл яах вэ? | Backup policy ба бодитоор хийсэн restore drill |

Production readiness бол нэг badge биш. Систем, ачаалал, өгөгдлийн үнэ цэнээс хамаарч gate-ээ дахин үнэлнэ.

---

## 2. Structured, redacted log ба request ID

Plain text `console.log("алдаа")`-г олон instance дундаас хайхад хэцүү. JSON structured log нь тогтмол талбараар хайж, хэмжих боломж өгнө.

```bash
npm install pino pino-http
```

```javascript
import { randomUUID } from "node:crypto";
import pino from "pino";
import pinoHttp from "pino-http";

const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "password",
      "token",
      "refreshToken",
    ],
    censor: "[REDACTED]",
  },
});

app.use(
  pinoHttp({
    logger,
    genReqId(_request, response) {
      const requestId = randomUUID();
      response.setHeader("X-Request-ID", requestId);
      return requestId;
    },
    customProps(request) {
      // genReqId-аар үүссэн id-г top-level searchable field болгоно.
      return { requestId: request.id };
    },
    serializers: {
      req(request) {
        return {
          id: request.id,
          method: request.method,
          path: request.url.split("?", 1)[0],
        };
      },
      res(response) {
        return { statusCode: response.statusCode };
      },
    },
  }),
);
```

Доорх нь хайхад тохиромжтой **conceptual shape**. `pino-http`-ийн default field name/response-time нь version болон serializer-аас хамаарч өөр байж болно; өөрийн logger output-оо хараад dashboard/query-гаа бодит талбарт нь тааруул.

```json
{
  "level": 30,
  "requestId": "4e49...",
  "method": "POST",
  "path": "/api/tasks",
  "statusCode": 201,
  "durationMs": 42,
  "msg": "request completed"
}
```

Дүрэм:

- Password, session cookie, token, Authorization header, бүтэн request body-г log хийхгүй.
- Redaction бол сүүлчийн хамгаалалт; эхнээс нь sensitive field-ийг serializer-д оруулахгүй байх нь илүү сайн.
- User input-ийг log message-ийн бүтэц болгож бүү ашигла; тусдаа validated field болго.
- Client-ийн дурын `X-Request-ID`-д сохроор итгэхгүй. Эхлээд өөрийн UUID үүсгээд response-д буцаа; trusted gateway-ийн ID авах бол format/length шалга.
- User-facing 500 response-д stack trace өгөхгүй; server log-д request ID-тай алдааны context хадгал.

Тестэд logger output-ийг capture хийж `password`, cookie, token утга огт байхгүй, харин request ID/status/duration байгааг assertion-аар шалга.

---

## 3. Liveness ба readiness хоёр өөр

- **Liveness** — process амьд уу? Fail бол orchestrator restart хийж болно.
- **Readiness** — шинэ traffic авахад бэлэн үү? DB unavailable, migration явж байгаа, shutdown эхэлсэн үед 503 буцааж load balancer traffic өгөхөө түр зогсооно.

```javascript
let isShuttingDown = false;

function withTimeout(promise, milliseconds) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error("health timeout")),
      milliseconds,
    );
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

app.get("/health/live", (_request, response) => {
  response.status(200).json({ status: "alive" });
});

app.get("/health/ready", async (_request, response) => {
  if (isShuttingDown) {
    return response.status(503).json({ status: "not-ready" });
  }

  try {
    await withTimeout(database.ping(), 1_000);
    return response.status(200).json({ status: "ready" });
  } catch (error) {
    logger.error({ err: error }, "readiness dependency failed");
    return response.status(503).json({ status: "not-ready" });
  }
});
```

`database.ping()` болон `logger`-ийг өөрийн DB/logger adapter-т тааруул. Public health response-д connection string, stack, dependency-ийн дотоод нэр бүү ил гарга.

> Liveness дээр DB зэрэг external dependency шалгавал DB түр унах үед бүх app instance restart хийж асуудлыг хүндрүүлж болно. Dependency-г readiness дээр богино timeout-той шалга.

---

## 4. Graceful shutdown

Deploy эсвэл scale-down үед platform ихэвчлэн `SIGTERM` илгээнэ. Шууд process kill хийвэл явж буй HTTP request, DB transaction, queue job тасарч болно.

```javascript
export function createShutdownHandler({
  server,
  markNotReady,
  waitForTrafficDrain = async () => {},
  stopAcceptingJobs,
  disconnectDatabase,
  flushObservability,
  logger,
  gracePeriodMs = 30_000,
}) {
  let shutdownPromise;

  function stopHttpServer() {
    return new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }

  async function performShutdown(signal) {
    logger.info({ signal }, "graceful shutdown started");

    const forceExit = setTimeout(() => {
      logger.error({ signal }, "graceful shutdown timed out");
      process.exit(1);
    }, gracePeriodMs);
    forceExit.unref();

    let shutdownErrors = [];

    try {
      await Promise.resolve().then(markNotReady);
    } catch (error) {
      shutdownErrors = [...shutdownErrors, error];
    }

    // Load balancer readiness=false төлвийг тараах богино хугацааг platform-д
    // тааруулна. Delay fail болсон ч доорх close алхмуудыг алгасахгүй.
    try {
      await waitForTrafficDrain();
    } catch (error) {
      shutdownErrors = [...shutdownErrors, error];
    }

    // Шинэ HTTP connection болон шинэ queue job-ийг зэрэг зогсоож, эхэлсэн
    // ажлуудыг дуусахыг хоёуланг нь хүлээнэ. Promise.resolve().then нь
    // adapter-ийн synchronous throw-г ч allSettled result болгоно.
    const drainResults = await Promise.allSettled([
      Promise.resolve().then(stopHttpServer),
      Promise.resolve().then(stopAcceptingJobs),
    ]);
    shutdownErrors = [
      ...shutdownErrors,
      ...drainResults
        .filter((result) => result.status === "rejected")
        .map((result) => result.reason),
    ];

    try {
      await disconnectDatabase();
    } catch (error) {
      shutdownErrors = [...shutdownErrors, error];
    }

    let exitCode = shutdownErrors.length > 0 ? 1 : 0;
    if (shutdownErrors.length > 0) {
      logger.error(
        { err: new AggregateError(shutdownErrors), signal },
        "graceful shutdown failed",
      );
    } else {
      logger.info({ signal }, "graceful shutdown completed");
    }

    try {
      // Pino transport + metrics/traces exporter-ийн documented flush/shutdown-ийг
      // application adapter дотор нэгтгээд энд await хийнэ.
      await flushObservability();
    } catch (flushError) {
      exitCode = 1;
      // Logger transport өөрөө fail болсон байж болох тул stderr fallback хэрэглэв.
      console.error("observability flush failed", flushError);
    } finally {
      // Алдаатай close-ийн дараа ямар нэг handle үлдвэл force deadline хүчинтэй
      // үлдэнэ. unref хийсэн тул бүх handle цэвэр хаагдсан process-ийг барихгүй.
      if (exitCode === 0) clearTimeout(forceExit);
    }

    // Clean adapter-ууд хаагдсан тул event loop өөрөө дуусна. Шууд process.exit()
    // хийвэл stdout/stderr эсвэл transport-ийн сүүлийн write тасарч болно.
    process.exitCode = exitCode;
  }

  return function shutdown(signal) {
    shutdownPromise ??= performShutdown(signal);
    return shutdownPromise;
  };
}
```

Startup composition дээр `markNotReady` нь дээрх `isShuttingDown = true`, `stopAcceptingJobs` нь queue consumer drain, `disconnectDatabase` нь DB/cache close, `flushObservability` нь **өөрийн ашигласан** Pino transport болон telemetry SDK-ийн documented lifecycle method-уудыг дуудах adapter байна. Ийм dependency injection хийснээр snippet-д нэр нь зөрсөн эсвэл огт тодорхойлоогүй global flush function үлдэхгүй.

```javascript
const delay = (milliseconds) => new Promise((resolve) => {
  setTimeout(resolve, milliseconds);
});
const shutdownDrainDelayMs = 5_000; // deploy platform дээрээ хэмжиж тохируул

const server = app.listen(config.port, () => {
  logger.info({ port: config.port }, "server started");
});

const shutdown = createShutdownHandler({
  server,
  markNotReady: () => { isShuttingDown = true; },
  waitForTrafficDrain: () => delay(shutdownDrainDelayMs),
  stopAcceptingJobs: () => workerPool.stopAcceptingAndDrain(),
  disconnectDatabase: () => database.disconnect(),
  flushObservability: () => observability.shutdown(),
  logger,
});

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
```

`delay`, `workerPool`, `observability` нь application composition root дээр тодорхойлсон adapter. `shutdownDrainDelayMs`-ийг load balancer/orchestrator readiness өөрчлөлт тараах бодит хугацаатай тааруул; `0` гэсэн no-op default-ийг таамгаар production бодлого болгож болохгүй. Queue эсвэл telemetry байхгүй жижиг апп no-op `async () => {}` dependency зориуд өгч болно. Нийт shutdown timeout нь platform-ийн termination grace period-оос богино байна. WebSocket/long-lived stream байвал шинэ connection-ийг хориглож, client-д reconnect дохио өгөөд тусдаа bounded drain/close contract нэмнэ.

Туршилт: dependency spy-гаар `not-ready → propagation delay → HTTP/job drain → DB close → telemetry flush` дарааллыг, давхар `SIGTERM` нэг л shutdown promise ажиллуулахыг unit test-ээр батал. Дараа нь урт request ажиллаж байхад `SIGTERM` өг; readiness 503 болж, явж буй request дуусаад process 0 кодоор хаагдаж буйг integration test эсвэл staging rehearsal-аар шалга. Нэг drain adapter зориуд reject хийхэд exit code 1 болж force deadline үлдэж буй negative case нэм.

---

## 5. Logs + metrics + traces

Observability-ийн гурван эх үүсвэр:

- **Logs:** яг юу болсон тухай event/context.
- **Metrics:** request rate, error rate, p50/p95/p99 latency, CPU/memory/connection saturation-ийн хугацааны тоо.
- **Traces:** нэг request service/DB/queue-аар дамжсан хугацааны холбоос.

Эхний dashboard-д:

1. Request rate ба 4xx/5xx rate.
2. Route бүрийн p95 latency.
3. DB connection/pool saturation.
4. Process CPU, memory, restart count.
5. Readiness failure болон deploy marker.

Alert бүр owner, severity, dashboard/runbook холбоос, эхний шалгах алхамтай байна. Хэт олон action-гүй alert нь хүмүүсийг дасгаж, жинхэнэ асуудлыг алгасуулдаг.

Request ID болон trace ID-г log-д хамтад нь оруулбал “энэ хэрэглэгчийн request яагаад 500 болсон?” гэдгийг instance/service дундуур холбоно.

---

## 6. Migration, deploy, rollback

Schema migration нь кодоос тусдаа failure mode. Zero/low-downtime өөрчлөлтөд **expand → migrate → contract** ашигла:

1. **Expand:** хуучин кодтой compatible шинэ nullable column/table нэм.
2. **Deploy:** кодыг хуучин ба шинэ schema-г хоёуланг ойлгодог болго.
3. **Migrate:** өгөгдлийг batch-аар backfill хийж, progress/алдааг хэмж.
4. **Switch:** read/write-аа шинэ талбар руу шилжүүлж шалга.
5. **Contract:** хуучин column-ийг дараагийн аюулгүй release-д устга.

Release checklist:

- Migration-аа production-той ойролцоо хэмжээний staging copy дээр хугацаа/lock-оор турш.
- Migration job нэг л удаа ажиллах, idempotent эсвэл resume боломжтой байна.
- Deploy өмнө backup/snapshot policy болон restore command-аа шалга.
- Шинэ immutable build artifact-ийг deploy хийгээд readiness → smoke → critical E2E → metrics шалга.
- Error/latency threshold муудвал өмнөх artifact руу code rollback хий.
- Destructive schema-г шууд down migration хийхээс зайлсхий; data loss эрсдэлтэй бол backup-аас restore эсвэл forward fix сонго.

Rollback-ийг incident гарсны дараа анх удаа уншиж болохгүй. Staging дээр улирал/том release бүрийн өмнө rehearsal хий.

---

## 7. Backup бол restore хийж чадсан үед л нотлогдоно

Тодорхой болго:

- Юуг backup хийх вэ: DB, object storage, config-ийн non-secret metadata.
- Хэр ойрхон: алдаж болох өгөгдлийн хэмжээ буюу **RPO**.
- Хэдий хугацаанд сэргээх: зөвшөөрөх тасалдал буюу **RTO**.
- Encryption, retention, access control, өөр region/account copy.
- Restore дараа row/file count, checksum, smoke test-ээр бүрэн байдлыг шалгах.

Сар бүр эсвэл эрсдэлдээ тохирсон давтамжаар isolated environment-д restore drill хийж хугацаа, алдаа, сайжруулалтаа тэмдэглэ. Backup job “success” болсон log нь restore боломжтойн баталгаа биш.

---

## 8. Dependency ба security release gate

```bash
npm ci
npm run lint
npm run typecheck
npm run test:coverage
npm run build
npm audit --audit-level=high
```

- Lockfile commit хийж, CI-д `npm ci` ашигла.
- Node active LTS болон dependency update-г тогтмол schedule-аар review хий.
- `npm audit` finding-ийг exploitability/context-оор triage хий; `npm audit fix --force`-ийг migration/test-гүй сохроор бүү ажиллуул.
- Secret scanning, dependency update bot, container/image scan-ийг repository/provider дээр идэвхжүүл.
- CI token, deploy credential-д хамгийн бага permission, environment approval, богино хугацааны credential ашигла.
- Release artifact болон dependency provenance/SBOM хэрэгтэй эсэхийг байгууллагын эрсдэлээр шийд.

Security check pass болсон ч business-logic authorization, CSRF, XSS, data exposure-г автоматаар батлахгүй. Module 07-ийн threat model болон Module 10-04/10-ийн negative test-ийг хамтад нь хэрэглэ.

---

## 9. Production-readiness evidence checklist

- [ ] Active LTS runtime, lockfile, reproducible build
- [ ] Lint, strict typecheck, unit/integration/E2E, coverage gate бүхий required CI
- [ ] Input validation, auth/authorization, CSRF болон ownership negative test
- [ ] Secret-гүй structured logs, request/trace correlation
- [ ] Liveness/readiness зөв ялгаатай, dependency timeout-той
- [ ] Graceful shutdown staging дээр туршигдсан
- [ ] Error rate, p95 latency, saturation dashboard ба action-тай alert
- [ ] Backward-compatible migration, өмнөх immutable artifact, rollback runbook
- [ ] Backup retention болон бодит restore drill-ийн огноо/үр дүн
- [ ] Deploy дараах smoke + critical E2E, owner/on-call холбоо

Checkbox бүрийн ард workflow URL, dashboard, test report, runbook, restore log зэрэг **нотолгооны холбоос** үлдээ.

---

## 📝 Дүгнэлт

- Deploy бол production readiness-ийн эхлэл, төгсгөл биш.
- Structured log нь request ID-тай, sensitive field-гүй байна.
- Liveness process-ийг; readiness traffic авах бэлэн байдлыг шалгана.
- Graceful shutdown шинэ traffic-ийг зогсоож, явж буй ажлыг дуусгаад dependency-гээ хаана.
- Logs, metrics, traces нийлж алдааны хэмжээ ба root cause-ийг ойлгуулна.
- Migration backward-compatible, release rollback боломжтой, backup restore-оор туршигдсан байна.
- CI/security scanner эрсдэлийг бууруулна; authorization болон recovery rehearsal-ийг орлохгүй.

---

## ✅ Дадлага

1. Pino structured logger, өөрийн UUID request ID, sensitive-field redaction нэм.
2. Login request-ийн log-д password/cookie/token байхгүйг автомат тестээр батал.
3. `/health/live`, DB timeout бүхий `/health/ready` endpoint нэмээд dependency down үед 503 тест бич.
4. `SIGTERM` үед readiness 503 болж, явж буй request дуусаад connection хаагдах rehearsal хий.
5. Request rate, 5xx rate, p95 latency гэсэн гурван metric бүхий dashboard төлөвлө.
6. Нэг backward-compatible schema migration-д expand → migrate → contract төлөвлөгөө бич.
7. Staging-д өмнөх artifact руу rollback, isolated DB рүү restore хийж хугацаа/үр дүнг тэмдэглэ.
8. Evidence checklist-ээ workflow, report, dashboard, runbook-ийн холбоостой бөглө.

**Хүлээн авах шалгуур:** secret log-д гараагүй; live/ready өөр failure semantics-тэй; shutdown ба rollback/restore дор хаяж staging-д бодитоор туршигдсан; CI gate болон dashboard-ийн нотолгоо хавсарсан байна.

---

## 🎉 Модуль 10 дууслаа

Чи одоо production readiness-ийг “deploy болсон” гэдгээр бус, test, observability, recovery evidence-ээр үнэлэх суурьтай. Дараагийн module-д энэ бүхнийг capstone дээр нэгтгэж, quality gate-ээр шалгана.

➡️ Дараагийн модуль: [`../11-capstone-project/README.md`](../11-capstone-project/README.md)

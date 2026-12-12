# 06 — Орчны тохиргоо (dev / test / prod)

> Нэг код development, test, staging, production орчинд ажиллаж болно. Харин database, origin, secret, log зэрэг **тохиргоо нь тусдаа** байна. Тохиргоо дутуу эсвэл буруу бол сервер traffic авахаасаа өмнө зогсох ёстой (fail closed).

## 🎯 Зорилго

- Орчин (environment) ба environment variable-ийн ялгааг ойлгох
- Development, test, production тохиргоог тусгаарлах
- Runtime schema-аар config-оо эхлэх үед нь шалгах
- Production алдаанд дотоод мэдээлэл задруулахгүй байх

---

## 1. Орчин гэж юу вэ?

- 💻 **Development** — хөгжүүлэгчийн компьютер, локал dependency.
- 🧪 **Test** — автомат тестийн тусгаарласан database, тогтмол fixture.
- 🧭 **Staging** — production-той төстэй, хэрэглэгчийн бодит өгөгдөлгүй шалгах орчин.
- 🌍 **Production** — бодит хэрэглэгчийн орчин.

Орчин бүр тусдаа database, credential, origin, log destination-тэй байна. Production secret эсвэл production database-ийг development/test-д дахин ашиглаж болохгүй.

---

## 2. Environment variable ба `.env`

Node process тохиргоог `process.env`-ээс уншина. `.env` бол локал хөгжүүлэлтэд environment variable ачаалах **нэг арга** болохоос secret manager биш.

```dotenv
# .env.example — утгагүй загвар, Git-д орно
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/task_app_dev
JWT_SECRET=replace-with-at-least-32-random-characters
JWT_ISSUER=task-api
JWT_AUDIENCE=task-web
CLIENT_ORIGIN=http://localhost:5173
LOG_LEVEL=debug
```

```gitignore
.env*
!.env.example
```

Production-д `.env.production`-ийг repository-д commit хийхгүй. Hosting platform-ийн encrypted environment/secret store-д утгаа оруулж, эрхийг хамгийн бага хүрээнд өгнө. Secret задруулсан бол файлыг устгахаас гадна credential-ийг rotate хийнэ.

> `NODE_ENV`-ийн зөвшөөрөх утга нь `development`, `test`, `production`. Үл мэдэгдэх утгыг production биш гэж таахгүй — шууд алдаа өгнө.

---

## 3. Dev ба production: хамгаалалт сулрах ёсгүй

| Тал | Development / test | Production |
|---|---|---|
| Database | Тусгаарласан локал/test DB | Production DB |
| Secret | Зөвхөн локал/test credential | Secret manager дахь production credential |
| CORS/origin | Яг заасан localhost/test origin | Яг заасан HTTPS origin |
| Error response | Debug detail зөвхөн хөгжүүлэгчид | Generic message + request ID |
| Log | Илүү дэлгэрэнгүй, гэхдээ secret redaction-тай | Structured, redaction-тай, төвлөрсөн |
| Security middleware | Helmet, validation, auth хэвээр | Helmet, validation, auth хэвээр |
| Build | Source map/hot reload байж болно | Optimized, immutable artifact |

Development гэдэг нь “CORS бүгдэд нээлттэй, validation байхгүй” гэсэн үг биш. Ижил хамгаалалтыг хадгалснаар production-only алдааг эрт барина.

```javascript
app.use(helmet());

if (config.nodeEnv === "development") {
  app.use(morgan("dev"));
}
```

---

## 4. Config-оо Zod 4-өөр fail closed шалгах

`process.env`-ийг application-ийн олон файлд тараахгүй. Нэг boundary дээр explicit object үүсгээд schema-аар шалгана.

```javascript
// src/config.js
import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  PORT: z.coerce.number().int().min(1).max(65_535),
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\//),
  JWT_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
  CLIENT_ORIGIN: z.url().refine(
    (value) => ["http:", "https:"].includes(new URL(value).protocol),
    "CLIENT_ORIGIN нь http/https URL байна",
  ),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]),
}).strict();

const rawEnvironment = Object.freeze({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_ISSUER: process.env.JWT_ISSUER,
  JWT_AUDIENCE: process.env.JWT_AUDIENCE,
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN,
  LOG_LEVEL: process.env.LOG_LEVEL,
});

const result = environmentSchema.safeParse(rawEnvironment);

if (!result.success) {
  // Field/error-оо log-д өгнө; secret-ийн бодит утгыг бүү хэвлэ.
  console.error("Invalid environment configuration", z.treeifyError(result.error));
  throw new Error("Application configuration is invalid");
}

export const config = Object.freeze({
  nodeEnv: result.data.NODE_ENV,
  port: result.data.PORT,
  mongodbUri: result.data.MONGODB_URI,
  jwtSecret: result.data.JWT_SECRET,
  jwtIssuer: result.data.JWT_ISSUER,
  jwtAudience: result.data.JWT_AUDIENCE,
  clientOrigin: result.data.CLIENT_ORIGIN,
  logLevel: result.data.LOG_LEVEL,
  cookieSecure: result.data.NODE_ENV === "production",
});
```

```javascript
import { config } from "./config.js";

await mongoose.connect(config.mongodbUri);
app.listen(config.port);
```

`|| "localhost"` зэрэг production-д санамсаргүй fallback хийхгүй. Local default хэрэгтэй бол `.env.example`-ээс `.env` үүсгэнэ. Ингэснээр буруу deploy “ажиллаж байгаа мэт” эхлэхгүй.

---

## 5. Error response: log-д detail, хэрэглэгчид аюулгүй message

```javascript
function errorHandler(error, request, response, _next) {
  if (response.headersSent) {
    return _next(error);
  }

  const candidateStatus = error?.statusCode ?? error?.status;
  const status = Number.isInteger(candidateStatus)
    && candidateStatus >= 400
    && candidateStatus < 600
    ? candidateStatus
    : 500;
  const requestId = request.id;
  const internalMessage = error instanceof Error
    ? error.message
    : "Non-Error value was thrown";
  const internalStack = error instanceof Error ? error.stack : undefined;

  request.log?.error(
    { err: error, requestId },
    "Request failed",
  );

  if (config.nodeEnv === "development") {
    return response.status(status).json({
      error: internalMessage,
      stack: internalStack,
      requestId,
    });
  }

  const publicMessage = error?.expose === true
    && error instanceof Error
    && status < 500
    ? internalMessage
    : status < 500
      ? "Хүсэлтийг боловсруулах боломжгүй байна"
      : "Серверийн дотоод алдаа гарлаа";

  return response.status(status).json({ error: publicMessage, requestId });
}
```

Production response-д stack, database error, file path, secret, raw exception message буцаахгүй. Дэлгэрэнгүй алдааг redaction-тай server log-оос `requestId`-аар хайна. `next` параметрийг Express error middleware гэж танихын тулд signature-д үлдээсэн.

---

## 6. CORS ба cookie config

Origin-ийг config-оос яг тулгана; wildcard origin + credential-ийг хамт ашиглаж болохгүй.

```javascript
app.use(cors({
  origin: config.clientOrigin,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
}));
```

Canonical production topology болон cookie-ийн `SameSite` сонголтыг дараагийн [`07-deployment.md`](./07-deployment.md)-д бүрэн холбоно.

---

## 7. Frontend дахь environment variable (Vite)

Vite-ийн `VITE_` угтвартай бүх утга browser bundle-д орж **нийтэд харагдана**.

```dotenv
# Same-origin reverse proxy ашиглах canonical тохиргоо
VITE_API_URL=/api
```

```javascript
const apiUrl = import.meta.env.VITE_API_URL;
```

API URL, feature flag зэрэг public config л оруул. Database URI, JWT secret, private API key-г `VITE_` хувьсагчид хэзээ ч бүү хий.

---

## 8. Deploy-ийн өмнөх шалгалт

- [ ] Environment бүр тусдаа database/credential-тэй.
- [ ] Config schema missing, malformed, unknown environment-ийг startup дээр reject хийдэг.
- [ ] Secret код, Git history, frontend bundle, log-д байхгүй.
- [ ] `CLIENT_ORIGIN`, JWT issuer/audience яг таарсан.
- [ ] Production cookie `Secure`; canonical same-site flow-д `SameSite=Lax`.
- [ ] Production 500 response generic message + request ID л буцаадаг.
- [ ] Build/test яг deploy хийх environment variable-ийн нэрээр pass болсон.

---

## 📝 Дүгнэлт

- Environment бүрийн database, secret, origin тусдаа.
- Development-д ч validation, auth, security middleware-ээ сулруулахгүй.
- Config-оо нэг boundary дээр Zod schema-аар шалгаж, буруу бол startup-ийг зогсооно.
- Production хэрэглэгчид дотоод exception биш generic message + request ID өгнө.
- `VITE_` утга public; secret зөвхөн backend secret store-д байна.

## ✅ Дасгал

1. `.env.example` үүсгээд бодит secret биш placeholder ашигла.
2. Дээрх config schema-г нэмж, нэг required variable-ийг хасахад process startup дээр fail болохыг шалга.
3. `NODE_ENV=stagin` typo-г reject хийх test бич.
4. Unknown exception-ийн production response raw message/stack агуулахгүйг integration test-ээр батал.
5. `CLIENT_ORIGIN`-оос өөр Origin-той credentialed request reject болохыг шалга.
6. Frontend build output-оос secret байхгүйг хайж батал.

---

➡️ Дараагийн хичээл: [`07-deployment.md`](./07-deployment.md)

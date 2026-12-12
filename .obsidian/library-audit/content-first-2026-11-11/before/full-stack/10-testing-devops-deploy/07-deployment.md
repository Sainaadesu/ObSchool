# 07 — Deploy хийх (frontend, backend, database)

> Deploy гэдэг нь URL гаргах төдий биш. Нэг шалгагдсан artifact-ийг зөв config, хамгийн бага эрх, health check, smoke test, rollback төлөвлөгөөтэйгээр ажиллуулах үйл явц.

## 🎯 Зорилго

- Frontend, backend, database-ийн deploy дарааллыг ойлгох
- HttpOnly cookie auth-д тохирох production topology сонгох
- Provider-оос үл хамаарах build/config/checklist хэрэглэх
- Deploy дараах health, readiness, smoke check хийх

> **Хугацаа мэдрэмтгий тэмдэглэл:** provider-ийн UI, command, plan, үнэ байнга өөрчлөгдөнө. Энэ хичээлийн provider жишээг 2026-08-01-ний curriculum baseline гэж үзээд, ажил эхлэхдээ сонгосон provider-ийн албан ёсны одоогийн docs, region, runtime, pricing-ийг заавал шалга.

---

## 1. Full-stack deploy-ийн хэсгүүд

1. **Database** — MongoDB/PostgreSQL managed service эсвэл өөрийн хариуцан ажиллуулах сан.
2. **Backend** — API process/container, config, migration, health/readiness.
3. **Frontend** — build хийсэн static artifact эсвэл frontend server.
4. **Edge/reverse proxy** — HTTPS, domain, `/api` routing.

Environment бүр тусдаа database, secret, domain-тэй. Staging/test-ийг production өгөгдөлтэй бүү холбо.

---

## 2. Canonical topology: browser-оос same-origin `/api`

Module 07-ийн HttpOnly session cookie нь canonical байдлаар `SameSite=Lax`, production-д `Secure` байна. Үүнийг хамгийн найдвартай ажиллуулах topology:

```text
Browser: https://app.example.com
  ├─ GET  /              → frontend
  └─ POST /api/tasks     → reverse proxy → private/backend service
```

Frontend:

```dotenv
VITE_API_URL=/api
```

```javascript
await fetch("/api/tasks", {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    "X-CSRF-Protection": "1",
  },
  body: JSON.stringify({ title: "Deploy smoke test" }),
});
```

Browser-ийн харах origin нэг учраас API request-д CORS шаардлагагүй, default platform domain-уудын cross-site cookie зөрчил гарахгүй. Reverse proxy-г frontend hosting-ийн rewrite/proxy feature, gateway, load balancer эсвэл Nginx-ээр хийж болно. Proxy нь `Host`, `X-Forwarded-Proto`, request ID-г зөв дамжуулж, backend зөвхөн trusted proxy-г итгэнэ.

> Frontend `my-app.some-host.example`, backend `my-api.other-host.example` default domain ашиглавал ижил provider биш үед ихэвчлэн **cross-site** болно. `SameSite=Lax` cookie тийм `fetch` хүсэлтэд явахгүй. URL-аа солихоос гадна cookie, CSRF, CORS topology-гоо хамтад нь шийд.

### Тусдаа origin боловч same-site хувилбар

`https://app.example.com` → `https://api.example.com` нь cross-origin боловч same-site. `SameSite=Lax` cookie ажиллаж болох ч backend exact credentialed CORS шаардана:

```javascript
app.use(cors({
  origin: config.clientOrigin, // яг "https://app.example.com"
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
}));
```

Client бүх session request-д `credentials: "include"` хэрэглэнэ. `Access-Control-Allow-Origin: *` ба credentials-ийг хамт ашиглаж болохгүй.

### Cross-site зайлшгүй бол

Өөр registrable domain хооронд cookie ашиглах нь fallback сонголт:

- cookie-г зөвхөн HTTPS дээр `SameSite=None; Secure; HttpOnly` болго;
- зөвшөөрсөн frontend origin-оо exact allowlist-аар шалгаж, `credentials: true` тохируул;
- synchronizer token эсвэл signed double-submit CSRF token үүсгэж, session-тэй холбон **сервер талд шалга**;
- state-changing request бүрт client `credentials: "include"` болон `X-CSRF-Token` илгээ;
- login/logout зэрэг endpoint-ийг ч CSRF хамгаалалтад оруул;
- browser-ийн third-party-cookie policy cross-site cookie-г хааж болохыг бодит browser-уудаар E2E шалга.

```javascript
const { csrfToken } = await fetch(`${apiUrl}/csrf-token`, {
  credentials: "include",
}).then((response) => response.json());

await fetch(`${apiUrl}/tasks`, {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    "X-CSRF-Token": csrfToken,
  },
  body: JSON.stringify({ title: "Cross-site request" }),
});
```

Custom header ганцаараа full CSRF design биш; token-ийг таах боломжгүй, session-тэй bound, server-validated байлгана. Боломжтой бол cross-site cookie-г тойрон same-origin reverse proxy/BFF рүү буц.

---

## 3. Database-ээ бэлдэх

MongoDB Atlas, managed PostgreSQL зэрэг нь боломжит жишээ; provider-оо reliability, region, backup/restore, access control, үнэ, data residency-ээр сонго.

- App ба DB-ээ боломжтой бол нэг region/private network-д байрлуул.
- Database user-д зөвхөн тухайн application database-ийн шаардлагатай эрх өг.
- Public network шаардлагатай бол тогтмол egress IP/VPC peering/private endpoint allowlist ашигла.
- Бүх IPv4 хаягийг нээсэн default rule бүү ашигла.
- TLS certificate validation-ийг унтрааж болохгүй.
- Migration хийх бол backward-compatible өөрчлөлт → deploy → cleanup дараалал баримтал.
- Backup үүссэн эсэхээс гадна staging рүү restore хийж батал.

Connection string-ийг provider-ийн secret store-д `MONGODB_URI`/`DATABASE_URL` нэрээр хадгал; log, frontend variable, repository-д бүү оруул.

---

## 4. Backend deploy

Render, Railway, Fly.io, container platform эсвэл VM нь зөвхөн сонголтын жишээ. Provider-оос үл хамаарах contract:

```text
Install command: npm ci
Quality/build:   npm run typecheck && npm test && npm run build
Start command:   npm start
Runtime:         repository-д тогтоосон Node active-LTS major
```

`npm ci` нь committed lockfile-тай яг тохирох давтагдах install хийж, lockfile зөрвөл fail болдог. `npm install`-аар deploy үеэр dependency graph-ээ санамсаргүй өөрчлөхгүй.

Backend environment-ийн жишээ:

```dotenv
NODE_ENV=production
PORT=3000
MONGODB_URI=<secret-store-value>
JWT_SECRET=<at-least-32-random-characters>
JWT_ISSUER=task-api
JWT_AUDIENCE=task-web
CLIENT_ORIGIN=https://app.example.com
LOG_LEVEL=info
```

Platform traffic-ийн port-ийг `process.env.PORT`-оос авна. Secret-ийг dashboard/CLI secret store-д оруулж, deploy log-д echo хийхгүй. Config нь [`06-environment-config.md`](./06-environment-config.md)-ийн schema-г startup дээр pass болсны дараа л listen хийнэ.

---

## 5. Frontend deploy ба immutable build

Vercel, Netlify, Cloudflare Pages, object storage + CDN зэрэг нь жишээ. Нэг CI run-д:

```bash
npm ci
npm run typecheck
npm test
npm run build
```

гарсан `dist/` artifact-ийг staging-д шалгаад **ижил artifact**-ийг production руу promote хийх нь дахин build хийхээс найдвартай. Canonical topology-д:

```dotenv
VITE_API_URL=/api
```

`VITE_` хувьсагч secret биш; build output-д шууд ордог. SPA ашиглавал unknown frontend route-ийг `index.html` рүү rewrite хийх боловч `/api/*`, health, static asset route-ийг тусад нь үлдээнэ.

---

## 6. Domain, HTTPS, cookie

Default platform domain-аар smoke test хийж болно. Production-д domain registrar-аас авсан домэйнаа DNS-ээр hosting/load balancer-т холбоод:

- HTTPS certificate issued/renewed эсэх;
- HTTP → HTTPS redirect;
- canonical hostname redirect;
- cookie дээр production-д `Secure`, canonical flow-д `SameSite=Lax`, `HttpOnly`;
- proxy-ийн forwarded header/trust тохиргоо;
- HSTS-ийг бүх subdomain HTTPS-д бэлэн болсны дараа

шалгана. Registrar болон provider сонголт хугацааны явцад өөрчлөгдөх тул vendor-specific товчлуурын нэрийг албан ёсны docs-оос хар.

---

## 7. Health, readiness ба deploy дараах smoke check

[`11-production-readiness-observability.md`](./11-production-readiness-observability.md)-ийн contract-ыг ашигла:

- `GET /health/live` — process event loop хариулж байна уу; DB query хийхгүй.
- `GET /health/ready` — app traffic авахад бэлэн үү; шаардлагатай dependency/migration state-ийг bounded timeout-тай шалгана.

Load balancer readiness endpoint-ийг ашиглан бэлэн биш instance рүү traffic бүү өг. Liveness endpoint-д гадны dependency оруулбал DB түр саатахад бүх instance restart loop-д орж болно.

Deploy бүрийн дараа environment-specific script-ээр:

1. `/health/live` → `200`;
2. `/health/ready` → `200`;
3. frontend document/static asset ачаалалт;
4. test account-аар login/session cookie;
5. нэг гол read/write урсгал ба authorization negative case;
6. шинэ release-ийн log/metrics/error rate

шалгана. Production smoke өгөгдлийг тод тэмдэглэж, idempotent cleanup-тай байлга.

---

## 8. Нийтлэг алдааг системтэй нарийсгах

| Шинж тэмдэг | Эхлээд шалгах зүйл |
|---|---|
| Config startup дээр fail | Required env-ийн нэр/format, secret injection |
| Cookie хадгалагдахгүй | HTTPS, `Secure`, `SameSite`, Domain/Path, browser policy |
| CORS/preflight fail | Exact origin, credentials, allowed method/header, proxy |
| `401` | Cookie хүсэлтэд явсан эсэх, issuer/audience, expiry |
| `403` | Authorization ownership/role; CSRF Origin/token |
| DB timeout | Network allowlist/private route, TLS, pool, region |
| Readiness fail | Dependency/migration status; server log дахь request ID |
| SPA route `404` | Frontend fallback rewrite `/api`-г дараагүй эсэх |

Таамгаар олон config зэрэг өөрчлөхгүй. Browser Network → platform log → request ID → health/readiness → database/provider metrics дарааллаар нотолгоо цуглуул.

---

## 9. Rollback бэлэн байдал

- Өмнөх ажилласан artifact/image tag-г хадгал.
- Migration backward-compatible эсэхийг deploy-оос өмнө шалга.
- Ямар metric/алдааны түвшинд rollback хийх босго тогтоо.
- Rollback command, эрхтэй хүн, database recovery алхмыг runbook-д бич.
- Rollback болон restore-ийг production incident-ээс өмнө staging-д турш.

---

## 📝 Дүгнэлт

- Canonical flow: browser нэг origin-оос frontend ба `/api`-г авч, reverse proxy backend руу дамжуулна.
- Separate default provider domain-ууд HttpOnly cookie auth-ийг cross-site болгож болох тул topology, CORS, cookie, CSRF-ийг хамтад нь шийднэ.
- Build/install давтагдахуйц: lockfile + `npm ci` + шалгагдсан immutable artifact.
- Database public access-ийг хамгийн бага хүрээнд өгч, backup-аа restore хийж батална.
- Deploy дууссан эсэхийг liveness/readiness, smoke test, metrics, rollback бэлэн байдлаар нотолно.

## ✅ Дасгал

1. `app.example.com/api/*`-г backend руу дамжуулах same-origin topology зурж, trust boundary бүрийг тэмдэглэ.
2. Staging-д тусдаа database/secret үүсгээд config schema startup дээр pass болохыг шалга.
3. `npm ci → typecheck → test → build`-ээр artifact үүсгэ.
4. Backend ба frontend-ээ deploy хийж, production-д `Secure; HttpOnly; SameSite=Lax` cookie ирснийг browser DevTools-оор шалга.
5. `/health/live`, `/health/ready` болон нэг auth + CRUD smoke flow ажиллуул.
6. Untrusted Origin, өөр хэрэглэгчийн resource, dependency unavailable гэсэн negative case-уудыг шалга.
7. Өмнөх artifact руу rollback хийж, staging backup-аас restore туршилтын нотолгоо хадгал.

---

➡️ Дараагийн хичээл: [`08-ci-cd-basics.md`](./08-ci-cd-basics.md)

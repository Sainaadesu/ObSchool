# 09 — Docker суурь (нэмэлт)

> Docker image нь runtime, dependency, compiled artifact-ийг давтагдах нэгж болгоно. Гэхдээ secret, database, host kernel/architecture, network, production operating procedure-ийг автоматаар шийдэхгүй.

## 🎯 Зорилго

- Image, container, layer ойлголтыг ялгах
- Strict TypeScript build бүхий multi-stage Dockerfile бичих
- Root бус, production dependency-тэй жижиг runtime image үүсгэх
- Compose-ийг зөвхөн локал development-д аюулгүй ашиглах
- Liveness/readiness ба port publishing-ийг зөв ойлгох

> Docker нь нэмэлт сэдэв. Ашигласан бол image build/scan/run-аа CI болон deploy evidence-д оруул.

---

## 1. Docker ямар drift-ийг багасгах вэ?

Локал ба CI/сервер дээр:

- Node major өөр;
- dependency graph өөр;
- OS package өөр;
- build artifact өөр

байж болно. Ижил image digest ажиллуулах нь энэ drift-ийг багасгана. Харин CPU architecture, kernel, volume permission, secret, external service, production traffic бодитоор өөр тул “хаана ч яг адил” гэсэн баталгаа биш.

```text
Dockerfile → build → immutable image → run → container
```

- **Dockerfile** — image бүтээх заавар.
- **Image** — read-only layer-ууд ба metadata бүхий artifact.
- **Container** — image-аас эхэлсэн process + writable layer.
- **Registry** — image tag/digest хадгалах үйлчилгээ.

Production release-д mutable tag-аас илүү шалгасан image digest-ээ тэмдэглэвэл rollback/reproduce хийхэд тодорхой.

---

## 2. Multi-stage Dockerfile

Доорх жишээ нь `src/` → `dist/` compile хийдэг Node + strict TypeScript backend-д зориулагдсан. Runtime-д source, TypeScript compiler, dev dependency орохгүй.

```dockerfile
# syntax=docker/dockerfile:1

# 2026-08-01 curriculum baseline; шинэ төсөлд active LTS-ээ шалгаж тогтоо.
FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS build
COPY tsconfig.json ./
COPY src ./src
RUN npm run typecheck && npm run build

FROM node:24-bookworm-slim AS production-dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./

USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

Төслийн runtime-д Prisma schema/migration, email template, static asset хэрэгтэй бол зөвхөн шаардлагатай path-ыг explicit `COPY --from=build` хийнэ. `COPY . .`-ээр `.env`, test artifact, source map зэрэг хэрэггүй зүйлийг runtime image-д санамсаргүй оруулахгүй.

Яагаад үе шаттай вэ?

1. **dependencies** — lockfile-аас build/test dependency суулгана.
2. **build** — strict typecheck pass болсны дараа compiled artifact гаргана.
3. **production-dependencies** — зөвхөн runtime dependency.
4. **runtime** — compiled `dist`, production `node_modules`, root бус `node` user.

`npm run build` чинь `tsc`-ийг өөрөө ажиллуулдаг бол тусдаа typecheck давхардсан байж болно; CI/Docker contract-оо нэг утгатай болгож script-ээ цэгцэл.

---

## 3. `.dockerignore`

```dockerignore
node_modules
dist
coverage
playwright-report
test-results
playwright/.auth
.env*
.git
.github
*.log
```

`.dockerignore` нь build context-д secret/хэрэггүй файл орохоос хамгаална. Гэхдээ secret өмнөх image layer эсвэл Git history-д орсон бол ignore нэмэхэд устахгүй — credential-ээ rotate хийнэ.

---

## 4. Build, run, inspect

```bash
docker build --target runtime -t task-api:local .
docker run --rm -p 127.0.0.1:3000:3000 --env-file .env task-api:local
docker ps
docker logs <container-id>
docker stop <container-id>
```

- `-p 127.0.0.1:3000:3000` host-ийн loopback 3000-ыг container 3000 руу publish хийнэ.
- `EXPOSE 3000` бол **metadata/documentation**; host port нээдэггүй. `-p` эсвэл orchestrator/service routing тусдаа хэрэгтэй.
- `.env` жишээ нь зөвхөн локал. Production-д provider/orchestrator secret store-оос inject хий; image layer, Compose file, command history-д secret бүү bake хий.

App process container дотор `0.0.0.0:${PORT}` дээр listen хийх хэрэгтэй байж болно; host талын public exposure-ийг firewall/load balancer/service шийднэ.

---

## 5. Health check

Application:

- `/health/live` — process амьд; external DB query хийхгүй.
- `/health/ready` — traffic авахад DB/migration зэрэг dependency бэлэн; timeout-тай.

Docker/Compose health check-д liveness ашиглаж болно:

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health/live').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
```

Production load balancer/orchestrator traffic routing-д readiness endpoint-ээ тусад нь тохируул. DB түр саатахад liveness fail болгон бүх replica-г restart loop-д оруулахгүй. Дэлгэрэнгүйг [`11-production-readiness-observability.md`](./11-production-readiness-observability.md)-ээс үз.

---

## 6. Docker Compose — локал development

```yaml
services:
  backend:
    build:
      context: ./backend
      target: runtime
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      NODE_ENV: development
      PORT: 3000
      MONGODB_URI: mongodb://db:27017/task_app_dev
      JWT_SECRET: ${JWT_SECRET:?set JWT_SECRET}
      JWT_ISSUER: task-api-local
      JWT_AUDIENCE: task-web-local
      CLIENT_ORIGIN: http://127.0.0.1:5173
      LOG_LEVEL: debug
    depends_on:
      db:
        condition: service_healthy

  db:
    image: mongo:8.0
    volumes:
      - mongo-data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.runCommand({ ping: 1 })"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  mongo-data:
```

Backend `mongodb://db:27017/...` гэж **Compose service name**-аар DB-д хүрнэ. DB host руу publish хийгдээгүй; локал GUI-д үнэхээр хэрэгтэй бол түр `127.0.0.1:27017:27017` bind хий.

> Энэ Mongo жишээ authentication/TLS-гүй тул **зөвхөн тусгаарласан локал development**-д хэрэглэнэ. Production Compose гэж хуулж болохгүй. Production-д managed DB/private network эсвэл auth/TLS/backup/monitoring-тай зориудын operating design шаардлагатай.

```bash
docker compose config   # interpolation ба эцсийн config шалгах
docker compose up --build
docker compose down
```

`docker compose down -v` volume дахь локал DB өгөгдлийг устгадаг тул ердийн stop командад бүү ашигла; устгах зорилго, target-оо эхлээд шалга.

---

## 7. Image security ба reproducibility

- Base image-ийн Node major төдийгүй шалгасан digest/tag-г тогтоо, update-аа тогтмол review/test хий.
- Root бус user хэрэглэ.
- Build secret-ийг `ARG`/`ENV`/layer-д бүү хадгал; шаардлагатай бол BuildKit secret mount хэрэглэ.
- Production image-д compiler/test tooling бүү оруул.
- Image scanner ажиллуулж finding-ийг exploitability-аар triage хий.
- SBOM/provenance болон registry signing хэрэгтэй эсэхийг эрсдэлээр шийд.
- Container filesystem/process privilege/capability-г platform дээр хамгийн бага болго.

Image scan pass болсон нь auth/authorization, CSRF, business logic, runtime config зөв гэсэн баталгаа биш.

---

## 📝 Дүгнэлт

- Docker image нь runtime/dependency/artifact drift-ийг багасгана; бүх environment ялгааг арилгахгүй.
- Multi-stage build strict typecheck хийж, runtime-д зөвхөн compiled artifact + production dependency үлдээнэ.
- Runtime root бус user-ээр ажиллаж, secret image-д орохгүй.
- `EXPOSE` metadata; `-p`/service/load balancer л network port publish хийнэ.
- Compose-ийн auth/TLS-гүй DB жишээ зөвхөн локал; production design биш.
- Liveness restart-д, readiness traffic routing-д өөр semantics-тэй.

## ✅ Дасгал

1. Multi-stage Dockerfile-аар strict TypeScript backend build хий.
2. Runtime image дотор `src`, dev dependency, `.env` байхгүйг inspect хий.
3. Root бус user, loopback port publish, injected local env-ээр container ажиллуул.
4. `/health/live` fail болоход health status өөрчлөгдөхийг шалга; DB down үед `/health/ready` 503 болохыг тусад нь шалга.
5. Compose-оор backend + локал Mongo асааж, DB port host/public дээр нээгдээгүйг батал.
6. Image scan хийж high finding бүрийг update/mitigation/accepted risk гэж triage хий.

---

➡️ Дараагийн хичээл: [`10-playwright-e2e.md`](./10-playwright-e2e.md)

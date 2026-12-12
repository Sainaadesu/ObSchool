# 04 — Dockerfile, image бүтээх, Docker Hub

> Бэлэн image ашиглах нэг хэрэг — өөрийн аппликейшнийг контейнержуулах өөр хэрэг. Энэ хичээлд Dockerfile-аар өөрийн image бүтээнэ.

## 🎯 Зорилго

- Dockerfile гэж юу вэ
- Image бүтээх (build)
- Layers, кэш
- Image түгээх (push)

---

## 1. Dockerfile гэж юу вэ?

**Dockerfile** бол image хэрхэн бүтээхийг заасан **текст файл** (заавруудын жагсаалт). Docker үүнийг уншиж, алхам алхмаар image угсардаг.

```
Dockerfile (заавар) → docker build → Image → docker run → Container
```

> Энэ нь "жор" (recipe) — ямар суурь дээр, ямар файл, ямар команд гэдгийг зааж, давтагдах боломжтой image бүтээнэ.

---

## 2. Жишээ — Node.js апп контейнержуулах

Full-stack курсын Node.js апп (Module 03)-ийг контейнержуулъя. Төслийн үндэст `Dockerfile`:

```dockerfile
# syntax=docker/dockerfile:1
# Production-д exact patch/digest-ийг тогтмол шинэчилдэг журмаар pin хийж болно.
FROM node:24-bookworm-slim

WORKDIR /app

# Lockfile-тай reproducible install; source өөрчлөгдөхөд dependency layer дахин хэрэггүй.
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev

# Жишээ нь plain JavaScript server; хэрэгтэй файлаа л хуул.
COPY --chown=node:node server.js ./

ENV NODE_ENV=production
USER node

# Metadata болохоос host порт нээхгүй.
EXPOSE 3000

CMD ["node", "server.js"]
```

Апп container дотор `0.0.0.0:3000` дээр listen хийх ёстой; зөвхөн `127.0.0.1` дээр listen хийвэл container гаднаас publish хийсэн порт хүрэхгүй. `package-lock.json`-ийг commit хийж, `npm ci`-г ашиглана.

**Заавар бүрийн тайлбар:**
- **`FROM`** — суурь image (бэлэн дээр тогтоно). Энд Node.js суусан image.
- **`WORKDIR`** — container доторх ажлын хавтас.
- **`COPY`** — файлыг host-аас container руу хуулах.
- **`RUN`** — build үед команд ажиллуулах (`npm ci`).
- **`USER`** — runtime process-ийг root бус хэрэглэгчээр ажиллуулах.
- **`EXPOSE`** — аппын портыг metadata хэлбэрээр баримтжуулна; publish/firewall биш.
- **`CMD`** — container эхлэхэд ажиллах гол команд.

---

## 3. Image бүтээх (build)

```bash
docker build -t myapp .
```

- `-t myapp` — image-д нэр (tag) өгөх.
- `.` — Dockerfile байгаа хавтас (одоогийн).

Дараа нь ажиллуулах:
```bash
docker run -d -p 3000:3000 myapp
```

🎉 Апп контейнерт ажиллаж байна. Тохирох CPU architecture/runtime/kernel capability-тэй орчинд image нь userspace dependency-г тогтвортой зөөвөрлөнө; runtime secret, volume, network, kernel болон resource limit орчноосоо хамаарна.

---

## 4. Layers ба кэш (чухал ойлголт)

Docker image нь **давхаргаас (layers)** бүрддэг. Dockerfile-ийн заавар бүр нэг давхарга үүсгэнэ:

```
FROM node:24-bookworm-slim → Layer 1 (суурь)
WORKDIR /app        → Layer 2
COPY package*.json  → Layer 3
RUN npm ci          → Layer 4
COPY server.js      → Layer 5
```

**Кэш (cache):** Docker нь давхарга бүрийг кэшлэнэ. Зөвхөн **өөрчлөгдсөн давхаргаас** доош дахин бүтээнэ.

> 🔑 **Яагаад dependency manifest ба lockfile-ийг эхлээд хуулдаг вэ?** Хэрэв код өөрчлөгдсөн ч тэд өөрчлөгдөөгүй бол Docker `npm ci` layer-ийг кэшээс ашиглаж болно. Хэрэв бүх кодыг эхэлж хуулбал source-ийн өөрчлөлт dependency install cache-ийг хүчингүй болгоно.

Энэ нь Dockerfile-ийг ухаалаг бичих чухал зарчим: **бага өөрчлөгддөг зүйлийг эхэнд** (суурь, хамаарал), **их өөрчлөгддөгийг сүүлд** (код).

---

## 5. .dockerignore

`.gitignore` шиг, image-д оруулахгүй файлууд (`.dockerignore`):

```
node_modules
.env*
!.env.example
.git
*.log
coverage
Dockerfile*
compose*.yaml
```

> `node_modules`-ийг оруулахгүй (`npm ci` image дотор хийнэ). Нууцтай `.env`/key/certificate-ийг build context ба image-д бүү оруул. `.dockerignore` нь өмнө commit болсон нууцыг арилгахгүй; нууц илэрвэл revoke/rotate хийнэ. Build үед secret хэрэгтэй бол BuildKit secret mount ашигла, `ARG`/`ENV` layer-д бүү хадгал.

---

## 6. Image түгээх — Docker Hub руу push

Өөрийн image-ийг бусадтай хуваалцах (эсвэл сервер дээр ашиглах):

```bash
# 1. Docker Hub-д нэвтрэх
docker login

# 2. Image-д бүрэн нэр өгөх (username/image)
docker tag myapp myusername/myapp:1.0

# 3. Docker Hub руу илгээх
docker push myusername/myapp:1.0
```

Registry public/private visibility, access token scope-оо шалга. Production deploy нь mutable tag-аас илүү CI-ийн шалгасан image digest-ийг ашиглавал яг аль artifact ажиллаж байгааг батална. Тохирох runtime-тай серверээс:
```bash
docker pull myusername/myapp:1.0
docker run -d -p 3000:3000 myusername/myapp:1.0
```

> 🔑 Image нь application userspace-ийг нэг удаа build хийгээд олон орчинд ижил artifact-аар ажиллуулахад тусална. Гэхдээ architecture, kernel capability, secret/config, network, storage ялгааг test хийх шаардлагатай; “миний компьютер дээр ажилладаг” асуудлыг бүрэн автоматаар арилгахгүй.

---

## 7. Multi-stage build (товч, дэвшилтэт)

Image-ийг жижиг болгох арга. Build хийх орчин (хүнд) ба ажиллах орчин (хөнгөн)-ийг салгана:

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm test && npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/package.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

> Multi-stage build нь эцсийн image-ийг жижиг (зөвхөн ажиллахад хэрэгтэйг агуулах) болгоно. Дэвшилтэт — одоо байгааг нь мэдэж байхад хангалттай.

---

## 📝 Дүгнэлт

- **Dockerfile** — image бүтээх заавруудын текст файл ("жор").
- Заавар: **`FROM`** (суурь), **`WORKDIR`**, **`COPY`**, **`RUN`** (build команд), **`EXPOSE`** (порт), **`CMD`** (эхлэх команд).
- **`docker build -t нэр .`** — image бүтээх. Дараа нь `docker run`.
- **Layers ба кэш:** заавар бүр давхарга. Бага өөрчлөгддөгийг эхэнд (хамаарал), их өөрчлөгддөгийг сүүлд (код) — build хурдасгана.
- **`.dockerignore`** — node_modules, .env оруулахгүй.
- **`docker push`** — registry руу түгээх; visibility, least-privilege credential, scan, provenance/digest pin-ээ шалгана.
- **Multi-stage build** — image жижиг болгох (дэвшилтэт).

---

## ✅ Өөрийгөө шалгах

1. Dockerfile гэж юу вэ?
2. Node.js апп-д энгийн Dockerfile бичиж, заавар бүрийг тайлбарла.
3. `docker build -t myapp .` командыг тайлбарла.
4. Яагаад `package.json`-ийг кодоос **өмнө** хуулдаг вэ? (layers/cache)
5. `.dockerignore`-д юу нэмэх вэ, яагаад?
6. Image-ийг бусад серверт хэрхэн ашиглах вэ (push/pull)?

---

➡️ Дараагийн хичээл: [`05-docker-compose.md`](./05-docker-compose.md)

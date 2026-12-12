# 05 — Docker Compose, олон контейнер

> Бодит апп нь олон хэсэгтэй (вэб + DB + cache). Эдгээрийг тус бүр гараар ажиллуулах төвөгтэй. Docker Compose нь олон контейнерийг нэг файлаар удирдана.

## 🎯 Зорилго

- Олон контейнерийн асуудал
- Docker Compose гэж юу вэ
- docker-compose.yml бичих
- Контейнер хооронд холбох

---

## 1. Асуудал — олон контейнер

Full-stack апп нь ихэвчлэн олон хэсэгтэй (full-stack курсын Module 11):
- 🖥️ Backend (Node.js).
- 🗄️ Database (PostgreSQL/MongoDB).
- ⚡ Cache (Redis).

Эдгээрийг тус бүр гараар `docker run` хийх нь:
- Урт, давтагдмал командууд.
- Хооронд нь холбох (сүлжээ) төвөгтэй.
- Дараалал, тохиргоо удирдахад бэрх.

Шийдэл: **Docker Compose** — бүгдийг нэг файлд тодорхойлж, нэг командаар ажиллуулна.

---

## 2. Docker Compose гэж юу вэ?

**Docker Compose** нь олон контейнер (сервис)-ийг **нэг YAML файлаар** тодорхойлж, хамт удирддаг хэрэгсэл. `docker-compose.yml` файлд бүх контейнер, тэдгээрийн тохиргоо, холболтыг бичнэ.

```
docker-compose.yml (бүх сервисийн тодорхойлолт)
        ↓ docker compose up
Бүх контейнер зэрэг асна, хооронд нь холбогдоно
```

---

## 3. docker-compose.yml жишээ

Full-stack апп (backend + DB)-ийг тодорхойлъё:

```yaml
services:
  backend:
    build: .
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      DB_HOST: db
      DB_PORT: "5432"
      DB_NAME: myapp
      DB_USER: appuser
      DB_PASSWORD_FILE: /run/secrets/db_password
      REDIS_URL: redis://redis:6379
    secrets:
      - db_password
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy

  db:
    image: postgres:18
    environment:
      POSTGRES_USER: appuser
      POSTGRES_DB: myapp
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
    volumes:
      - dbdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 20s

  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

volumes:
  dbdata:

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

`secrets/db_password.txt`-д local development-ийн random password хадгалж, `secrets/`-ийг `.gitignore`-д оруул. Backend нь `DB_PASSWORD_FILE`-ийн заасан файлыг унших хэрэгтэй. Production-д provider secret manager/orchestrator ашиглаж, secret file, state, log, image-д нууц ороогүйг шалгана.

**Нэмэлт тайлбар:** энэ нь өмнө бэлтгэсэн backend, Dockerfile, lockfile, `DB_PASSWORD_FILE` унших код шаардсан бүтцийн жишээ. YAML дангаараа бүрэн апп нийлүүлэхгүй. `POSTGRES_USER`-ээр image initialization үед үүсгэсэн хэрэглэгч superuser эрхтэй тул эндхийн `appuser` нэрийг production аппын хамгийн бага эрхтэй role гэж ойлгохгүй; жинхэнэ аппын role-ийг тусад нь хязгаарлана.

PostgreSQL18+ image-д volume mount `/var/lib/postgresql`, default өгөгдлийн дэд зам `/var/lib/postgresql/18/docker` байна. Өмнө ашигласан volume-ийн зам/tag-ийг шууд солих нь migration биш. Хоосон тусгаар volume-оос эхэлсэн, backend шаардахгүй [06 лаборатори](./06-persistence-recovery-lab.md) нь persistence ба restore-г бодитоор шалгах зориулалттай. [Official PGDATA ба POSTGRES_USER тайлбар](https://hub.docker.com/_/postgres)-ыг 2026-11-12-нд дахин тулгасан.

**Гол хэсгүүд:**
- **`services`** — контейнер бүр нэг сервис.
- **`build`** эсвэл **`image`** — Dockerfile-аас бүтээх эсвэл бэлэн image.
- **`ports`** — порт холбох (Module 03-03).
- **`environment`** — env variable (Module 07 full-stack).
- **`depends_on`** — dependency-ийн startup condition; `service_healthy` нь healthcheck амжилттай болтол хүлээнэ.
- **`volumes`** — байнгын хадгалалт (Module 03-03).

---

## 4. Контейнер хооронд холбох (чухал)

> 🔑 **Гол боломж:** Docker Compose-д контейнерууд бие биеийг **нэрээр нь** олно (автомат сүлжээ).

Дээрх жишээнд backend нь DB-тэй холбохдоо:
```
DB_HOST=db
        ↑
  "db" = DB service-ийн нэр
```

`db` гэдэг нь IP хаяг биш — Docker Compose автоматаар тэр нэрийг DB контейнерийн хаяг руу хөрвүүлнэ. Compose нь бүх сервисийг нэг дотоод сүлжээнд холбож, нэрээр нь хандах боломж олгоно.

> Энэ DNS нэр нь тухайн Compose network-ийн scope-д ажиллана. Backend container дотроос `localhost` гэдэг нь backend өөрөө болохоос DB биш. Апп `0.0.0.0` дээр listen хийх ёстой; host-д зөвхөн шаардлагатай backend портыг publish хийж, DB/Redis-ийг local/public host-д нээхгүй.

> `depends_on: condition: service_healthy` startup race-ийг багасгана, гэхдээ runtime турш DB дахин унахыг шийдэхгүй. Апп bounded retry/backoff, timeout, graceful error, reconnect болон readiness contract-той байна.

---

## 5. Docker Compose командууд

```bash
docker compose up          # бүх сервисийг асаах
docker compose up -d       # арын талд асаах
docker compose down        # container/network устгана; named volume хэвээр
docker compose ps          # ажиллаж буй сервисүүд
docker compose logs        # бүх лог
docker compose logs backend # тодорхой сервисийн лог
docker compose build       # image-уудыг дахин бүтээх
docker compose config      # merge/interpolation-ийг урьдчилан шалгах
```

`docker compose down -v` нь named volume ба DB өгөгдлийг устгаж болно. Зөв project/path, volume owner, backup-аа шалгалгүй бүү ажиллуул. `docker compose stop` нь container-ийг устгахгүй, зөвхөн зогсооно.

> 🎉 `docker compose up` нь тодорхойлсон орчныг асаана. Шинэ хүн lockfile, local secret, migration/seed зэрэг documented prerequisite-ийг бэлтгээд ижил stack ажиллуулж чадна.

---

## 6. Яагаад Docker Compose хүчтэй вэ?

- 🎯 **Нэг файл** — бүх дэд бүтэц нэг газар, баримтжуулагдсан.
- 🚀 **Нэг команд** — бүхэл орчин асаах/унтраах.
- 🔗 **Автомат холболт** — контейнерууд нэрээр холбогдоно.
- 🔄 **Давтагдах** — аль ч компьютерт ижил орчин.
- 👥 **Багт тустай** — шинэ гишүүн хурдан эхэлнэ.

> 💡 Full-stack курсын апп-аа (Module 11) Docker Compose-оор савлавал — шинэ хөгжүүлэгч PostgreSQL, Redis суулгахгүйгээр `docker compose up` гэхэд бүгд ажиллана. Хөгжүүлэлтийн орчныг стандартчилна.

---

## 7. Compose vs Production (чухал ялгаа)

> ⚠️ Docker Compose нь нэг host-ийн development/test болон зарим жижиг workload-д тохиромжтой. Production болгон Kubernetes шаардахгүй: managed container platform эсвэл VM/service manager илүү энгийн байж болно. Харин олон node scheduling, declarative rollout, autoscaling зэрэг шаардлага батлагдвал Kubernetes зэрэг orchestrator үнэл.

| | Docker Compose | Kubernetes |
|--|----------------|------------|
| Хэмжээ | Голчлон нэг host | Олон node cluster |
| Зориулалт | Development/test, зарим жижиг deploy | Orchestration шаардсан workload |
| Нийлмэл | Энгийн | Нийлмэл |

> Тиймээс Compose-оор эхэлж сурч, дараа нь Kubernetes (Module 04) руу орно.

---

## 📝 Дүгнэлт

- **Docker Compose** — олон контейнер (сервис)-ийг нэг **`docker-compose.yml`** файлаар удирдах.
- `services` дотор container бүр: `build`/`image`, шаардлагатай `ports`, config/secrets, healthcheck, dependency, volumes.
- Контейнерууд бие биеийг **нэрээр** олно (автомат сүлжээ — `db:5432`).
- Командууд: `up` (асаах), `down` (унтраах), `ps`, `logs`, `build`.
- **Нэг командаар** stack асааж болно; readiness, migration, secret, backup-ийг тусад нь төлөвлөнө.
- Compose = голчлон нэг host; Kubernetes = cluster orchestration. Production сонголтыг шаардлагаар хий.

---

## ✅ Өөрийгөө шалгах

1. Docker Compose ямар асуудал шийддэг вэ?
2. `docker-compose.yml`-ийн гол хэсгүүдийг нэрлэ (services, ports...).
3. Контейнерууд бие биеийг яаж олдог вэ? (`db:5432` жишээ)
4. `depends_on` ба `service_healthy` юу хийдэг, runtime DB failure-г яагаад бүрэн шийдэхгүй вэ?
5. `docker compose up` ба `docker compose down` юу хийдэг вэ?
6. Compose ба Kubernetes-ийн ялгаа, тус бүр хэзээ тохирох вэ?

---

## Дараагийн шалгах ажил

Энэ хэсгийн дараа дараах ажлыг хийж тайлбарлахад бэлтгэгдэнэ; уншсан нь эзэмшлийн нотолгоо болохгүй:
- ✅ Контейнер ба VM-ийн ялгаа
- ✅ Доод түвшний механизм (namespaces, cgroups)
- ✅ Docker-аар контейнер ажиллуулах (image, container, командууд)
- ✅ Dockerfile-аар өөрийн image бүтээх
- ✅ Docker Compose-аар олон контейнер удирдах

Модуль 03-ыг нэгтгэхдээ контейнер дахин үүсэхэд өгөгдөл үлдсэн эсэх, backup-аас шинэ орчинд сэргээж болох эсэхийг дараагийн лабораторид шалгана.

---

➡️ Дараагийн хичээл: [`06-persistence-recovery-lab.md`](./06-persistence-recovery-lab.md)

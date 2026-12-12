# 03 — Docker: image, container, командууд

> Onол хангалттай — одоо Docker-ийг практикт ашиглая. Image, container гэж юу вэ, үндсэн командуудыг сурна.

## 🎯 Зорилго

- Docker-ийн архитектур
- Image ба container-ийн ялгаа
- Үндсэн Docker командууд

---

## 1. Docker гэж юу вэ?

**Docker** бол контейнер (Module 03-02)-ийг бүтээх, ажиллуулах, түгээх хамгийн түгээмэл платформ. Linux-ийн namespaces/cgroups-ийг хэдхэн командаар хүртээмжтэй болгосон.

Суулгах: [docker.com](https://www.docker.com) → Docker Desktop (Windows/Mac) эсвэл Docker Engine (Linux).

```bash
docker --version   # суусан эсэхийг шалгах
docker version     # Client ба Server хэсэг хоёул гарч байгаа эсэх
```

`--version` нь зөвхөн CLI-г таньсан эсэхийг хэлнэ. `docker version`-ийн Server хэсэг pipe/daemon connection алдаатай бол контейнерийн дадлагыг түр хүлээгдсэн гэж тэмдэглэ; зөвхөн клиент суусан нь хөдөлгүүр ажиллаж байгааг батлахгүй.

---

## 2. Хоёр гол ойлголт — Image ба Container

Энэ хоёрыг андуурч болохгүй (шалгалтад чухал):

### Image — загвар (template)
**Image** бол контейнерийн immutable filesystem layers ба metadata-гийн загвар — апп болон userspace dependency-г агуулна. Host-ийн Linux kernel, runtime secret, орчин бүрийн бүх тохиргоо image-д багтах ёсгүй.

### Container — image-ийн instance
**Container** бол image-аас үүссэн, өөрийн writable layer/process/config-тэй instance. Running, paused, stopped төлөвтэй байж болно; нэг image-аас олон container үүсгэж болно.

```
Dockerfile → (build) → IMAGE → (create/run) → CONTAINER
  (заавар)              (загвар)            (running/stopped instance)
```

> 🔑 **Зүйрлэл:** Image бол "жор" (эсвэл class — программчлалын), container бол түүгээр хийсэн "хоол" (эсвэл object). Нэг жороос (image) олон хоол (container) хийж болно. (Full-stack курсын Module 10-09-тэй ижил.)

---

## 3. Docker Hub — image-ийн сан

**Docker Hub** ([hub.docker.com](https://hub.docker.com)) бол image хадгалах, хуваалцах олон нийтийн сан (registry). Бэлэн image олон бий:
- `nginx` — вэб сервер.
- `node` — Node.js орчин.
- `mongo`, `postgres` — өгөгдлийн сан.
- `ubuntu` — Linux орчин.

Эдгээрийг татаж ашиглаж болно. Гэхдээ publisher/registry-г баталгаажуулж, vulnerability scan хийж, production-д reviewed immutable digest эсвэл тодорхой version tag pin хийнэ; tag дараа нь өөр image зааж болдог.

---

## 4. Үндсэн Docker командууд

### Image татах ба харах

```bash
docker pull nginx:1.28-alpine # Сургалтын жишээнд тодорхой version tag
docker images              # суусан image-уудыг жагсаах
docker rmi nginx:1.28-alpine # Ашиглаагүй image tag устгах
```

### Container ажиллуулах

```bash
docker run nginx:1.28-alpine # nginx image-аас container үүсгэж ажиллуулах

# Илүү ашигтай тохиргоотой:
docker run -d -p 127.0.0.1:8080:80 --name myweb nginx:1.28-alpine
```

Тайлбар:
- `-d` — арын талд ажиллуулах (detached, terminal чөлөөлнө).
- `-p 127.0.0.1:8080:80` — зөвхөн local host-ийн 8080 портыг container-ийн 80-д холбох. `8080:80` гэж IP-гүй publish хийвэл олон орчинд бүх interface-д нээгдэж болно.
- `--name myweb` — container-д нэр өгөх.

Одоо `http://localhost:8080` дээр nginx ажиллана! 🎉

### Container удирдах

```bash
docker ps                  # ажиллаж буй container-ууд
docker ps -a               # бүгд (зогссон ч)
docker stop myweb          # зогсоох
docker start myweb         # дахин асаах
docker rm myweb            # устгах
docker logs myweb          # container-ийн лог харах
```

### Container дотор орох

```bash
docker exec -it myweb sh     # image-д shell байвал terminal нээх
```

- `-it` — интерактив terminal.
- Minimal image-д `bash` байхгүй байх нь түгээмэл; `sh` ч байхгүй distroless image байж болно. Тэр үед `docker logs`, `docker inspect`, metrics эсвэл тусдаа debug container ашиглана.

> Энэ нь "ажиллаж буй контейнер дотор орж" шалгахад тустай (debug).

---

## 5. Контейнерийн амьдралын мөчлөг

```
docker pull/build → IMAGE
        ↓ docker run
   CONTAINER (running)
        ↓ docker stop
   CONTAINER (stopped)
        ↓ docker start → running, эсвэл docker rm → устгах
```

> Container зогссон ч устгагдаагүй бол writable layer-тэйгээ `docker ps -a`-д харагдана. `docker rm` нь container-ийг устгах боловч named volume-ийг ердийн үед устгахгүй. `docker container prune` хийхээс өмнө `docker ps -a`-аар target-аа шалга — энэ нь бүх stopped container-ийг асуултын дагуу бөөнөөр устгана.

---

## 6. Жишээ — бодит ажиллагаа

```bash
# 1. Node.js орчин татаж, интерактив ажиллуулах
docker run --rm -it node:24-bookworm-slim sh
# (container дотор node ажиллана, тоглож үзээд exit)

# 2. PostgreSQL DB ажиллуулах (нэг мөр нь PowerShell/Bash-д адил)
# .env.docker файлыг Git-д бүү commit; дотор нь POSTGRES_PASSWORD=<local-random-value> байна.
docker run -d --name mydb --publish 127.0.0.1:5432:5432 --env-file .env.docker --mount type=volume,source=mydb-data,target=/var/lib/postgresql postgres:18

# 3. Лог шалгах
docker logs mydb

# 4. Цэвэрлэх
docker stop mydb
docker rm mydb
```

> 💡 `--env-file` нь environment variable дамжуулна. Энэ нь local development жишээ; environment variable нь inspect/process access-аас бүрэн нуугдах хамгаалалт биш. Production-д secret manager/file mount, least privilege network, TLS, backup/restore ашиглана.

---

## 7. Volumes — өгөгдөл хадгалах

> ⚠️ **Чухал:** Container-ийн writable layer нь container-тэй хамт устдаг. DB өгөгдлийг lifecycle-оос салгахын тулд **volume** ашиглана.

```bash
docker run -d --name mydb2 --env-file .env.docker --mount type=volume,source=mydata,target=/var/lib/postgresql postgres:18
```

- `-v mydata:/path` — `mydata` нэртэй volume-ийг container доторх замд холбоно. Container устсан ч өгөгдөл volume-д үлдэнэ.

**Нэмэлт тайлбар · PostgreSQL 18-ийн зам:** Official image-ийн 18+ хувилбарт default `PGDATA` нь `/var/lib/postgresql/18/docker`, named volume-ийн mount нь `/var/lib/postgresql`. 17 ба түүнээс өмнөх image-ийн `/var/lib/postgresql/data` жишээг зөвхөн tag-ийг 18 болгож хуулж болохгүй. Эдгээр командыг шинэ, хоосон сургалтын volume-д хэрэглэнэ. Өмнөх өгөгдөлтэй volume-д замыг сохроор сольж эсвэл volume устгаж “засахгүй”: эхлээд ажиллаж буй серверийн `SHOW data_directory;`, container-ийн `Mounts`, backup/restore замыг тулгана. Mount өөрчлөх нь major-version upgrade биш. [Official image-ийн PGDATA хэсэг](https://hub.docker.com/_/postgres)-ийг 2026-11-12-нд дахин нээж шалгав.

> Volume нь container солигдоход өгөгдөл хадгалж чадна. Гэхдээ **volume бол backup биш**: алдаатай delete, corruption, host/disk loss-д тусдаа versioned backup ба restore drill хэрэгтэй. `docker volume rm`/`docker compose down -v` хийхээс өмнө нэр, эзэмшигч, backup-аа шалга.

Үүнийг [06 — Өгөгдөл үлдэх ба нөөцөөс сэргээх лаборатори](./06-persistence-recovery-lab.md)-д `record → recreate → тусдаа archive → шинэ volume-д restore → агуулгыг тулгах` дарааллаар шалгана. Тэнд host-ийн 5432 портыг ашиглахгүй, тусгаар project/volume үүсгэнэ.

---

## 📝 Дүгнэлт

- **Docker** — контейнер бүтээх, ажиллуулах платформ.
- **Image** — immutable layers/metadata бүхий загвар. **Container** — image-аас үүссэн running эсвэл stopped instance. (Жор vs хоол.)
- **Docker Hub** — бэлэн image-ийн олон нийтийн сан (nginx, node, postgres...).
- Командууд: `pull` (татах), `run` (ажиллуулах), `ps` (харах), `stop/start`, `rm`, `logs`, `exec -it` (дотор орох).
- `run` тохиргоо: `-d` (арын тал), `-p` (порт), `--name`, `-e` (env), `-v` (volume).
- Container writable layer түр зуурын → lifecycle-аас салгах өгөгдөлд **volume**, disaster recovery-д тусдаа backup/restore.

---

## ✅ Өөрийгөө шалгах

1. Docker image ба container-ийн ялгаа юу вэ? (жор/хоол зүйрлэл)
2. Docker Hub гэж юу вэ?
3. `docker run -d -p 8080:80 nginx` командын хэсэг бүрийг тайлбарла.
4. Ажиллаж буй container дотор хэрхэн ордог вэ?
5. Яагаад container-ийн өгөгдөл алга болдог вэ? Яаж хадгалах вэ?
6. PostgreSQL-ийг Docker-аар ажиллуулах командыг бич (full-stack курстэй холбо).

---

➡️ Дараагийн хичээл: [`04-dockerfile-images.md`](./04-dockerfile-images.md)

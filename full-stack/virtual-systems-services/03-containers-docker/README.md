# Модуль 03 — Контейнер ба Docker

> OS-level process isolation ба packaging. Container ба VM өөр isolation/startup/resource trade-off-той; Docker нь container ecosystem-ийн өргөн хэрэглэгддэг хэрэгслийн нэг.

## Яагаад энэ модуль чухал вэ?

VM нь guest kernel/OS ажиллуулдаг; container host kernel-ийг хуваалцаж process/filesystem isolation өгдөг тул startup/resource profile өөр. Container өргөн хэрэглэгддэг ч serverless, VM, bare metal, managed PaaS мөн зөв сонголт байж болно. Энэ модуль image/container-ийн суурь trade-off-ыг заана.

> 💡 Full-stack курсын Module 10-09-д Docker-ийг товч үзсэн. Энэ модуль түүнийг **гүн** заана — доод түвшний механизм (namespaces, cgroups) хүртэл.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-containers-vs-vm.md`](./01-containers-vs-vm.md) | Контейнер гэж юу вэ, VM-ээс ялгаа |
| 02 | [`02-namespaces-cgroups.md`](./02-namespaces-cgroups.md) | Linux namespaces, cgroups (доод түвшин) |
| 03 | [`03-docker-basics.md`](./03-docker-basics.md) | Docker, image, container, командууд |
| 04 | [`04-dockerfile-images.md`](./04-dockerfile-images.md) | Dockerfile, image бүтээх, Docker Hub |
| 05 | [`05-docker-compose.md`](./05-docker-compose.md) | Docker Compose, олон контейнер |
| 06 | [`06-persistence-recovery-lab.md`](./06-persistence-recovery-lab.md) | PostgreSQL18: recreate persistence, backup ба шинэ volume-д restore |

## Энэ модулийг дуусгахад чи:

- Контейнер ба VM-ийн ялгааг гүн ойлгоно
- Контейнерийн доод түвшний механизм (namespaces, cgroups)-ыг мэдэх
- Docker-аар контейнер ажиллуулна
- Dockerfile-аар өөрийн image бүтээнэ
- Docker Compose-аар олон контейнер удирдана
- Өгөгдөл container lifecycle-оос тусдаа байгааг mount ба SQL-ээр шалгаж, тусдаа archive-аас шинэ volume-д сэргээсэн агуулгаа тулгана

06 нь нэгж/цагийн өмнөх тоонд шахах нэмэлт биш; амжилтын шалгуур биелэх хүртэл хэд хэдэн суултаар ажиллана. Docker daemon ажиллахгүй бол runtime хэсэг хүлээгдсэн хэвээр. Шалгасан хүрээ, өөрийн оролдлого ба багшийн worked example-ийг тусад нь тэмдэглэнэ.

---

➡️ Эхлэх: [`01-containers-vs-vm.md`](./01-containers-vs-vm.md)

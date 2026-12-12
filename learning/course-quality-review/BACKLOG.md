# Шаардлагатай засварын эцсийн бүртгэл

2026-11-12 · [Аудит](AUDIT.md) · [Нөхөх төлөвлөгөө](PLAN.md) · [Эцсийн шаардлага тус бүрийн шалгалт](COMPLETION_AUDIT.md)

**20 курс/модулийн шаардлагатай материал ба уялдаа бэлтгэгдсэн.** Энэ нь суралцагч тэнцсэн, бүх live орчин ажилласан гэсэн үг биш. VM/Linux/Docker/Kubernetes/Terraform/hosted CI-ийн хүлээгдсэн gate-ийг эх хичээл/тайланд ил үлдээсэн.

| Курс | Өөрчлөлт | Материал ба review |
| --- | --- | --- |
| 01:C06 | Өгөгдөл шинжлэх, статистик | [Материал](implementation/core-p2.md) · [Review](implementation/core-p2-review.json) |
| 01:C07 | Вебийн нөхөлт, JavaScript/TypeScript | [Материал](implementation/core-p2.md) · [Review](implementation/core-p2-review.json) |
| 01:C08 | Python API ба PostgreSQL | [Материал](implementation/core-security-operations.md) · [Review](implementation/core-security-operations-review.json) |
| 01:C09 | React ба системийн холбоо | [Материал](implementation/core-p2.md) · [Review](implementation/core-p2-review.json) |
| 01:C11 | Linux, deploy, CI, арчилгаа | [Материал](implementation/core-security-operations.md) · [Review](implementation/core-security-operations-review.json) |
| 01:A01 | Системийн зааг, зэрэг хүсэлт ба гүйцэтгэл | [Материал](implementation/a01.md) · [Review](implementation/a01-review.json) |
| 01:A04 | Нэгдсэн бие даасан төсөл | [Материал](implementation/a04.md) · [Review](implementation/web-fixes.json) |
| 03:WEB-01 | Модуль 01 — JavaScript-ийн бат суурь | [Материал](implementation/web-fixes.json) · [Review](implementation/web-fixes.json) |
| 03:WEB-02 | Модуль 02 — Асинхрон JavaScript | [Материал](implementation/web-fixes.json) · [Review](implementation/web-fixes.json) |
| 03:WEB-05 | Модуль 05 — Өгөгдлийн сан ба MongoDB | [Материал](implementation/web-fixes.json) · [Review](implementation/web-fixes.json) |
| 03:WEB-12 | Модуль 12 — WebSockets ба Real-time (нэмэлт гүнзгий) | [Материал](implementation/web-fixes.json) · [Review](implementation/web-fixes.json) |
| 03:WEB-13 | Модуль 13 — GraphQL (нэмэлт гүнзгий) | [Материал](implementation/web-fixes.json) · [Review](implementation/web-fixes.json) |
| 04:CLOUD-01 | Модуль 01 — Виртуалчлалын үндэс | [Материал](implementation/cloud-remaining.json) · [Review](implementation/cloud-review.json) |
| 04:CLOUD-02 | Модуль 02 — CPU, санах ой, I/O виртуалчлал | [Материал](implementation/cloud-remaining.json) · [Review](implementation/cloud-review.json) |
| 04:CLOUD-03 | Модуль 03 — Контейнер ба Docker | [Материал](../../full-stack/virtual-systems-services/03-containers-docker/06-persistence-recovery-lab.md) · [Review](implementation/cloud03-review.json) |
| 04:CLOUD-04 | Модуль 04 — Container orchestration (Kubernetes) | [Материал](implementation/cloud-remaining.json) · [Review](implementation/cloud-review.json) |
| 04:CLOUD-05 | Модуль 05 — Сүлжээ ба хадгалалтын виртуалчлал | [Материал](implementation/cloud-remaining.json) · [Review](implementation/cloud-review.json) |
| 04:CLOUD-06 | Модуль 06 — Үүлэн тооцооллын загвар | [Материал](implementation/cloud-remaining.json) · [Review](implementation/cloud-review.json) |
| 04:CLOUD-07 | Модуль 07 — Cloud практик | [Материал](implementation/cloud-remaining.json) · [Review](implementation/cloud-review.json) |
| 04:CLOUD-08 | Модуль 08 — Аюулгүй байдал, гүйцэтгэл, шалгалт | [Материал](implementation/cloud-remaining.json) · [Review](implementation/cloud-review.json) |

C07-04 нь нөхцөлт оношлогоо/нөхөлт. Батлагдсан суурийг давхар үзүүлэхгүй; шинэ entry нь шинэ learner record/session үүсгээгүй.

95 курс/модулийн аудит нь 325 хуучин эхийн өгүүлбэр бүрийн fact-check биш; яг уншсан хүрээ домэйн тайландаа бий. Нэмсэн16 бүтэн хичээл + нотлогдсон эхийн засваруудын чанар/эх/шалгалт/review/уялдааг тусад нь баталсан. 34 курсийн288 planned unit болон25 optional гүнзгийрэлийг бэлэн шинэ хичээл болгоогүй.

Одоо341 каталогийн хичээл,61 курс/модуль; үндсэнC/A зам60 нэгж,8 нэмэлт,247 суултын мөртэй. [Native Obsidian](native-verification.md), [хөндлөн уялдааны review](implementation/integration-review.md), [хадгалалтын нотолгоо](integration-verification.json) бий.

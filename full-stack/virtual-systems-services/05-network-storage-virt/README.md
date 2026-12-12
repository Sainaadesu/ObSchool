# Модуль 05 — Сүлжээ ба хадгалалтын виртуалчлал

> Виртуалчлал зөвхөн сервер биш — сүлжээ, хадгалалтыг ч хамардаг. Энэ модульд дэд бүтцийн эдгээр хэсэг хэрхэн виртуалчлагддагийг үзнэ.

## Яагаад энэ модуль чухал вэ?

Module 00-04-д сервер (VM, контейнер)-ийг виртуалчилсныг үзсэн. Гэхдээ бүрэн виртуал дэд бүтэц байгуулахын тулд **сүлжээ** (VM-үүд хэрхэн холбогдох) ба **хадгалалт** (өгөгдөл хаана байх)-ыг ч виртуалчлах хэрэгтэй. Эдгээр нь дата төв, cloud-ийн чухал хэсэг бөгөөд шалгалтад сүлжээ/хадгалалтын төрлүүдийг асуудаг.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-network-virtualization.md`](./01-network-virtualization.md) | Сүлжээний виртуалчлал, VLAN, virtual switch |
| 02 | [`02-sdn.md`](./02-sdn.md) | Software-Defined Networking (SDN) |
| 03 | [`03-storage-virtualization.md`](./03-storage-virtualization.md) | Хадгалалтын виртуалчлал, block/file/object |
| 04 | [`04-san-nas.md`](./04-san-nas.md) | SAN, NAS, cloud storage |
| 05 | [`05-network-storage-contract-lab.md`](./05-network-storage-contract-lab.md) | request/storage contract — хэрэглэх/алдаа/шалгах бүтээл |

## Энэ модулийг дуусгахад чи:

- Сүлжээ хэрхэн виртуалчлагддаг (VLAN, virtual switch)-ыг ойлгоно
- SDN гэж юу вэ, яагаад чухлыг мэдэх
- Хадгалалтын 3 төрлийг (block/file/object) ялгана
- SAN, NAS, cloud storage-ийг ойлгоно

## Хэрэглэж шалгах хүрээ

05 хичээлд request/storage contract ажлыг бодит объект/жишээ → учир → өөр кейс → шалгуураар гүйцэтгэнэ. Хугацаа/нэгжийн тоо нь агуулгын cap биш; шаардлагатай суултаа сунгана. Worked example/fixture, learner independent ажил, live runtime-ийг ялгана. Material authored нь root PROGRESS-д сурсан record биш.

---

➡️ Эхлэх: [`01-network-virtualization.md`](./01-network-virtualization.md)

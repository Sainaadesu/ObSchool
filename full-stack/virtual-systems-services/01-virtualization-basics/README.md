# Модуль 01 — Виртуалчлалын үндэс

> Курсын гол технологи. Hypervisor, виртуал машин (VM) хэрхэн ажилладаг, ямар төрөл байдгийг гүн ойлгоно.

## Яагаад энэ модуль чухал вэ?

Module 00-д "виртуалчлал гэж юу вэ" гэдгийг ерөнхийд нь үзсэн. Энэ модульд **хэрхэн ажилладгийг** нь гүн үзнэ. Hypervisor бол виртуалчлалын зүрх — үүнийг ойлгохгүйгээр cloud, контейнерийг сайн ойлгохгүй. Шалгалтад hypervisor-ийн төрөл, виртуалчлалын төрөл их асуудаг.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-vm-and-hypervisor.md`](./01-vm-and-hypervisor.md) | Виртуал машин, hypervisor гэж юу вэ |
| 02 | [`02-hypervisor-types.md`](./02-hypervisor-types.md) | Type 1 (bare-metal) vs Type 2 (hosted) |
| 03 | [`03-virtualization-types.md`](./03-virtualization-types.md) | Full, para, hardware-assisted virtualization |
| 04 | [`04-vm-lifecycle.md`](./04-vm-lifecycle.md) | VM үүсгэх, snapshot, clone, удирдах |
| 05 | [`05-isolated-snapshot-lab.md`](./05-isolated-snapshot-lab.md) | snapshot/restore/clone — хэрэглэх/алдаа/шалгах бүтээл |

## Энэ модулийг дуусгахад чи:

- Hypervisor хэрхэн VM үүсгэдгийг ойлгоно
- Type 1 ба Type 2 hypervisor-ийг ялгана
- Виртуалчлалын төрлүүдийг (full/para/hardware-assisted) мэдэх
- VM-ийн амьдралын мөчлөг (snapshot, clone)-ийг ойлгоно

## Хэрэглэж шалгах хүрээ

05 хичээлд snapshot/restore/clone ажлыг бодит объект/жишээ → учир → өөр кейс → шалгуураар гүйцэтгэнэ. Хугацаа/нэгжийн тоо нь агуулгын cap биш; шаардлагатай суултаа сунгана. Worked example/fixture, learner independent ажил, live runtime-ийг ялгана. Material authored нь root PROGRESS-д сурсан record биш.

---

➡️ Эхлэх: [`01-vm-and-hypervisor.md`](./01-vm-and-hypervisor.md)

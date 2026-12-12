# Модуль 02 — CPU, санах ой, I/O виртуалчлал

> Виртуалчлал **доод түвшинд** (hardware) хэрхэн ажилладаг вэ? Энэ модуль виртуалчлалын техникийн гүнийг үзнэ — CPU, санах ой, I/O хэрхэн хуваагддаг.

## Яагаад энэ модуль чухал вэ?

Module 01-д hypervisor "нөөц хуваарилдаг" гэж үзсэн. Гэхдээ **яаж** хуваарилдаг вэ? CPU-г олон VM яаж хуваалцдаг вэ? Санах ой яаж тусгаарлагддаг вэ? Энэ модуль эдгээр техникийн механизмыг гүн заана. Энэ нь шалгалтын онолын чухал хэсэг бөгөөд виртуалчлалыг жинхэнэ гүн ойлгуулна.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-cpu-virtualization.md`](./01-cpu-virtualization.md) | CPU виртуалчлал, protection rings |
| 02 | [`02-memory-virtualization.md`](./02-memory-virtualization.md) | Санах ойн виртуалчлал, page table, EPT |
| 03 | [`03-io-virtualization.md`](./03-io-virtualization.md) | I/O виртуалчлал, device emulation |
| 04 | [`04-live-migration.md`](./04-live-migration.md) | Live migration, нөөцийн удирдлага |
| 05 | [`05-page-device-migration-lab.md`](./05-page-device-migration-lab.md) | address/device/migration trace — хэрэглэх/алдаа/шалгах бүтээл |

## Энэ модулийг дуусгахад чи:

- CPU хэрхэн виртуалчлагддаг (protection rings, VT-x)-ыг ойлгоно
- Санах ойн виртуалчлал (shadow page table, EPT)-ыг мэдэх
- I/O виртуалчлалын аргуудыг ойлгоно
- Live migration хэрхэн ажилладгийг мэдэх

> 💡 Энэ модуль техникийн гүнтэй. Бүх нарийн ширийнийг цээжлэх шаардлагагүй — **гол ойлголт, механизмыг** ойлгоход төвлөр.

## Хэрэглэж шалгах хүрээ

05 хичээлд address/device/migration trace ажлыг бодит объект/жишээ → учир → өөр кейс → шалгуураар гүйцэтгэнэ. Хугацаа/нэгжийн тоо нь агуулгын cap биш; шаардлагатай суултаа сунгана. Worked example/fixture, learner independent ажил, live runtime-ийг ялгана. Material authored нь root PROGRESS-д сурсан record биш.

---

➡️ Эхлэх: [`01-cpu-virtualization.md`](./01-cpu-virtualization.md)

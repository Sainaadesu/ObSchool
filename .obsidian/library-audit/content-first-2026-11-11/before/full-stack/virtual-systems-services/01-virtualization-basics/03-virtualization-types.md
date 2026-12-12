# 03 — Виртуалчлалын төрлүүд (full, para, hardware-assisted)

> Hypervisor нь guest OS-ийг хэрхэн "хуурдаг" вэ гэдгээрээ хэд хэдэн арга бий. Энэ нь шалгалтын чухал онолын сэдэв.

## 🎯 Зорилго

- Full virtualization
- Paravirtualization
- Hardware-assisted virtualization
- Хоёрын ялгаа, хувьсал

---

## 1. Асуудал — яагаад өөр өөр арга вэ?

Guest OS (VM доторх Windows/Linux) нь өөрийгөө **бодит hardware дээр** байна гэж "боддог". Гэтэл үнэндээ hypervisor-ийн дор байгаа. Зарим тушаал (hardware-т шууд хандах) асуудал үүсгэдэг — hypervisor эдгээрийг **барьж зохицуулах** ёстой.

Энэ "барьж зохицуулах"-ыг хэрхэн хийдгээр виртуалчлал хэд хэдэн төрөлд хуваагдана.

---

## 2. Full Virtualization (бүрэн виртуалчлал)

**Full virtualization** нь guest OS-ийг virtualization-д зориулж өөрчлөхгүйгээр virtual hardware interface дээр ажиллуулна.

Түүхэн x86 implementation sensitive instruction-д **binary translation** ашиглаж байсан; орчин үеийн full virtualization ихэвчлэн VT-x/AMD-V hardware assistance, trap/emulate болон paravirtualized I/O driver-ийг хослуулна.

```
Guest OS (өөрчлөгдөөгүй) → hardware тушаал
        ↓
Hypervisor барьж, хөрвүүлж гүйцэтгэнэ (binary translation)
        ↓
Физик hardware
```

**Давуу тал:**
- ✅ Guest OS-ийг өөрчлөх шаардлагагүй (ямар ч OS ажиллана).

**Сул тал:**
- 🐌 Binary translation удаан (нэмэлт ажил).

> Жишээ: VMware-ийн анхны хувилбарууд. "Хуучин" арга — guest-ийг хуурахын тулд их ажил хийдэг.

---

## 3. Paravirtualization (para-виртуалчлал)

**Paravirtualization** нь guest OS-ийг **өөрчилж**, hypervisor-той шууд "хамтран ажиллах" болгоно. Guest OS нь "би виртуал орчинд байна" гэдгээ **мэддэг** болж, hypervisor-т шууд хандана (hypercall).

```
Guest OS (ӨӨРЧЛӨГДСӨН) → hypervisor-т шууд хандах (hypercall)
        ↓
Hypervisor (хөрвүүлэлт хэрэггүй, шууд)
        ↓
Физик hardware
```

**Давуу тал:**
- ⚡ **Хурдан** — binary translation хэрэггүй, шууд хамтран ажиллана.

**Сул тал:**
- 🔧 Guest OS-ийг **өөрчлөх** шаардлагатай (бүх OS дэмжихгүй — жнь: Windows-ийг өөрчлөх хэцүү).

> "Para" = "хажууд, хамт" (грек). Guest OS нь hypervisor-ийн талаар мэдээд, хамтран ажилладаг. Жишээ: Xen-ийн анхны хувилбар.

---

## 4. Hardware assistance — full/para-тай хосолж ажиллана

CPU үйлдвэрлэгчид virtualization mode/instruction нэмсэн:
- **Intel VT-x** (Intel-ийн).
- **AMD-V** (AMD-ийн).

Эдгээр нь privileged guest execution-ийг hardware-аар хянах боломж өгч, binary translation-ийн хэрэгцээг ихээхэн багасгана. Hypervisor, device emulation/PV driver, scheduler зэрэг software ажил хэвээр.

```
Guest OS (өөрчлөгдөөгүй) → hardware тушаал
        ↓
CPU (VT-x/AMD-V) шууд барьж зохицуулна (hardware түвшинд)
        ↓
Физик hardware
```

**Давуу тал:**
- ⚡ **Хурдан** (CPU өөрөө хийнэ).
- ✅ Guest OS өөрчлөх шаардлагагүй (ямар ч OS).
- 🎯 Хоёр ертөнцийн сайныг авсан (full-ийн уян хатан + para-гийн хурд).

> 🔑 Орчин үеийн server/desktop hypervisor hardware assistance ашиглах нь түгээмэл. Гэхдээ full virtualization, paravirtual hypercall/driver, hardware assistance нь mutually exclusive гурван үе биш — нэг VM-д хамт байж болно. CPU/firmware/OS support ба тохиргоог шалгана.

---

## 5. Харьцуулалт

| Ойлголт | Guest тал | Гол үүрэг | Өнөөдрийн хэрэглээ |
|---------|-----------|-----------|--------------------|
| Full virtualization | Guest kernel-ийг virtualization-д зориулж өөрчлөхгүй | Virtual hardware contract | Hardware assistance-тай түгээмэл |
| Paravirtualization | Hypercall эсвэл PV driver мэднэ | Emulation overhead багасгах | Virtio зэрэг I/O driver түгээмэл |
| Hardware assistance | CPU/firmware support | Privileged execution, memory mapping хурдасгах | Full/PV аргатай **хосолно** |

---

## 6. Хувьсал (нэгтгэл)

```
Түүхэн: binary translation болон full-kernel paravirtualization өргөн туршигдсан
        ↓ CPU virtualization support нэмэгдэв
Өнөөдөр: hardware-assisted full virtualization + PV I/O driver хослол түгээмэл
```

> Hardware assistance software hypervisor-ийг орлоогүй; privileged execution/memory mapping-ийн тодорхой ажлыг хурдасгасан. PV driver нь I/O замд хэрэгтэй хэвээр.

---

## 📝 Дүгнэлт

- Guest OS-ийн hardware тушаалыг хэрхэн зохицуулдгаар виртуалчлал төрөлжинө.
- **Full virtualization:** guest **өөрчлөхгүй**, binary translation. Удаан. Бүх OS.
- **Paravirtualization:** guest-ийг **өөрчилж** hypervisor-той хамтран ажиллуулах (hypercall). Хурдан, гэхдээ OS өөрчлөх хэрэгтэй.
- **Hardware assistance:** CPU virtualization mode/control өгнө; hypervisor software хэвээр. Өөрчлөгдөөгүй guest + PV I/O-той хосолж болно.
- Эдгээрийг mutually-exclusive “full → para → hardware” шатлал гэж цээжлэхгүй; interface ба acceleration-ийн өөр хэмжээсүүд.

---

## ✅ Өөрийгөө шалгах

1. Яагаад виртуалчлалд "хуурах/зохицуулах" механизм хэрэгтэй вэ?
2. Full virtualization хэрхэн ажилладаг вэ? Давуу/сул тал.
3. Paravirtualization-ийн гол онцлог юу вэ? (guest OS-тэй холбоотой)
4. Hardware-assisted virtualization гэж юу вэ? Intel/AMD-ийн нэр томьёо хэл.
5. Гурвыг хурдаар нь эрэмбэл.
6. Өнөөдөр аль нь стандарт болсон бэ? Яагаад?

---

➡️ Дараагийн хичээл: [`04-vm-lifecycle.md`](./04-vm-lifecycle.md)

# 02 — Hypervisor-ийн төрлүүд (Type 1 vs Type 2)

> Hypervisor хоёр үндсэн төрөлтэй. Энэ ялгаа нь шалгалтад маш түгээмэл асуудаг тул сайн ойлгох хэрэгтэй.

## 🎯 Зорилго

- Type 1 (bare-metal) hypervisor
- Type 2 (hosted) hypervisor
- Хоёрын ялгаа, хэзээ алийг ашиглах

---

## 1. Hypervisor-ийн хоёр төрөл

Hypervisor нь **хаана ажилладгаараа** хоёр төрөлд хуваагдана:

- **Type 1 — Bare-metal** (hardware дээр шууд).
- **Type 2 — Hosted** (үйлдлийн систем дээр).

Энэ ялгааг диаграмаар харах нь хамгийн ойлгомжтой.

---

## 2. Type 1 — Bare-metal Hypervisor

**Type 1 hypervisor** нь физик **hardware дээр шууд** ажиллана. Дунд нь үйлдлийн систем байхгүй — hypervisor өөрөө "үйлдлийн систем" мэт hardware-ийг шууд удирдана.

```
┌─────────────────────────────────┐
│   VM 1   │   VM 2   │   VM 3     │
├─────────────────────────────────┤
│      TYPE 1 HYPERVISOR           │ ← hardware дээр ШУУД
├─────────────────────────────────┤
│    Физик hardware (CPU/RAM)      │
└─────────────────────────────────┘
```

**Онцлог:**
- ⚡ Server workload-д зориулсан architecture; бодит performance/security нь hardware assistance, driver, scheduler, config, patch-аас хамаарна.
- 💪 Production, дата төв, cloud-д түгээмэл.
- 🏢 **Сервер зориулалттай** — олон VM, өндөр ачаалал.

**Жишээ Type 1 hypervisor:**
- **VMware ESXi** — enterprise hypervisor-ийн нэг жишээ.
- **Microsoft Hyper-V** — Windows Server-ийн.
- **KVM** — Linux-ийн (нээлттэй эх).
- **Xen** — нээлттэй эх (AWS хуучин ашигладаг байсан).

> 🔑 Cloud provider (AWS, Azure)-ууд **Type 1**-ийг ашигладаг — учир нь хурдан, тогтвортой, олон VM даах хэрэгтэй. Дата төвийн стандарт.

---

## 3. Type 2 — Hosted Hypervisor

**Type 2 hypervisor** нь аль хэдийн суусан **үйлдлийн систем (host OS) дээр** энгийн программ мэт ажиллана.

```
┌─────────────────────────────────┐
│   VM 1   │   VM 2                │
├─────────────────────────────────┤
│      TYPE 2 HYPERVISOR           │ ← программ мэт
├─────────────────────────────────┤
│   Host OS (Windows/Mac/Linux)    │ ← үйлдлийн систем
├─────────────────────────────────┤
│    Физик hardware                │
└─────────────────────────────────┘
```

**Онцлог:**
- 🐌 Host OS-ийн scheduler, driver, service-тэй нөөц хуваалцдаг тул workload/config-аас хамаарч overhead, jitter нэмэгдэж болно.
- 💻 **Хувийн компьютерт** — туршилт, хөгжүүлэлт, сурахад.
- 🎯 **Энгийн** — ердийн программ шиг суулгана.

**Жишээ Type 2 hypervisor:**
- **Oracle VirtualBox** — үнэгүй, түгээмэл (сурахад тохиромжтой).
- **VMware Workstation / Player**.
- **Parallels Desktop** — Mac дээр Windows ажиллуулах.

> 💡 Чи өөрийн компьютер дээр Linux турших гэвэл **VirtualBox** (Type 2) суулгана. Энэ нь Windows (host OS) дээр программ мэт ажиллаж, дотор нь Linux VM үүсгэнэ.

---

## 4. Харьцуулалт (шалгалтад чухал!)

| Тал | Type 1 (Bare-metal) | Type 2 (Hosted) |
|-----|---------------------|-----------------|
| Хаана ажиллах | Hardware дээр шууд | Host OS дээр |
| Дунд давхарга | Байхгүй | Host OS бий |
| Хурд/гүйцэтгэл | Server workload-д оновчлогдсон | Host OS/workload-оос хамаарна |
| Зориулалт | Сервер, дата төв, cloud | Хувийн PC, туршилт |
| Жишээ | ESXi, Hyper-V, KVM, Xen | VirtualBox, VMware Workstation |

---

## 5. Аль нь хэзээ?

**Type 1 сонго хэрэв:**
- 🏢 Production сервер, дата төв.
- ☁️ Cloud дэд бүтэц.
- 📈 Олон VM, өндөр гүйцэтгэл шаардлагатай.

**Type 2 сонго хэрэв:**
- 💻 Хувийн компьютер дээр турших, сурах.
- 🧪 Хөгжүүлэлт, нэг хоёр VM.
- 🎓 Энэ хичээлийг практикаар сурах (VirtualBox-оор)!

> 🔑 **Цээжлэх гол ялгаа:** Type 1 = hardware дээр **шууд** (сервер, хурдан). Type 2 = OS **дээр** (PC, энгийн). "1 нь доор (hardware-т ойр), 2 нь дээр (OS дээр)" гэж сана.

---

## 6. KVM — онцгой тохиолдол

**KVM (Kernel-based Virtual Machine)** нь Linux kernel-ийн virtualization module; QEMU болон Linux userspace/tooling-тэй хамт VM ажиллуулдаг. Сургалтын ангиллаар Type 1-д ихэвчлэн оруулдаг ч Type 1/2 хоёртын зураг modern architecture-ийн бүх давхаргыг төгс илэрхийлэхгүй.

> Cloud-д KVM маш түгээмэл (нээлттэй эх, үнэгүй, хүчирхэг). AWS-ийн орчин үеийн "Nitro" систем KVM суурьтай. Энэ нь нарийн деталь — гол нь Type 1/2 ялгааг ойлгох.

---

## 📝 Дүгнэлт

- Hypervisor **хаана ажилладгаараа** 2 төрөл.
- **Type 1 (Bare-metal):** server-oriented hypervisor architecture. **Сервер, cloud.** Жнь: ESXi, Hyper-V, KVM, Xen.
- **Type 2 (Hosted):** host OS **дээр** программ/tooling хэлбэрээр. **Хувийн PC, туршилт.** Жнь: VirtualBox, VMware Workstation.
- Cloud provider Type 1 ашигладаг (хурд, тогтвор).
- Цээжлэх: Type 1 = hardware-т ойр (доор), Type 2 = OS дээр.

---

## ✅ Өөрийгөө шалгах

1. Type 1 ба Type 2 hypervisor-ийн гол ялгаа юу вэ? (диаграм зурж тайлбарла)
2. Аль нь хурдан вэ, яагаад?
3. Type 1-ийн 2 жишээ, Type 2-ийн 2 жишээ нэрлэ.
4. Cloud provider аль төрлийг ашигладаг вэ? Яагаад?
5. Чи хувийн компьютер дээрээ Linux турших гэвэл аль төрлийг ашиглах вэ?
6. KVM аль төрөлд багтдаг вэ?

---

➡️ Дараагийн хичээл: [`03-virtualization-types.md`](./03-virtualization-types.md)

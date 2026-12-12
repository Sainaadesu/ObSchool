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
Guest OS (өөрчлөгдөөгүй) → virtual hardware interface
        ↓
Hypervisor → hardware assistance эсвэл software emulation/translation
        ↓
Физик hardware
```

**Давуу тал:**
- ✅ Guest kernel-ийг virtualization-д зориулж өөрчлөхгүй; architecture, firmware, device/driver support нь тохирох ёстой.

**Сул тал:**
- Түүхэн binary translation нэмэлт ажилтай; full virtualization-ийн бүх implementation-д тогтмол хурдны rank өгөхгүй.

> Түүхэн software арга ба modern hardware-assisted full virtualization-ийг нэг зүйл гэж цээжлэхгүй.

---

## 3. Paravirtualization (para-виртуалчлал)

**Paravirtualization** нь guest талын kernel interface эсвэл тодорхой device driver-ийг hypervisor-той хамтран ажиллахад зориулж хийдэг. Жишээ нь virtual network card-ийн PV driver хүсэлтээ hypervisor/backend-д зориулсан queue-д өгнө. Бүх guest kernel-ийг өөрчилдөг арга ба зөвхөн PV device driver ашиглах аргыг ялгана. Guest-ийн мэддэг interface-ээр hypervisor-т үйлчилгээ хүсэх дуудлагыг **hypercall** гэдэг; бүх PV device үйлдэл заавал нэг hypercall гэсэн үг биш.

```
Guest-ийн virtualization-aware kernel эсвэл PV device driver
        ↓
Hypercall эсвэл PV queue → hypervisor/backend шалгаж боловсруулна
        ↓
Физик hardware
```

**Давуу тал:**
- PV interface нь emulation-ийн зарим ажлыг багасгаж болно; actual performance workload/driver/backend-ээс хамаарна.

**Сул тал:**
- 🔧 Сонгосон PV interface-д тохирох guest kernel эсвэл driver хэрэгтэй; бүх OS/device хослол дэмжихгүй. PV I/O driver ашиглахын тулд бүх kernel-ийг дахин бичих шаардлагагүй.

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
- CPU нь guest execution-ийн тодорхой хяналтыг хэрэгжүүлж, software translation-ийн зарим ажлыг багасгана. Бодит хурдыг workload, VM-exit, device/backend, scheduler-аас хэмжинэ.
- Тохирсон architecture, firmware, guest OS ба device/driver support-той үед virtualization-д зориулж өөрчлөөгүй guest kernel ажиллуулж болно.
- Full virtualization ба PV I/O-той хослуулж болно; энэ нь бүх guest нийцнэ эсвэл тогтмол хурд батална гэсэн үг биш.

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
- **Full virtualization:** тохирсон guest kernel-ийг virtualization-д зориулж өөрчлөхгүй; binary translation нь түүхэн нэг implementation. Hardware assistance/PV I/O-той хосолж болно.
- **Paravirtualization:** guest kernel/interface эсвэл тодорхой I/O driver нь virtualization-aware зам хэрэглэнэ. Бүх kernel PV ба PV device driver-ийг ялгана; тогтмол speed rank биш.
- **Hardware assistance:** CPU virtualization mode/control өгнө; hypervisor software хэвээр. Өөрчлөгдөөгүй guest + PV I/O-той хосолж болно.
- Эдгээрийг mutually-exclusive “full → para → hardware” шатлал гэж цээжлэхгүй; interface ба acceleration-ийн өөр хэмжээсүүд.

---

## ✅ Өөрийгөө шалгах

1. Яагаад виртуалчлалд "хуурах/зохицуулах" механизм хэрэгтэй вэ?
2. Full virtualization хэрхэн ажилладаг вэ? Давуу/сул тал.
3. Paravirtualization-ийн гол онцлог юу вэ? (guest OS-тэй холбоотой)
4. Hardware-assisted virtualization гэж юу вэ? Intel/AMD-ийн нэр томьёо хэл.
5. Full virtualization, hardware assistance, PV I/O-г fixed speed rank болгож болохгүйг тайлбарла. Нэг guest-д тэд хэрхэн хослох вэ?
6. Орчин үеийн VM-д hardware-assisted full virtualization ба PV I/O-г яагаад хослуулж болох вэ? Guest support ба бодит workload-оос юу шалгах вэ?

---

**Нэмэлт тайлбар, 2026-11-12:** [Linux KVM API](https://docs.kernel.org/virt/kvm/api.html) ба [Oracle virtio networking](https://docs.oracle.com/en/virtualization/virtualbox/7.1/user/networkingdetails.html)-ийг нээж interface/acceleration/device-ийн ялгааг тулгав. Тоон/device замын ажил [02-ын trace lab](../02-cpu-memory-io/05-page-device-migration-lab.md)-д.

➡️ Дараагийн хичээл: [`04-vm-lifecycle.md`](./04-vm-lifecycle.md)

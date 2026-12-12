# 01 — CPU виртуалчлал, protection rings

> CPU-г олон VM хэрхэн хуваалцдаг вэ? Энэ хичээлд CPU виртуалчлалын механизм, protection ring-ийн ойлголтыг үзнэ.

## 🎯 Зорилго

- CPU-г олон VM хэрхэн хуваалцдаг
- Protection rings (хамгаалалтын цагираг)
- Виртуалчлалын "ring" асуудал ба VT-x шийдэл

---

## 1. CPU-г хэрхэн хуваалцдаг вэ?

Нэг физик CPU-г олон VM хэрхэн зэрэг ашигладаг вэ? Хариу: **цаг хуваах (time-sharing)**.

Hypervisor нь CPU-ийн цагийг VM-үүдэд **ээлжлэн** хуваарилна — нэг VM-д хэдэн миллисекунд, дараа нь нөгөөд, гэх мэт. Маш хурдан ээлжилдэг тул бүгд "зэрэг" ажиллаж буй мэт харагдана.

```
CPU цаг:  [VM1][VM2][VM3][VM1][VM2][VM3]...
          (маш хурдан ээлжилнэ — бүгд зэрэг ажиллаж буй мэт)
```

> Энэ нь үйлдлийн систем олон программыг нэг CPU дээр ажиллуулдагтай (full-stack курсын Module 02 event loop санаатай ойролцоо) төстэй — гэхдээ энд бүхэл VM-үүдийг ээлжлүүлж байна.

**Олон цөмтэй** CPU дээр хэд хэдэн vCPU зэрэг ажиллаж болно. Гэхдээ “VM бүрд 4 vCPU” нь 4 dedicated physical core гэсэн үг биш; hypervisor vCPU-үүдийг physical core/hardware thread дээр schedule хийж, overcommit хийж болно.

---

## 2. Protection Rings — хамгаалалтын цагираг

CPU нь аюулгүй байдлын үүднээс **protection ring** (хамгаалалтын цагираг) гэсэн түвшнүүдтэй. Энэ нь "хэн ямар эрхтэй" гэдгийг тодорхойлно:

```
┌───────────────────────────┐
│  Ring 3 — Аппликейшн       │  (хамгийн бага эрх)
│  ┌─────────────────────┐  │
│  │ Ring 2               │  │
│  │  ┌───────────────┐  │  │
│  │  │ Ring 1         │  │  │
│  │  │  ┌─────────┐  │  │  │
│  │  │  │ Ring 0   │  │  │  │  (хамгийн их эрх)
│  │  │  │ Kernel/OS│  │  │  │
│  │  │  └─────────┘  │  │  │
│  │  └───────────────┘  │  │
│  └─────────────────────┘  │
└───────────────────────────┘
```

- **Ring 0** — хамгийн их эрх. Үйлдлийн систем (kernel) энд ажиллана. Hardware-т шууд хүрнэ.
- **Ring 3** — хамгийн бага эрх. Энгийн аппликейшн энд. Hardware-т шууд хүрэхгүй (OS-ээр дамжина).

> 🔑 Энэ нь аюулгүй байдлын механизм: энгийн программ (Ring 3) шууд hardware-т хүрч системийг эвдэхээс сэргийлнэ. Зөвхөн итгэмжлэгдсэн OS (Ring 0) л hardware-т шууд хандана.

---

## 3. Виртуалчлалын "ring" асуудал

Энд асуудал гарна. Ердийн үед:
- OS = Ring 0 (хамгийн их эрх).

Гэвч виртуалчлалд:
- **Hypervisor** Ring 0-д байх ёстой (бүгдийг удирдана).
- Гэтэл **guest OS** ч өөрийгөө Ring 0-д байна гэж "боддог" (ердийн OS шиг).

Hardware assistance-гүй x86-ийн түүхэн асуудал нь guest-ийн зарим sensitive instruction privilege багатайгаар ажиллахад найдвартай trap хийхгүй байсан явдал. Hypervisor hardware control-оо хадгалж, guest-д Ring 0 semantics-г зөв виртуалчлах ёстой.

```
Hypervisor → Ring 0 (жинхэнэ удирдагч) байх ёстой
Guest OS   → Ring 0-д байна гэж боддог, гэхдээ байж болохгүй 🔥
```

Энэ зөрчлийг шийдэх хэд хэдэн арга гарсан (Module 02-ийн өмнөх төрлүүдтэй холбоотой).

---

## 4. Шийдлүүд (Module 01-03-тэй холбоо)

### Түүхэн software аргууд
- **Full virtualization:** trap-and-emulate боломжгүй sensitive code-ийг binary translation зэрэг аргаар rewrite/барьж, өөрчлөгдөөгүй guest ажиллуулдаг байсан.
- **Paravirtualization:** guest kernel hypercall ашиглан hypervisor-той хамтарна. Өнөөдөр hardware-assisted VM дотор ч I/O-ийн paravirtual driver түгээмэл.

### Орчин үеийн шийдэл — Hardware-assisted (VT-x/AMD-V)
Intel VT-x / AMD-V нь root/non-root virtualization mode нэмсэн. Үүнийг зарим тайлбарт **“Ring -1”** гэж зүйрлэдэг ч энэ нь албан ёсны нэмэлт ring биш; virtualization mode нь Ring 0–3-аас тусдаа ойлголт:

```
Root mode + Ring 0      → hypervisor-ийн privileged хэсэг
Non-root mode + Ring 0  → guest kernel
Non-root mode + Ring 3  → guest application
```

- Hypervisor guest execution ба ямар event VM exit үүсгэхийг control structure-аар тохируулна.
- Guest OS non-root mode дотор Ring 0-д өөрчлөгдөөгүй ажиллаж болно.
- VM entry/exit-ээр guest ба hypervisor context хооронд шилжинэ.

> 🔑 **Гол санаа:** Hardware-assisted virtualization privilege ring-ээс тусдаа virtualization mode/control нэмснээр өөрчлөгдөөгүй guest kernel-ийг хянагдсан байдлаар ажиллуулдаг. “Ring -1” бол зөвхөн mnemonic.

---

## 5. VM exit ба VM entry

Hardware-assisted virtualization-д CPU хоёр горимд ажиллана:
- **Root mode** — hypervisor-ийн privileged хэсэг ажиллана (заавал “Ring -1” гэсэн ring биш).
- **Non-root mode** (Ring 0-3) — guest VM ажиллана.

Guest зарим тусгай тушаал (hardware-т хандах) хийхэд:
```
Guest ажиллаж байна (non-root)
   ↓ тусгай тушаал хийв
VM EXIT → hypervisor руу шилжинэ (root mode) — зохицуулна
   ↓ дууссаны дараа
VM ENTRY → guest руу буцна (non-root)
```

> **VM exit/entry** нь guest-аас hypervisor руу шилжих "хаалга". Энэ шилжилт зардалтай (overhead) тул цөөн байх тусам хурдан. Орчин үеийн hypervisor үүнийг багасгахыг хичээдэг.

---

## 📝 Дүгнэлт

- CPU-г олон VM **цаг хуваах (time-sharing)**-аар хуваалцана (хурдан ээлжилнэ). Олон цөм бол үнэхээр зэрэг.
- **Protection rings:** Ring 0 (хамгийн их эрх, OS/kernel) → Ring 3 (бага эрх, апп). Аюулгүй байдлын механизм.
- **Ring асуудал:** hypervisor ба guest OS хоёулаа Ring 0 шаарддаг → зөрчил.
- Түүхэн шийдэл: binary translation/trap-and-emulate, paravirtual hypercall; орчин үеийн VM hardware assistance-тай бөгөөд PV I/O driver-тай хосолж болно.
- **Hardware-assisted (VT-x/AMD-V):** root/non-root virtualization mode нэмдэг; энэ нь rings-ээс тусдаа.
- **VM exit/entry** — guest ба hypervisor хооронд шилжих (зардалтай).

---

## ✅ Өөрийгөө шалгах

1. Нэг CPU-г олон VM хэрхэн хуваалцдаг вэ?
2. Protection ring гэж юу вэ? Ring 0 ба Ring 3-ийн ялгаа?
3. Виртуалчлалын "ring асуудал" гэж юу вэ?
4. Hardware-assisted virtualization root/non-root mode-оор асуудлыг яаж шийддэг вэ? “Ring -1” яагаад зөвхөн зүйрлэл вэ?
5. VM exit/entry гэж юу вэ?
6. Яагаад VM exit-ийг багасгах нь чухал вэ?

---

➡️ Дараагийн хичээл: [`02-memory-virtualization.md`](./02-memory-virtualization.md)

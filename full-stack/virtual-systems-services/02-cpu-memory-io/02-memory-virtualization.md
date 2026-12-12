# 02 — Санах ойн виртуалчлал

> Олон VM нэг физик RAM-ийг хэрхэн хуваалцаж, бие биедээ хүрэлгүйгээр ажилладаг вэ? Энэ хичээлд санах ойн виртуалчлалыг үзнэ.

## 🎯 Зорилго

- Виртуал санах ойн суурь (page table)
- Виртуалчлал дахь санах ойн "давхар хөрвүүлэлт" асуудал
- Shadow page table ба EPT/NPT

---

## 1. Суурь — виртуал санах ой (OS түвшинд)

Эхлээд ердийн (виртуалчлалгүй) санах ойг сэргээе. Үйлдлийн систем нь програм бүрд **виртуал хаягийн зай** өгдөг — програм өөрийн тусдаа санах ойтой мэт боддог.

- **Virtual address** — программын "харж буй" хаяг.
- **Physical address** — RAM дахь бодит хаяг.
- **Page table** — виртуал → физик хаягийг хөрвүүлэх "хүснэгт".

```
Программ:  virtual address
              ↓ page table (OS удирддаг)
RAM:       physical address
```

> Энэ нь програмуудыг тусгаарлаж, аюулгүй болгодог OS-ийн механизм. Виртуалчлалд энэ **хоёр давхар** болж нийлмэлждэг.

---

## 2. Асуудал — давхар хөрвүүлэлт

Виртуалчлалд хоёр түвшин гарна:

1. **Guest OS** — guest virtual → guest physical (guest өөрийн page table).
2. **Hypervisor** — guest physical → бодит host physical (учир нь guest-ийн "физик" хаяг ч үнэндээ виртуал!).

```
Guest программ:  guest virtual address
                    ↓ guest OS page table
                 guest "physical" address  (үнэндээ бодит биш!)
                    ↓ hypervisor хөрвүүлнэ
                 host physical address  (бодит RAM)
```

> 🔑 Guest-ийн “physical” address-ийг host/machine physical address руу дахин map хийнэ. Nested walk нь нэмэлт cost үүсгэж болох ч TLB болон hardware page-walk cache олон access-ийг хурдасгана; “үргэлж хоёр дахин удаан” гэж ойлгохгүй.

---

## 3. Шийдэл 1 — Shadow Page Table (software)

Хуучин арга. Hypervisor нь guest virtual → host physical-ийг **шууд** хөрвүүлдэг "сүүдэр хүснэгт" (shadow page table) хадгална. Хоёр алхмыг нэг болгож богиносгоно.

```
Guest virtual address
   ↓ SHADOW page table (hypervisor удирддаг, шууд)
Host physical address
```

**Сул тал:**
- 🔧 Hypervisor нь guest-ийн page table өөрчлөгдөх бүрд shadow-г шинэчлэх ёстой — их ажил (overhead).
- 🐌 Удаан, нийлмэл.

> Shadow page table нь software-аар асуудлыг шийдсэн ч их зардалтай байсан. Тийм болохоор CPU-д hardware шийдэл нэмэгдсэн (дараагийн хэсэг).

---

## 4. Шийдэл 2 — EPT / NPT (hardware-assisted)

Орчин үеийн стандарт. CPU үйлдвэрлэгчид санах ойн хоёр давхар хөрвүүлэлтийг **hardware түвшинд** хийх боломж нэмсэн:
- **Intel: EPT** (Extended Page Tables).
- **AMD: NPT** (Nested Page Tables) эсвэл RVI.

Эдгээр нь хоёр давхар page table-ийг **CPU өөрөө** хөрвүүлдэг — hypervisor гараар хийх шаардлагагүй:

```
Guest virtual → (guest page table) → guest physical
                                          ↓ EPT/NPT (CPU hardware)
                                     host physical
```

**Давуу тал:**
- ⚡ Shadow page table synchronization-ийг ихээхэн багасгана; nested walk/TLB miss overhead бүрэн алга болохгүй.
- ✅ Hypervisor-ийн ажил багасна.

> 🔑 EPT/NPT нь nested address translation-ийг hardware-аар дэмждэг. Supported modern CPU/hypervisor ихэвчлэн ашигладаг ч exact feature/config-ийг platform-аас шалгана.

---

## 5. Санах ойн оновчлол (memory optimization)

Hypervisor нь санах ойг үр ашигтай ашиглах хэд хэдэн арга хэрэглэдэг:

### Memory overcommit
Физик RAM-аас илүү амлах (Module 00-02-ийн over-provisioning санах ойд). VM-үүд бүх RAM-аа зэрэг ашигладаггүй тул боломжтой.

Хэт overcommit нь ballooning/swapping/OOM, severe latency үүсгэж болно. Reservation/limit, headroom, memory pressure/balloon metric, failure policy-г хянана.

### Ballooning
VM доторх "balloon" драйвер нь ашиглагдахгүй байгаа RAM-ийг hypervisor руу "буцаах" механизм. Нэг VM-ийн сул RAM-ийг өөр VM-д өгнө.

### Page sharing (deduplication)
Олон VM ижил агуулгатай санах ойн хуудастай бол (жнь: ижил OS файл), нэг хувийг л хадгалж хуваалцана (зай хэмнэнэ).

Dedup нь CPU cost ба cross-tenant side-channel эрсдэлтэй тул platform/config-аас хамаарч disabled эсвэл хязгаарлагдсан байж болно; universal default биш.

### Swapping
RAM хүрэлцэхгүй бол зарим хуудсыг дискэнд (удаан) түр хадгална.

Hypervisor swap нь VM latency-г огцом өсгөж болох тул “оновчлол” гэхээсээ memory pressure-ийн сүүлчийн арга гэж үзэж, alert/capacity plan-тай байна.

> Эдгээр нь дата төв/cloud-д санах ойг бүр үр ашигтай болгоно. Гол санаа: VM-үүд бүх нөөцөө зэрэг ашигладаггүй тул ухаалаг хуваарилж болно.

---

## 📝 Дүгнэлт

- **Виртуал санах ой (суурь):** virtual → physical хөрвүүлэлт, **page table** ашиглана (OS).
- **Виртуалчлал дахь асуудал:** хоёр давхар хөрвүүлэлт (guest OS + hypervisor) — нийлмэл, удаан.
- **Shadow page table** (software) — guest virtual → host physical шууд хөрвүүлэх. Их overhead.
- **EPT/NPT** (hardware, Intel/AMD) — CPU өөрөө хоёр давхар хөрвүүлнэ. Хурдан. **Орчин үеийн стандарт.**
- Оновчлол: **overcommit** (илүү амлах), **ballooning** (сул RAM буцаах), **page sharing** (ижлийг хуваалцах), **swapping** (дискэнд).

---

## ✅ Өөрийгөө шалгах

1. Page table гэж юу вэ? (виртуал санах ойн суурь)
2. Виртуалчлалд яагаад "давхар хөрвүүлэлт" гардаг вэ?
3. Shadow page table хэрхэн ажилладаг вэ? Сул тал юу вэ?
4. EPT/NPT гэж юу вэ? Shadow-аас юугаараа дээр вэ?
5. Memory ballooning гэж юу вэ?
6. Page sharing (deduplication) яаж зай хэмнэдэг вэ?

---

➡️ Дараагийн хичээл: [`03-io-virtualization.md`](./03-io-virtualization.md)

# 05 — Тусгаар VM-ийн snapshot, restore ба clone-ийг шалгах

**Нэмэлт тайлбар · 2026-11-12.** Өмнөх дөрвөн хичээлийн нэр томьёог нэг машины төлөвөөр шалгана. Энэ нь malware турших ажил биш; энгийн текст файл л өөрчилнө.

## Зорилго

`notes.txt` дотор `draft` гэж бичсэн сургалтын машин байна гэж бодъё. Snapshot авсны дараа `published` болгож өөрчилбөл restore хийхэд аль бичлэг үлдэх вэ? Host дээр тусад нь хадгалсан тайлан буцах уу? Энэ хоёр асуултыг урьдчилан таамаглаад ажиглалтаар ялгана.

Төгсгөх бүтээл нь төлөв бүрийн файл/тохиргоо/санах ой/гадаад өгөгдлийг ялгасан хүснэгт, clone-ийн хамаарлын зураг, сэргээх нотолгоо. Хугацаа дууссанаар тэнцэхгүй. Хэрэгтэй бол суултаа сунгана.

## 1. Юуг буцааж байна вэ?

VM-ийн виртуал диск нь guest OS-ийн файлыг агуулна. Snapshot нь тэр дискний тухайн агшны төлөвт буцах холбоос, машины тохиргоог хадгална. Ажиллаж буй VM-ийн snapshot санах ойн төлөв агуулж болох ч **унтраасан VM-ийн snapshot-д ажиллаж буй процессын RAM байхгүй**. Бид эхний ажилд guest-ийг хэвийн унтрааж дискний үр дүнг тодорхой болгоно.

Host-ийн `report.md`, сүлжээн дэх DB, shared folder-ийн файл нь guest-ийн ердийн snapshot-д хамт цаг хугацаагаар буцахгүй. DB дотор гүйлгээ хагас явагдаж байхад RAM/дискний агшин авах нь application-consistent backup гэдгийг дангаараа батлахгүй. Guest quiesce эсвэл DB-ийн өөрийн backup/restore contract хэрэгтэй.

Full clone өөрийн дискний гинжтэй бие даасан хуулбар; linked clone нь эхийн snapshot/дискнээс хамаарна. Хоёр clone-ийг ижил сүлжээнд зэрэг асаахад hostname, static IP, application identity зөрчилдөж болно. Диск хуулсан нь шинэ зөв identity үүссэн баталгаа биш.

## 2. Орчны хоёр зам ба аюулгүй зааг

**А зам — доорх загвар.** Node.js байгаа бол бодит VM шаардахгүйгээр оролт→өөрчлөлт→restore-ийн дүрмийг ажиллуулна. Энэ бол ил тод хялбаршуулсан **fixture** буюу зориуд бэлтгэсэн туршилтын төлөв; hypervisor, differencing disk, RAM capture-ийг хэрэгжүүлээгүй.

**Б зам — өмнө нь суулгасан hypervisor ба өөрийн хаяж болох Linux VM.** Тийм орчин байхгүй бол А замаа хийж, Б замыг `runtime_pending` гэж үлдээнэ. Энэ хичээлээр VirtualBox/Hyper-V суулгах, Windows feature асаах, үндсэн VM-ийг reset хийхгүй.

Б замд эх VM-ээ хэвийн унтрааж, **full clone** үүсгээд `cloud01-lab-<өөрийн-тэмдэг>` гэж шинэ нэр өг. VM folder-ийн absolute path, эхийн UUID, clone-ийн UUID-г тайландаа бич. Эх VM дээр snapshot/restore хийхгүй. Clone-ийн shared clipboard, drag/drop, shared folders, USB passthrough-ийг унтраа; network adapter-ийг **Not attached** болго. Ажилд интернет хэрэггүй. Тусгаарлалт эрсдэлийг бууруулдаг; hypervisor/host vulnerability, host disk failure, нөөцийн өрсөлдөөн, буруу network/share тохиргоог арилгадаггүй.

## 3. Багшийн ажилласан загвар

Шинэ `practice/cloud01-<өөрийн-тэмдэг>/snapshot-model.mjs` файлд хадгалаад `node snapshot-model.mjs` ажиллуул. Энэ код диск/VM-д бичихгүй; `assert` зөрвөл алдаагаар зогсоно.

```javascript
import assert from 'node:assert/strict';

const before = {
  power: 'off', settings: { ramMiB: 1024, network: 'none' },
  disk: { 'notes.txt': 'draft' }, memory: null,
};
const snapshot = structuredClone(before);
const changed = {
  ...before, settings: { ...before.settings, ramMiB: 1536 },
  disk: { ...before.disk, 'notes.txt': 'published', 'later.txt': 'new' },
};
const hostReport = { text: 'snapshot experiment completed' };
const restored = structuredClone(snapshot);
assert.equal(changed.disk['notes.txt'], 'published');
assert.equal(restored.disk['notes.txt'], 'draft');
assert.equal(restored.disk['later.txt'], undefined);
assert.equal(restored.settings.ramMiB, 1024);
assert.equal(restored.memory, null);
assert.equal(hostReport.text, 'snapshot experiment completed');

const linkedClone = { parentSnapshot: 'S1', ownChanges: { 'notes.txt': 'linked' } };
const fullClone = { parentSnapshot: null, disk: structuredClone(snapshot.disk) };
const canResolve = (clone, availableParents) =>
  clone.parentSnapshot === null || availableParents.includes(clone.parentSnapshot);
assert.equal(canResolve(linkedClone, []), false);
assert.equal(canResolve(fullClone, []), true);
console.log('PASS: disk/settings restored; external report unchanged; clone dependency checked');
```

Энд `snapshot` нь `before`-ийн тусдаа хуулбар. Дараах `changed` нь өмнөх объектыг засахгүй, шинэ төлөв үүсгэнэ. `restored` шинэ файлыг мартдаг нь snapshot-оос **хойш** хийсэн ажил алдагдахыг харуулна. Host report өөр объект тул guest restore-д ороогүй. Бодит hypervisor яг ийм JSON хадгалдаг гэсэн үг биш.

Багшийн хүлээгдэх хүснэгт:

| Ажиглах зүйл | Snapshot S1 | Өөрчилсний дараа | Restore S1 |
| --- | --- | --- | --- |
| notes.txt | draft | published | draft |
| later.txt | байхгүй | new | байхгүй |
| RAM тохиргоо | 1024 MiB | 1536 MiB | 1024 MiB |
| Guest процессын RAM | off, байхгүй | off | off, байхгүй |
| Host report.md | snapshot-аас гадна | шинэ тайлан | шинэ тайлан хэвээр |

## 4. Бодит VM дээр чиглүүлсэн ажил

Зөвхөн Б замын тусгаар clone-д дараахыг хийнэ. GUI-ийн нэр version-оор өөр байж болох тул орчны version, бодит үйлдлээ тэмдэглэ.

1. Guest-ээ асаагаад өөрийн home дотор шинэ `cloud01-lab` хавтас үүсгэ. Доорх Bash команд **guest terminal-д** ажиллана; host terminal-д биш.

```bash
mkdir -p "$HOME/cloud01-lab"
printf 'draft\n' > "$HOME/cloud01-lab/notes.txt"
cat "$HOME/cloud01-lab/notes.txt"
sha256sum "$HOME/cloud01-lab/notes.txt"
sync
```

2. Guest-ийг OS-ийн shutdown-аар унтраа. Hypervisor дээр зөв clone `Powered off` болсныг шалгаад `S1-draft` snapshot ав. Snapshot-ийн UUID/цаг, disk mode, RAM/network тохиргоог тэмдэглэ. VirtualBox-ийн **Snapshots → Take** хэрэглэж болно. `Delete snapshot` нь restore биш.
3. Clone-ийг асааж `notes.txt`-ийг `published` болгож, `later.txt` үүсгэ. Хоёулангийн агуулга/хэшийг хадгал. Host-ийн тусдаа `report.md`-д `after S1` бич.
4. Guest-ийг хэвийн унтраа. Одоогийн ажлаа алдахыг зөвшөөрөх **энэ clone-д л** `Restore S1-draft` хий. Clone-оо асааж `cat`, `sha256sum`, `ls`-ээр хүснэгтийн таамагтай тулга. Host report-оо мөн унш.
5. RAM тохиргооны restore-г шалгах бол clone off үед S1-ийн дараа 1024→1536 MiB өөрчилсөн байж болно. Host-д зай хүрэхгүй бол RAM нэмэхгүй, энэ мөрийг `not_run` гэж тэмдэглэ. Shared folder/external DB-ийг snapshot-д хамруулсан мэт дүгнэхгүй.

CLI хэрэглэгчдэд, **өмнө нь шалгасан clone-ийн нэрийг** `$cloudVmName`-д өгсний дараах read-only команд:

```powershell
VBoxManage showvminfo $cloudVmName --machinereadable
VBoxManage snapshot $cloudVmName list --details
```

Ажиллуулах `take/restore` командыг GUI-гээс гадна хэрэглэх бол `VBoxManage help snapshot`-ийг тухайн installed version-д эхэлж унш. Хуучин VM-ийн нэрийг тааж `restorecurrent` ажиллуулахгүй. Snapshot chain файлыг Explorer-оос гараар устгахгүй.

## 5. Дадлага ба өөрийгөө шалгах — шинэ нөхцөл

Багшийн `notes.txt`-ийг давтахгүй. Өөрийн clone эсвэл fixture-д **хоёр snapshot-ийн салаа** үүсгэ: S1-д тохиргоо `mode=test`, S2-д `mode=review`; S1 рүү буцаж `mode=experiment` гэсэн шинэ S3 үүсгэнэ. Гадаад объектын `receipt-42` бичлэгийг S2-оос хойш илгээсэн гэж тусад нь тэмдэглэ.

Шийдээгүй ажил:

- S3-аас S2 руу restore хийхэд guest файл, guest RAM, гадаад receipt, host report-ийн юу өөрчлөгдөхийг **ажиллуулахаас өмнө** хүснэгтээр таамагла.
- S2-оос full clone ба linked clone үүсгэсэн dependency diagram зур. Эх диск байхгүй болсон гэх нөхцөлд аль нь эхлэх боломжтойг үндэслэ. Үүнийг шалгахын тулд бодит эх диск **бүү устга**; fixture-ийн `availableParents`-аар шалга.
- Snapshot restore нь гадаад receipt-ийг буцаахгүй бол апп дахин илгээхэд ямар давхардал үүсэхийг тайлбарла. Аппын business effect-ийг hypervisor snapshot дангаараа засах уу?
- Host диск эвдэрсэн тохиолдолд S1/S2/S3 ба host report-ийг нэг failure domain-д хадгалсны эрсдэлийг зурагла. Тусдаа backup-ийн restore шалгалтад юуг нэмэхээ бич.

**Hint 1:** “файл хаана байна?” гэж эхэл. **Hint 2:** “snapshot авах үед VM off байсан уу?” гэдгийг тусад нь асуу. **Hint 3:** clone бүрийн уншиж байгаа parent disk-ийг сумдаж зур; файл устгах шаардлагагүй.

## 6. Шалгуур ба суулт

| Чадвар | Шаардлагатай нотолгоо |
| --- | --- |
| Restore-ийн хязгаар | Guest/host/external/RAM дөрвөн мөрийн таамаг ба тайлбар |
| Ажиглаж шалгах | Fixture PASS эсвэл clone UUID/version + before/after/restore файл/хэш |
| Хамаарлыг ялгах | Full/linked clone ба snapshot chain-ийн зураг, parent алга болсон шинэ кейс |
| Аюулгүй scope | Эх VM/host share өөрчлөөгүй, malware туршаагүй, cleanup нь зөвхөн өөрийн clone |
| Transfer | S1/S2/S3 ба receipt кейсийн өөрийн үндэслэл |

Суулт 1-д объект/таамгаа байгуул; суулт 2-т fixture ба боломжтой VM ажиглалтаа хий; суулт 3-т шинэ кейсээ бие дааж тайлбарла. Алдаа байвал тухайн суултаа давт. `fixture_pass`, `vm_runtime_verified`, `independent`, `retained`-ийг нэг төлөв болгохгүй. Дараа өдөр хоосон хүснэгтээс тайлбарлах нь хадгалсан ойлголтын тусдаа нотолгоо.

Cleanup хийхдээ clone-ийг хэвийн унтраа; өөрийн GUID/UUID, folder path-ийг тулгаж байж зөвхөн сургалтын clone-оо hypervisor UI-аар remove хийнэ. Эх VM, хэрэглэгчийн бусад snapshot, host report-ийг бүү хамт устга.

## Дүгнэлт

Snapshot нь тодорхой VM state-д буцах хэрэгсэл. Тусгаарлалт, snapshot, full clone, external backup дөрөв өөр хилтэй. Шинэ нөхцөлд ямар төлөв буцахыг тайлбарлаж, зөв объектын агуулгыг шалгах нь нэрийг цээжлэхээс илүү нотолгоо болно.

## Эх ба шалгасан хүрээ

2026-11-12-нд албан эхийг нээв: [Oracle 7.2 Working with VMs — Taking/Restoring/Deleting Snapshots, Snapshot Contents](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/working-with-vms.html), [Oracle 7.1 VBoxManage — snapshot](https://docs.oracle.com/en/virtualization/virtualbox/7.1/user/vboxmanage.html), [Oracle networking — Not attached, internal, host-only](https://docs.oracle.com/en/virtualization/virtualbox/7.1/user/networkingdetails.html). Бүтэн гарын авлагыг бүхэлд нь аудитлаагүй. virtualbox.org хуучин chapter URL 402 алдаатай байсан; түүнд тулгуурлаагүй.

Жишээ/fixture нь энэ хичээлд зориулан зохиосон. Node fixture-ийн ажиллуулалтын нотолгоог implementation тайлангаас тулгана. Энэ машинд VBoxManage олдоогүй тул бодит VM, RAM capture, disk chain, clone restore ажиллуулаагүй; Б зам `runtime_pending`. Fixture ногоон болсон нь бодит hypervisor-ийн баталгаа эсвэл суралцагчийн эзэмшил биш.

➡️ Дараагийн модуль: [CPU, санах ой, I/O](../02-cpu-memory-io/README.md)

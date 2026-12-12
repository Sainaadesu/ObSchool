# CLOUD-03 · бие даасан эцсийн review

2026-11-12. Reviewer: `cloud03_final_review`, хичээлийн зохиогчоос тусдаа agent. Энэ тайлан нь шинэ `06-persistence-recovery-lab.md`-ийн бүх 1–9 хэсэг, код, хүснэгт, дасгал, суулт/шалгуур болон `05-docker-compose.md`, модулийн `README.md`-ийн анхны `before` snapshot-аас өөрчлөгдсөн бүх hunk-д хязгаарлагдана. CLOUD-ийн бусад найман модуль, каталогийн нийт тоо, Obsidian native UI болон нийт сургалтын аудитыг дахин шалгаагүй.

**Дүгнэлт:** энэ хүрээнд засах шаардлагатай material олдвор илрээгүй. Баримтын техникийн ба педагогикийн review тэнцсэн; Docker runtime **батлагдаагүй** хэвээр. `findings: []` гэдэг нь контейнер ажиллаж persistence/restore шалгуур биелсэн гэсэн үг биш.

## Яг уншсан эх ба SHA-256

Замууд vault root-оос харьцангуй. Хэш нь энэ review-ийн үеийн одоогийн байтыг заана; дараа нь эх өөрчлөгдвөл энэ review-г шинэ хувилбарын баталгаа гэж хэрэглэхгүй.

| Файл | SHA-256 |
| --- | --- |
| `full-stack/virtual-systems-services/03-containers-docker/06-persistence-recovery-lab.md` | `64DA8F38F72123C8AE9836925E65C6FDA2AF0BED83AE1472567C57F0156A8297` |
| `full-stack/virtual-systems-services/03-containers-docker/05-docker-compose.md` | `76FF8BC6E369E6EC174A4976DA638873FBF3ECA1A8A81C08FCCF8D81C90A462C` |
| `full-stack/virtual-systems-services/03-containers-docker/README.md` | `ECC694332649006FDFE6FCB7BE24E219D614EB87B1F7D68377F4EF0AFCA31A43` |

Харьцуулсан анхны snapshot:

| `before/`-оос цааших зам | SHA-256 |
| --- | --- |
| `full-stack/virtual-systems-services/03-containers-docker/05-docker-compose.md` | `AA06498983DA1F79D9CA403438B0E7B2FB004CCB8982FDA27A47E13599BD4ECE` |
| `full-stack/virtual-systems-services/03-containers-docker/README.md` | `9DDF88279142047C1FA59E284B77B368211936FCC8A3B92A406E57A7F3F97462` |

Snapshot-ийн root: `.obsidian/library-audit/content-first-2026-11-11/before/`. `git diff --no-index`-оор хоёр файлын өөрчлөлтийг бүхэлд нь тулгасан. 06 лаборатори шинэ нэмэлт; өмнөх таван хичээлийг бүхэлд нь дахин аудитлаагүй.

## Тулгасан зүйлс

| Хил | Review-ийн үр дүн |
| --- | --- |
| PostgreSQL18 mount | Lab ба 05-ын named volume `/var/lib/postgresql` дээр байна; default PGDATA `/var/lib/postgresql/18/docker`-той нийцнэ. Хуучин volume/tag зам солихыг migration гэж нэрлээгүй. |
| Container ба volume | Шинэ unique project/file, нэг source named volume, recreate-ийн өмнөх/дараах container ID ба яг `id:title` агуулгын шалгалттай. Container recreation, volume failure ба backup гурвыг ялгасан. |
| Шинэ restore target | `recovered` нь тусдаа `restoredata`, өөр DB нэртэй; `notes` байхгүйг шалгаад trusted custom archive-ийг `--exit-on-error --single-transaction`-аар сэргээнэ. Source volume target-д холбогдоогүй. |
| Content/schema/identity | Row count-оор хязгаарлахгүй; тогтмол эрэмбэлсэн ID/title, primary/check constraint ба дараагийн identity `3`-ыг шалгана. Өөрийн ажил FK negative case, алдааны дараах хэвээр үлдсэн мөр ба backup дараах бичилтийн хязгаарыг шаардана. |
| Secret ба command quoting | 32 random byte-оос BOM-гүй local secret файл, `_FILE` mount, `.gitignore`, нууцыг хэвлэхгүй байх, host permission-ийн хил тодорхой. SQL-ийг тусдаа string argument-аар дамжуулна. Binary archive text redirect/pipeline ашиглахгүй; контейнер дотор `-f`, дараа нь `compose cp` хэрэглэнэ. |
| Цэвэрлэх хүрээ | Helper нь unique project ба яг compose file-ийг үргэлж сонгоно. Зөвхөн scoped `down`; `-v`, prune, үндсэн DB reset байхгүй. Host port publish байхгүй. Сургалтын admin superuser болохыг тайлбарласан. |
| Заах бүтэц | Хоёр тэмдэглэл/container/volume/archive гэсэн бодит объектоор эхэлсэн. Worked example, урьдчилан таамаглах guided алхам, хоёр холбоотой table бүхий шийдээгүй өөр ажил ба гурван hint ялгаатай. Дөрвөн суултын зогсох шалгуур, нэмэх боломж, зайлшгүй тэнцэх нөхцөл ба assisted/independent/retained хил байна. |
| Ажиллуулаагүй хүрээ | Client/Server gate, daemon blocker, хүлээлт ба бодит гаралтын ялгаа хэд хэдэн газар ил. Материал бэлтгэснийг суралцагчийн ахиц гэж бүртгэхгүй. 05-ын YAML-ийг бүрэн backend апп гэж дүрслээгүй. |

Review-ийн жижиг тодруулгыг root нэгтгэсний дараа 4 ба 6-р хэсгийг дахин уншсан: recreate-ийн дараах шинэ ID болон recovered container-ийн `Mounts`-ийг шууд хэвлэж exit code-ийг шалгана. Тайлбар нь source volume-ийн `Name`/destination өмнөхтэй ижил, target volume-ийн `Name` өөр бөгөөд PG18 destination ижил болохыг зориуд тулгуулна. Тодруулга шийдэгдсэн; үлдсэн material олдворгүй. Эцсийн хувилбарын бүх 10 PowerShell fence-ийг хоёр parser-аар дахин шалгасан.

## Энэ удаа нээсэн албан ёсны эх

Эдгээрийг reviewer **2026-11-12-нд шинээр нээж** холбогдох хэсгийг тулгасан. Хичээлийн зохиогчийн өмнөх fetch/Context7 тэмдэглэлийг шинэ шалгалт гэж тооцоогүй.

- [PostgreSQL official image](https://hub.docker.com/_/postgres): `PGDATA`, `POSTGRES_USER`, `_FILE`, initialization. PostgreSQL18 parent mount, versioned data directory, initialization-only environment ба superuser-ийн тайлбарыг батална.
- [Compose up](https://docs.docker.com/reference/cli/docker/compose/up/): mounted-volume preservation, `--force-recreate`, `--pull never`, `--wait`, `--wait-timeout`.
- [Compose down](https://docs.docker.com/reference/cli/docker/compose/down/): default removal-ийн хүрээ, named volume-ийг устгадаг `-v` ялгаа.
- [Compose cp](https://docs.docker.com/reference/cli/docker/compose/cp/): service container ↔ local filesystem copy-ийн хоёр чиглэл.
- [Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/): explicit service access ба `/run/secrets/<name>` file mount; host file-ийн нууцлалын хилийг runtime authentication шалгалттай андуураагүй.
- [PostgreSQL18 SQL Dump](https://www.postgresql.org/docs/18/backup-dump.html): consistent snapshot, non-text archive-ийг `pg_restore`-оор унших, backup авсан мөчийн төлөв.
- [PostgreSQL18 pg_dump](https://www.postgresql.org/docs/18/app-pgdump.html): нэг database-ийн dump; custom archive, `-f`, ownership/ACL-ийн сонголтууд. Энэ URL reviewer-т нээгдсэн; lab нь зохиогчийн өмнөх fetch failure-ийг үнэнээр тэмдэглэснийг буруу гэж үзээгүй.
- [PostgreSQL18 pg_restore](https://www.postgresql.org/docs/18/app-pgrestore.html): archive listing/restore, sequence values, `--exit-on-error`, atomic `--single-transaction`, owner/ACL omission ба trusted-source boundary.

## Reviewer-ийн бодитоор давтсан static шалгалт

| Шалгалт | Бодит үр дүн | Батлахгүй хүрээ |
| --- | --- | --- |
| PowerShell 7.6.10 AST | Lab-ийн 10 `powershell` fence, parse error 0 | Native argument дамжуулалт, Docker/SQL командыг гүйцэтгээгүй |
| Windows PowerShell 5.1.22621.6133 AST | Ижил 10 fence, parse error 0; `powershell.exe -NoProfile -EncodedCommand`-оор parser-ийг ажиллуулсан | Runtime behavior шалгаагүй |
| Docker Compose v5.5.1 config | Lab YAML-ийг isolated temporary file-д гаргаж, image interpolation-д synthetic all-zero SHA-256 digest, secret-д synthetic placeholder тавьсан. `docker compose --project-name cloud03-review-static --file <fixture>/compose.yaml config --quiet`: exit 0 | Image байгаа/татагдах, secret initialization, daemon/runtime шалгаагүй |
| Temporary fixture cleanup | Absolute target нь `implementation/` дотор байгааг шалгаад зөвхөн өөрийн temporary fixture-ийг арилгасан; `fixtureRemoved=true` | Хичээлийн cleanup командыг ажиллуулаагүй |
| `docker version` | Exit 1; Client 29.8.2, `desktop-linux`; `dockerDesktopLinuxEngine` pipe олдоогүй | Server version ба container runtime боломжгүй |

Контейнер үүсгээгүй, image татаагүй, PostgreSQL instance/data/backup өөрчлөөгүй. `pg_dump`, `pg_restore`, recreate, restore, constraint/identity ба negative-case SQL-ийг Docker дээр ажиллуулаагүй. Docker persistence/restore-ийн зайлшгүй шалгуур бодит тохирох runtime дээр нотлогдох хүртэл хүлээгдсэн байна.

Энэ review зөвхөн хоёр review artifact бичсэн; хичээлийн эх, root `PROGRESS.md`, хувийн `READING.md`, каталог, Obsidian тохиргоо өөрчлөөгүй.

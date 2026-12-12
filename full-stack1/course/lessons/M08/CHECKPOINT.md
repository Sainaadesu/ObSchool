# M08 — Бүтэн холбоос ба шинэ боломжийн шалгалт

Албан ёсны reference, өөрийн тэмдэглэл ашиглаж болно. AI бэлэн код/алхамчилсан шийдэл өгөхгүй. Энэ шалгалт нь M08 worked read-only demo-г нээсэн эсэх бус, таны **өөрийн P2**-ийн бүх давхаргыг шалгана.

## Ажил

Өөрийн ажлын самбарт нэг шинэ, өмнө бэлэн хийгээгүй боломж нэм. Priority-г хичээлийн бие даах ажилд хийсэн бол багш шинэ ойролцоо өөрчлөлт өгнө: жишээлбэл archive төлөв ба default list-ээс ялгах дүрэм. Нэр/тоо солихоос илүү шинэ нөхцөл шаардана.

Шаардлагаа эхлээд бич; schema/migration, API input/output, UI, persistence, test-ийг нэг урсгалд холбо. Request-ийн owner/session хамгаалалтыг M09 дээр нэмнэ; одоогийн auth-гүй үеийг localhost/demo өгөгдлөөр хязгаарлаж, олон хэрэглэгчийн эрх хамгаалсан гэж мэдэгдэхгүй.

## Заавал үзүүлэх зүйл

- UI → request query/body → schema → service/repository → SQL → row mapper → response parser → state/render мөрдлөг.
- Create/edit, pending, error, success; refresh дараах persistence.
- URL дахь q/filter/page; шинэ filter-д page reset; refresh/back/share дээр committed query сэргээх.
- Null/ISO огнооны бодлого, өгөгдөл/харагдах цагийн ялгаа.
- New field-ийн хуучин өгөгдөл, хуучин payload-ийн нийцэл; invalid input-ийн API ба DB хамгаалалт.
- Actual API/DB integration test; дор хаяж нэг browser урсгал бодит API/DB-тэй.
- Feature diff, review-ийн засвар, жижиг merge conflict-ийн утгатай шийдэл, fresh README setup.
- Browser build/source-д DB password/session secret байхгүй; бодит secret-ийг screenshot/log-д хуулж тараахгүй.

## Алдаатай нөхцөлүүд

Empty list; invalid query;400;500; network тасрах;200 буруу JSON shape; давхар click; хуучин response хоцорч ирэх; offset төгсгөлөөс хэтрэх; dueDate null; шинэ field omitted/invalid; migration дараах хуучин client. Case бүрт ямар зан төлөв зөвийг requirement-аараа тайлбарла.

Үнэлгээ: тайлбар/хэрэгжүүлэлт/алдаа засалт/шилжүүлэлт 0–2, нийт 7/8-аас багагүй; хэрэгжүүлэлт/шилжүүлэлт 2; ямар ч 0 байхгүй. Шаардлагатай case бүрийг нотолгоотой тулгана. Data persistence/secret boundary унавал нийлбэрээр нөхөхгүй.

| Цоорхой | Нөхөх нэгж |
|---|---|
| HTTP/schema/env/proxy будилах | M08-01 |
| Pending/error/refetch давхардал | M08-02 |
| URL/page/date утга зөрөх | M08-03 |
| UI-д field байвч DB/API дутуу | M08-04 |
| Diff/merge/README-ийн нотолгоо алга | M08-05 |

Checkpoint-д command/result, source/commit, авсан тусламж, дутуу case, оноо, дараагийн алхмаа хадгал. Тэнцсэн бол M09-01. Материал бэлэн байгааг тэнцсэнд тооцохгүй.

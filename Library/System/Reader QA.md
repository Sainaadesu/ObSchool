---
cssclasses:
  - library-dashboard
  - library-reader
---
# Унших орчны тусгаарласан шалгалт

Энэ хуудсыг нээхэд унших орчин, курсийн танилцуулга, хувийн ширээг бодит Obsidian renderer ба vault API-аар автоматаар шалгана. Зөвхөн `Library/System/fixtures/READING.md` ба `PROGRESS.md` туршилтын файлыг ашиглаж, дуусмагц анхны байдалд сэргээнэ. Үндсэн ахиц, хувийн унших бүртгэл, эх хичээлүүдийг дарж сэргээхгүй; өөрчлөгдөөгүйг тулгана.

Шалгалт эхлэхийн өмнө `qa-reader/view.js`-ийг хяна. Ижил run ID-д амжилттай тайлан байгаа бол дахин ажиллахгүй. Шинэ кодын шалгалтад энэ хуудас болон runner-ийн run ID-г хамт шинэчил.

```dataviewjs
await dv.view("Library/System/qa-reader", {runId:"reader-upgrade-2026-11-11-3"});
```

Тайлан: `.obsidian/library-audit/reader-native-runtime.json`. Энэ хуудасны автомат оролт нь суралцагчийн бодит ахиц, тэмдэглэл биш.

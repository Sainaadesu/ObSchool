# C07 · HTML/JS/TypeScript-ийн жижиг жишээ

Root-оос ажиллуул. Энэ нь browser RAM дахь номын жагсаалт; DB/нэвтрэлт/хадгалалттай W3 биш.

```powershell
& C:\Python314\python.exe -m http.server 8177 --bind 127.0.0.1 --directory learning/examples/C07
```

Browser-д `http://127.0.0.1:8177` нээ. Нэр нэмэх, хоосон нэр, keyboard/Enter, `Жишээ өгөгдөл татах`-ыг турш. `?mode=empty`, `?mode=invalid`, `?mode=error` нь өөр өөр хариуны fixture; refresh хийвэл RAM дахь өөрийн өөрчлөлт арилна. Дуусахад өөрийн server-ээ Ctrl+C-ээр зогсоо.

Parser-ийн шалгалт dependency суулгахгүй:

```powershell
node --test learning/examples/C07/parse.test.mjs
```

Node 24.13.1 дээр **2 тест pass**: valid/empty/new object, null/missing/wrong type/empty title reject.
TS-ийн жижиг файлд энэ компьютерт байсан compiler-ийг зөвхөн хэрэгсэл болгон ашигласан:

```powershell
node full-stack1/course/examples/M10/node_modules/typescript/bin/tsc --strict --noEmit --target es2023 --module nodenext learning/examples/C07/parse.ts
node learning/examples/C07/parse.ts
```

Typecheck exit0; runtime `{ title: 'Ном' }`. Node-ийн type stripping нь TS-ийн бүх syntax/build биш.
Хуучин M10 compiler байхгүй өөр орчинд TypeScript 6.0.3-ыг өөрийн тусгаарласан npm tooling project-д суулгана; [C09 setup](../C09/README.md) нь package/версионы жишээ. Тэр хэрэгслийг ашиглахын тулд бүх хуучин курсыг үзэх шаардлагагүй.
Энэ автомат parser шалгалт keyboard/layout/HTTP бүх browser төлөвийг батлаагүй; тэдгээрийг хичээлийн дагуу өөрөө шалгана. `.mjs` source syntax Node-оор шалгагдсан.

Хичээл: [C07-01](../../lessons/C07/C07-01.md), [C07-02](../../lessons/C07/C07-02.md), [C07-03](../../lessons/C07/C07-03.md).

## C07-04 — агуулгын нэмэлт гүүр

[Хичээл](../../lessons/C07/C07-04.md) · [Ажиллах шинэ жишээ](quality-bridge/README.md). Оношлогоонд дутсан HTML/CSS/JS суурийг сонгон нөхөх. Runtime/орчны шалгасан хүрээг тус жишээний README-ээс тулга.

# PLT · Нэрийн орчин ба жижиг алхмын багшийн загвар

[Курс](../README.md). `language_rules.py` нь number/bool/name/add/if болон зориудын loop гэсэн tuple AST хэрэглэнэ. Parser бэлэн гэж үзсэн;tuple нь ажиллуулах Python code биш. Run/input/version-ийг [нэгдсэн бодит smoke output](../../../research-notes/finish-cs-demos-stdout.txt)-оос хар.

Working directory:энэ хавтас.

```powershell
C:\Python314\python.exe -X utf8 -m unittest -v test_language_rules.py
```

Унших дараалал:`Closure → substitute → apply → step/run → infer`.

- Closure нь function body,parameter болон immutable binding snapshot хадгална. Caller дахь x солигдоход lexical result өөрчлөгдөхгүй. Dynamic option зөвхөн туршилтын хэлний хувилбар;Python өөрөө dynamic scope-той гэсэн үг биш.
- `substitute` нь binder байхгүй expression-д нэрийн утгыг literal AST-ээр солино. Ерөнхий lambda-calculus capture-avoiding substitution биш;PLT-02-ийн binder/capture өөрийн ажилд энэ хязгаарыг өргөтгөнө.
- `step` нэг зөвшөөрсөн жижиг алхам хийнэ. `run` fuel дуусвал TimeoutError;энэ нь nontermination proof биш. If зөвхөн сонгосон branch-ийг бодно.
- `infer` нь **өгөгдсөн нэрийн төрлийн хүснэгттэй type checking**;бүрэн polymorphic inference algorithm биш. PLT-05-ийн constraint-solving ажлын гар тооцоог энэ функцээр хийсэн мэт үзэхгүй.

Бодит teacher case:x2 орчинд үүссэн f(y)=x+y-г caller x9,y4 үед lexical6,dynamic13. Tests:number/boolean mismatch,condition/branch mismatch,unknown name,unknown syntax,nested step,fuel exhaustion,closure snapshot-ийг шалгана. Soundness theorem/Rocq run/native compiler/GPU-тай холбоогүй. AST нь хичээлд өгсөн controlled fixture;untrusted external AST input API биш.

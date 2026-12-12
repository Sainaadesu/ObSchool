# INFO · Тооцоо ба код тайлах багшийн fixture

[Курс](../README.md). Python3.14.3,standard library л хэрэглэнэ. Working directory:энэ хавтас.

```powershell
C:\Python314\python.exe -X utf8 -m unittest -v test_information.py
```

`information.py`-ийн `distribution→entropy→joint/conditional_entropy→mutual_information` дарааллаар унш. Joint table-ийн мөр X,багана Y;conditional_entropy нь **H(X|Y)**. Бодит teacher table `[[.5,.25],[0,.25]]`-д H(X|Y)=.5,MI≈.31127812445913283. Зөв normalization,finite/nonnegative input,zero-probability convention,independent table-ийн MI0-г tests шалгана.

Codebook `A:0,B:10,C:11`-д AABC→001011→AABC бодитоор round-trip хийсэн. `codebook` prefix property шалгана,`decode` unknown бит,dead prefix,truncated suffix-д алдана. Alphabet энэ teacher fixture-д нэг тэмдэгттэй label;header/padding/file packing хийдэг production compressor биш. Huffman модыг хичээлээр гараар байгуулдаг;энэ module Huffman optimization algorithm ажиллуулсан гэж үзэхгүй.

Parity101→1010,majority101→1,majority001→0 actual fixture. Deterministic bit strings нь real noisy channel биш;capacity theorem/cryptographic authenticity-г туршаагүй. Native/actual channel experiment шаардлагагүй тул зохиомол network report үүсгээгүй. [Exact smoke output](../../../research-notes/finish-cs-demos-stdout.txt).

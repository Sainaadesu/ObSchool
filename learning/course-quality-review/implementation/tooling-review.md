# Хичээлийн шалгагч хэрэгслүүдийн бие даасан review

2026-11-12. Reviewer: A01 lab author, root-ийн хэрэгслүүдийг **зөвхөн уншиж** шалгав. Код өөрчлөөгүй. **T1/T2 олдворууд root-ийн засвар ба бие даасан дахин шалгалтаар хаагдсан.** [JSON](tooling-review.json).

Хүрээ: `learning/tools/verify_course.py`, `test_verify_course.py`; `full-stack/scripts/markdown-code.mjs`, `markdown-code.test.mjs`, `validate-curriculum.mjs`, `validate-curriculum.test.mjs`. Бүх зургаан файлыг бүтнээр уншсан; шинэ supplement/QA exclusion болон Markdown code masking/CLI regression-ийг төвлөрүүлэн шалгасан.

## Олдсон зүйл

**MEDIUM — Code masking нь бодит prose холбоосыг далдалж, эвдэрсэн холбоосын шалгалтыг буруу тэнцүүлж чадна.** `markdown-code.mjs`-ийн inline tick хайлт (25–42 мөр) escaped opening backtick-ийг code эхлэл гэж тооцож, мөн хоёр өөр paragraph-ийн unmatched tick-ийг хооронд нь холбож байна. Дараах хоёр оролтод `[real](missing.md)` нь prose холбоос хэвээр байх ёстой боловч `maskMarkdownCode` түүнийг арилгасныг бодитоор дахин гаргав:

```text
literal \` and [real](missing.md) then \`
```

```text
literal `unmatched

[real](missing.md) and `later
```

Inline code нь нэг paragraph дотор үргэлжилж болно, paragraph/block-ийн хилийг давж нэгдэхгүй. Зөвхөн opening tick-ийн escape-ийг хүндэлж, block/paragraph-ийн хилийг хадгалсан хайлт хэрэгтэй. Closing tick дээр code span доторх backslash-ийн утгыг гаднах escape-тэй андуурахгүй. Helper болон CLI-д бодит prose missing link үлдэж алдаа өгдөг regression нэмэхийг санал болгов. Мөн backtick агуулсан info string-ийг fence opening гэж буруу тооцох corner case ажиглагдсан; бүрэн CommonMark parser баталсан гэсэн дүгнэлт хийгээгүй.

**LOW — Маш урт numeric supplemental ID нь validator-ийг diagnostic-ийн оронд crash болгоно.** `verify_course.py`-ийн `int(unit.split('-')[1])` (50 мөр) дээр `C06-` + 5000 ширхэг `1` оролт Python-ийн 4300-digit conversion limit-ийн `ValueError` гаргав. Энэ нь local manifest-ийн муу оролтын robustness; DB/secret эсвэл remote execution эрсдэл биш. Lesson-count ceiling тавилгүй, sequence эерэг эсэхийг string-ээр шалгах эсвэл conversion error-ийг invalid-ID diagnostic болгох боломжтой.

## Давсан шалгалт ба зөв хамгаалалтууд

- Бие даан `python -m unittest discover -s learning/tools -p test_verify_course.py` ажиллуулсан: **19 PASS**.
- Бие даан `node --test full-stack/scripts/markdown-code.test.mjs full-stack/scripts/validate-curriculum.test.mjs` ажиллуулсан: **9 PASS**.
- Explicit supplemental list нь original 52 baseline-ийг union хийдэг; baseline-ийг manifest-ээс хасаад PASS болохгүй. Invalid/duplicate/baseline/unknown-module supplement diagnostic, manifest path/session equality хэвээр.
- `.qa-venv` exclusion нь third-party QA dependency-г хичээлийн source гэж андуурахгүй; жинхэнэ module/lesson baseline шалгалтыг сулруулаагүй.
- Node-ийн forbidden/security pattern scan нь **original Markdown/code** дээр үлдсэн. Шинэ mask нь зөвхөн prose link check-д хэрэглэгддэг; fenced token-storage case CLI-д алдаатай дууссаныг тестээр тулгасан.
- Offset/newline хадгалалт нь actual missing prose link-ийн line 7-г зөв буцаасан.

Өөрийн review-д coverage-ийг шинээр хэмжээгүй; өмнөх coverage тоог бие даан баталсан мэт тайлагнаагүй. Одоогийн бүх курсийн файлд full checker ажиллуулж бүтэц бүрэн PASS гэж дүгнээгүй: root-ийн шинэ хичээл/SESSIONS integration үргэлжилж байгаа. Findings-ийг root-д дамжуулсан; зассаны дараах review pending.

## Засварын дараах бие даасан шалгалт

Root-ийн шинэ helper/тест болон supplement guard/тестийг дахин уншив. Escaped opening ticks, code доторх literal backslash, хоосон paragraph/heading/list block-ийн хилүүдийг regression-ээр хамгаалжээ. Шинэ CLI regression нь бодит missing link-ийг алдаатай дуусгадаг; original fenced security scan хэвээр.
Supplement suffix нь ASCII цифр, эерэг эсэхийг string-р шалгаж integer conversion ашиглахгүй болсон. 5000-digit positive suffix нь crash хийхгүй, explicit list-д зөвшөөрөгдөнө; zero/non-ASCII suffix diagnostic өгнө. Ингэснээр lesson-count ceiling тавиагүй, original baseline хэвээр.
Бие даан дахин ажиллуулсан: **Node 12 PASS, Python 20 PASS**. T1/T2 хаагдсан; шинэ HIGH/MEDIUM асуудал олдоогүй. Бүрэн CommonMark conformance, pre-existing бүх validator logic эсвэл бүрэн course runtime-ийг баталсан гэсэн утгагүй.

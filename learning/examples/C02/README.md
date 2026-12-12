# C02 · Function, файл, тест, CLI

AI-ийн worked examples; W1-ийн CSV төслийн бүтэн шийдэл биш.
Өөрийн код `practice/C02/`, W1 `practice/W1/`-д байна.
Шалгасан: **2026-11-06, Python3.14.3; pytest9.2.0 тусгаарласан `.venv`**.

Root-оос standard-library жишээнүүд:

```powershell
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C02\fees.py
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C02\catalog.py
& 'C:\Python314\python.exe' -m unittest discover -s .\learning\examples\C02 -p test_examples.py -v
& 'C:\Python314\python.exe' .\learning\examples\C02\cli.py 5 --verbose
& 'C:\Python314\python.exe' .\learning\examples\C02\cli.py -1
$LASTEXITCODE
```

Бодит үр дүн: fees `[0,0,100,300]`, total400; catalog `Монгол, түүх:2, Өгүүллэг:0`, original0/revised1.
**10 unittest method PASS**, normal/boundary/empty/type/duplicate/quoted CSV/column-count, import/CLI/verbose/exit зөрүүг шалгасан.
CLI valid stdout300 + INFO stderr, exit0; сөрөг input usage/error, exit2.
`test_pytest_fees.py` нь pytest-тай тусдаа suite; бүх test файлыг global unittest-аар хайвал pytest байхгүй import error гарна.

Зөвхөн энэ runner хэрэгтэй үед өөрийн тусгаарласан орчин:

```powershell
& 'C:\Python314\python.exe' -m venv .\practice\C02\.venv
& .\practice\C02\.venv\Scripts\python.exe -m pip install -r .\learning\examples\C02\requirements.txt
& .\practice\C02\.venv\Scripts\python.exe -m pytest .\learning\examples\C02\test_pytest_fees.py -q
```

Бэлтгэхдээ `learning/examples/C02/.venv`-д яг requirements хувилбарууд сууж **6 pytest case PASS** болсон.
`.venv` нь generated local орчин; Git/татах багцад оруулахгүй, requirements-аас дахин бүтээнэ.
Жишээ эх файлд бичихгүй; catalog нь memory-д CSV текст уншина.
UTF-8 pdb-д conditional breakpoint → continue → days=3 → next → quit гэсэн scripted командын дараалал ажилласан. Хэрэглэгчийн бодит CSV, live debugger-ийн хүн удирдсан алхам, W1 independent mastery шалгаагүй.
Эх/тайлбар/unsolved дадлага [C02 хичээлүүд](../../lessons/C02/C02-01.md)-д бий.

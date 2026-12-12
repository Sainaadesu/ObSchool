# C01 · AI-ийн хэрэгслийн жижиг жишээнүүд

Эдгээр нь суралцагчийн бие даасан ажил биш. Өөрийн хувилбарыг `practice/C01/`-д бичнэ.
Бэлтгэх үеийн шалгалт: **2026-11-06, Windows PowerShell, Python3.14.3, Git**.
Root `C:\Users\sotgo\full-stack`-оос командуудыг ажиллуулна; Python өөр замд байвал шалгасан замаараа солино.

```powershell
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C01\files_demo.py
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C01\env_demo.py Нараа
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C01\git_smoke.py
& 'C:\Python314\python.exe' -m unittest discover -s .\learning\examples\C01 -p test_examples.py -v
```

Бодит үр дүн:

- `files_demo`: 2 code point/4 byte; absolute/exists True, cleanup дараа False.
- `env_demo Нараа`: мэндчилгээ, `isolated=False`; C02-ын venv interpreter-ээр ажиллуулахад True.
- `git_smoke`: `PASS: diff, commit, branch, unstage, restore; temporary repository only`.
- **6 unittest test method PASS**; UTF-8/ASCII/empty, valid/хоосон/олон argument-ийн exit0/2, CLI/env/venv ба түр Git repo-ийн үйлдлийг шалгасан.

`git_smoke.py` өөрийн түр repository үүсгэж local commit/branch/restore шалгаад цэвэрлэнэ.
Global Git identity, энэ workspace-ийн branch/түүх, remote-д өөрчлөлт хийхгүй.
Git command байхгүй бол smoke алдаа өгнө; `git --version`-ийг эхлээд шалга.
`env_demo` нь бүх env биш, зөвхөн `COURSE_GREETING`-ийг уншина.
Хүний компьютерийн CPU/RAM fault, permission/ACL, global PATH өөрчлөлт энэ шалгалтаар батлагдаагүй.
Хичээлийн алхмуудын semantic тайлбар: [C01-01](../../lessons/C01/C01-01.md), [C01-02](../../lessons/C01/C01-02.md), [C01-03](../../lessons/C01/C01-03.md).

# REV · Өөрийн format ба native inspection protocol

[Курс](../README.md). `owned_format.py` нь version1(1 byte),UTF8payload-ийн byte length(2 byte little-endian),payload гэсэн **өөрийн** format. Max4096payload bytes,strictUTF8,no trailing bytes. Parser эхийг өөрчлөхгүй. `frames` нь энэ record-уудын stream-ийг partial/coalesced chunk-аас тайлна;actual socket sniffing биш.

```powershell
C:\Python314\python.exe -X utf8 -m unittest -v test_owned_format.py
C:\Python314\python.exe -X utf8 -c "from owned_format import *; x=pack('Ө'); print(x.hex()); print(parse(x))"
```

Working directory:энэ хавтас. Actual Ө→`010200d3a8`→Ө. Tests:ӨҮОУ ялгаатай UTF8,empty text,header/payload truncation,invalid version,oversized field,invalidUTF8,trailing bytes,input byte preservation,1 byte chunking,two frames,EOF partial. Font display/native glyph QA хийсэн гэсэн үг биш.

## Өөрийн native эх

[inspect.c](inspect.c) нь negative→0,nonnegative→2n+1 function болон main4→9. [COMP native lab](../../COMP/examples/README.md)-ийн toolchain/version check-ийг эхэлж хий. Compiler энэ машинд олдоогүй тул доорх compile/debug/disassembly command-ууд **pending native protocol**.

```powershell
clang --version
clang -dumpmachine
clang -std=c17 -g -O0 inspect.c -o inspect-debug.exe
clang -std=c17 -g -O2 inspect.c -o inspect-release.exe
clang -std=c17 -S -O0 inspect.c -o inspect-debug.s
clang -std=c17 -S -O2 inspect.c -o inspect-release.s
.\inspect-debug.exe
.\inspect-release.exe
```

Хүлээх stdout хоёул9,exit0. Энэ нь actual stdout биш. Toolchain нь WindowsSDK/runtime/linker шаарддаг бол тэр орчныг тусад нь нөхнө;global install далдуур хийхгүй. Generated assembly нь target/ABI/options-аас хамаарна;source-той byte-identical текст шаардахгүй.

Ghidra суусан бол зөвхөн эдгээр өөрийн hash-тай artifact-ийг import хийж machine/ABI-ийг шалга;Listing→score→Function Graph→Decompiler дээр compare/loop/return-ийг source-той тулга. Inferred name/type-ийг hypothesis гэж тэмдэглэ. Debugger боломжтой бол score entry,condition,return дээр breakpoint;input4/0/−1-ийн argument/register/return trace-ийг actual log болго. Release-д local variable/loop алга болсон байж болно. Native debugger/GhidraUI энэ бэлтгэлд ажиллуулаагүй.

Offset/RVA/VA гар тооцооны fixture REV-03-д байна;Python parser нь PEparser биш. Unknown executable,бусдын network traffic,хамгаалалт тойрох үйлдэл энэ lab-ийн хүрээнд орохгүй.

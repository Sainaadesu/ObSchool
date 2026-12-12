# M04-ийн ажиллуулж шалгасан жижиг жишээнүүд

Эдгээр нь хичээлийн **worked examples**. P1 бие даасан ажлын шийдэл биш. TypeScript 6.0.3, Zod 4.6.7; Node v24.13.1, npm11.8.0 дээр шалгасан.

Шинэ PowerShell терминалыг сургалтын үндсэн хавтаст нээгээд:

```powershell
Set-Location .\course\examples\M04
npm.cmd ci --cache .\.npm-cache
npm.cmd run verify
```

Verify: typecheck → build → Node runtime unit tests → demo. 4 тест тэнцэнэ. Demo:

```text
CSS
HTML
1 ажил
false
true
null
```

`src/type-checks.ts` нь compile дээр заавал баригдах ёстой хэрэглээг `@ts-expect-error`-оор шалгана; тухайн function-ийг runtime дээр дуудахгүй. Энэ comment нь application дахь error-ийг нуух зөвлөмж биш.

Тестийн анхны RED нь output module хараахан байгаагүйгээс үүссэн. Дараагийн өөрчлөлтдөө import ажилладаг суурь дээр хүссэн зан төлөв дутсанаас унах тест эхэлж бичнэ. Суралцагчийн бие даасан ажлыг эдгээр 4 тест батлахгүй.

`scratch.ts`-д зориуд буруу type нэмсэн бол verify-ээс өмнө өөрийн алдааг засаж/тусад нь байлга. Хуучин dist үлдэж болох тул build унасан үед demo ажилласныг шинэ source зөв гэж тооцохгүй.

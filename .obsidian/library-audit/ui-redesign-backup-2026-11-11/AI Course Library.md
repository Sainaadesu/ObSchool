---
cssclasses:
  - library-home
  - library-dashboard
---
# Миний суралцах ширээ

Сайнаагийн номын сан · [[Library/Хичээлийн каталог|Бүх хичээлийн хүснэгт, карт, Kanban]] · [[Library/DASHBOARD_GUIDE|Самбарыг ашиглах]]

```dataviewjs
await dv.view("Library/System/dashboard");
```

## Өнөөдрийн ажил

Хугацаа болсон болон хоцорсон ажил. Чагтлахад эх бүртгэл шинэчлэгдэнэ. Хичээлийн эзэмшлийн төлөвийг тусад нь нотолгоотой бүртгэнэ.

```tasks
not done
path regex matches /^PROGRESS\.md$/
has due date
due before tomorrow
sort by due
```

## Төлөвлөсөн бусад ажил

```tasks
not done
path regex matches /^PROGRESS\.md$/
(no due date) OR (due after today)
sort by due
```

## Номын тавиурууд

| Чиглэл | Нээх |
| --- | --- |
| 01 · Үндсэн ур чадвар | [[Library/01 Үндсэн ур чадвар\|Python, алгоритм, систем, SQL, API, UI, AI · 52 нэгж]] |
| 02 · Өмнөх веб курс | [[Library/02 Өмнөх веб курс\|D00, M01–M12 · 73 хичээл]] |
| 03 · Веб лавлах | [[Library/03 Веб лавлах\|JavaScript, Node, React, TypeScript · 116 хичээл]] |
| 04 · Виртуал систем ба cloud | [[Library/04 Виртуал систем ба cloud\|VM, container, Kubernetes, cloud · 36 хичээл]] |
| 05 · Сэтгэлгээ ба амьдралын ур чадвар | [[Library/05 Сэтгэлгээ ба амьдралын ур чадвар\|Логик, танин мэдэхүй, суралцах арга, шинжлэх ухаан, санхүү, англи · 48 хичээл]] |

[[ROADMAP|Нийт төлөвлөгөө]] · [[PROGRESS|Ахицын эх бүртгэл]] · [[practice/README|Өөрийн дадлага]] · [[AI_GUIDE|AI багшийн заавар]] · [[SOURCES|Эх сурвалжууд]] · [[Library/Ашиглах заавар|Номын сангийн заавар]]

Материал бэлэн байх нь суралцсан ахицын нотолгоо болохгүй. Самбар ажиллахгүй үед дээрх тавиур, эх бүртгэлийн холбоосуудыг ашиглаж болно.


"""Update current navigation after actual complete lesson files exist."""
from pathlib import Path
import json
import re

BASE = Path(__file__).resolve().parents[1]
VAULT = BASE.parents[1]
index_path = BASE / 'course-index.json'
inventory = json.loads(index_path.read_text(encoding='utf-8'))
assert len(list(BASE.glob('courses/*/lessons/*.md'))) == inventory['plannedUnits'] == 288


def edit(path, replacements):
    before = path.read_text(encoding='utf-8-sig')
    after = before
    for old, new in replacements:
        if old not in after:
            raise ValueError(f'Expected old text absent: {path}: {old[:70]}')
        after = after.replace(old, new)
    path.write_text(after, encoding='utf-8')


edit(BASE / 'README.md', [
    ('# Өргөтгөсөн сургалтын сан — 34 чиглэлийн төлөвлөгөө', '# Өргөтгөсөн сургалтын сан — 34 курс, 288 хичээл'),
    ('Хувилбар 1.0 · 2026-11-11 · **Төлөвлөгөөний багц. Бүтэн хичээлүүд хараахан бичигдээгүй.**',
     'Материалын хувилбар 2.0 · 2026-11-13 · **34 курсийн 288 бүтэн хичээл, курс бүрийн суулт ба шалгууртай.** Бодит шалгалт/ажиллуулаагүй орчны хязгаарыг [BUILD_STATUS](BUILD_STATUS.md)-аас унш.'),
    ('Курс бүр **PLAN + SOURCES**-тэй. Нэгжийн хүснэгт нь ирээдүйн хичээлийн загвар; файлтай бүтэн лекц, бие даах ажлын хариу, ажиллуулсан лаборатори гэсэн үг биш.',
     'Курс бүр **README + PLAN + SOURCES + SESSIONS + CHECKPOINT + BUILD_STATUS** болон `lessons/CODE-XX.md` бүтэн хичээлүүдтэй. Доорх **Хичээлүүд** холбоосоор яг унших нэгжээ сонго. Багшийн worked example ба суралцагчийн шийдээгүй ажил тусдаа; runtime-ийн хязгаар курсийн тайланд ил.'),
    ('**90–137 долоо хоногийн баримжаа.', '**90–137 долоо хоногийн баримжаа**.'),
])
text = (BASE / 'README.md').read_text(encoding='utf-8')
for course in inventory['courses']:
    code = course['code']
    old = f'[Төлөвлөгөө](courses/{code}/PLAN.md) · [Эхүүд]'
    new = f'[Хичээлүүд](courses/{code}/README.md) · [Төлөвлөгөө](courses/{code}/PLAN.md) · [Эхүүд]'
    assert old in text
    text = text.replace(old, new)
text = re.sub(r'## Хэзээ бэлэн хичээл болох вэ\?[\s\S]*', '''## Бэлэн материал ба суралцах ахиц

288 эх файл, өөр жишээ/шийдээгүй ажил/hint, суулт/шалгуур болон эх/редакц/тохирох runtime-ийн шалгасан хүрээ бий. Тодорхой төхөөрөмж, native LLVM/GPU/Rocq, Linux/Docker/hosted CI, хүний судалгаа эсвэл AT шаардсан хэсэгт ажиллуулаагүй хязгаарыг нуухгүй. Материал бэлэн нь тэдгээр бүх бодит орчин ажилласан эсвэл суралцагч тэнцсэн гэсэн үг биш.

LAW-ийн албан бүтэн эхийг хэвийн Chromium-оор нээж сонгосон заалт/огноог тулгасан; бодит маргааны хуульчийн үйлчилгээ биш. AIWEB-д AI код/хүний хяналтын ялгаа болон permission/data/a11y/restore-ийн зайлшгүй шалгуур хэвээр.

Obsidian-д [06-р тавиур](../../Library/06%20Өргөтгөсөн%20сургалтын%20төлөвлөгөө.md), курсийн танилцуулга, dashboard/Bases-ийн каталогоос эхээ нээж болно. Root PROGRESS бол бодит learner record-ийн ганц эх; материал бэлтгэлээр ахиц/минут нэмээгүй.
''', text)
(BASE / 'README.md').write_text(text, encoding='utf-8')

for course in inventory['courses']:
    course.update({'materialStatus': 'material_ready', 'lessonStatus': 'written',
                   'writtenUnits': course['units'], 'lessonsPath': f"courses/{course['code']}/README.md",
                   'buildStatusPath': f"courses/{course['code']}/BUILD_STATUS.md"})
inventory.update({'materialDate': '2026-11-13', 'writtenUnits': 288,
                  'purpose': 'course_inventory_with_preparation_status_not_dashboard_catalog'})
index_path.write_text(json.dumps(inventory, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')

links = '\n'.join(f"| [[learning/extended-curriculum/courses/{c['code']}/README|{c['code']} · {c['title']}]] | {c['units']} | [[learning/extended-curriculum/courses/{c['code']}/SESSIONS|Суулт]] · [[learning/extended-curriculum/courses/{c['code']}/CHECKPOINT|Шалгуур]] |" for c in inventory['courses'])
(VAULT / 'Library/06 Өргөтгөсөн сургалтын төлөвлөгөө.md').write_text(f'''---
cssclasses:
  - library-shelf
material_status: material_ready
---
# Өргөтгөсөн сургалт — 34 курс

[[AI Course Library|← Суралцах төв]] · [[learning/extended-curriculum/README|Нэгдсэн индекс]] · [[learning/extended-curriculum/BUILD_STATUS|Шалгасан хүрээ]]

**34 курсийн 288 бүтэн хичээл.** Курс сонгоод README-гийн нэгжийн жагсаалтаас уншина. Самбарын **Хичээлүүд**, **Курсууд**, Bases каталогт мөн холбогдсон. Бэлтгэлийн бодит хүрээ нь суралцагчийн эзэмшил/минутын бүртгэл биш.

[[learning/extended-curriculum/PLAN|Суурь ба сонгох маршрут]] · [[learning/extended-curriculum/COVERAGE|Хамрах хүрээ]] · [[learning/extended-curriculum/AI_AUTHORING_GUIDE|AI-ийн заавар]] · [[learning/extended-curriculum/ASSESSMENT|Үнэлгээ]]

| Курсийн хичээлүүд | Нэгж | Хийх ажил ба шалгуур |
| --- | ---: | --- |
{links}

LAW-ийн тайлбар нь нээсэн албан эхийн сонгосон заалт/огноотой ерөнхий боловсрол; бодит хэрэгт бүх эх/харьяалал/хугацааг дахин нягтална. AIWEB нь тодорхой шаардлага, шалгасан хүрээ, хүний хяналт, сэргээх/арчилгааг заана. Ажиллуулаагүй лаборатори/live орчныг бэлэн файлтайгаар адилтгаагүй.

Энэ тавиур plain Markdown/wikilink-ээр нэмэлт plugin-гүй ч нээгдэнэ. Эх файлыг зөөж хуулбарлаагүй.
''', encoding='utf-8')

edit(VAULT / 'AGENTS.md', [
    ('Одоогоор **288 төлөвлөсөн нэгж**, бүтэн хичээлүүд бичигдээгүй.',
     '2026-11-13-нд **34 курсийн 288 бүтэн нэгж**, SESSIONS/CHECKPOINT/эх/бэлтгэлийн тайлан бэлтгэсэн; яг шалгасан хүрээг тухайн BUILD_STATUS-аас тулга.'),
    ('төлөвлөгөөг dashboard-ийн бэлэн хичээл, root PROGRESS-ийн суралцсан record/session болгон нэмэхгүй. Бүтэн нэгж гармагц runbook-ийн дагуу каталогийн хоёр дүрслэл/курсийн танилцуулга/суулт/шалгуурыг хамт холбоно.',
     'бүтэн нэгжүүд каталогийн хоёр дүрслэл/курсийн танилцуулга/суулт/шалгууртай холбогдсон. Дараагийн шинэ нэгжийг runbook-оор хамт холбо; материал бэлтгэлийг root PROGRESS-ийн суралцсан record/session болгохгүй.'),
])
edit(VAULT / 'Library/AI_WORKSPACE_GUIDE.md', [
    ('34 курсийн PLAN/SOURCES ба заах/үнэлэх загвар; 288 төлөвлөсөн нэгж, бүтэн хичээлүүд бичигдээгүй',
     '34 курсийн 288 бүтэн хичээл, PLAN/SOURCES, SESSIONS/CHECKPOINT ба бодит бэлтгэлийн тайлан'),
])
edit(VAULT / 'Library/OBSIDIAN_AI_RUNBOOK.md', [
    ('`learning/extended-curriculum/`-ийн 34 курс одоогоор **plan_only**.',
     '`learning/extended-curriculum/`-ийн 34 курсийн **288 бүтэн хичээл** 2026-11-13-нд каталог/курсийн танилцуулга/суулт/шалгууртай холбогдсон. Ажиллуулаагүй runtime-ийн хязгаарыг BUILD_STATUS-аас тулга.'),
])
edit(BASE / 'AI_AUTHORING_GUIDE.md', [
    ('Энэ багцын одоогийн хүсэлт нь **маш сайн төлөвлөгөө**.',
     '2026-11-11-ний хүсэлт нь төлөвлөгөө; 2026-11-12-ны шинэ хүсэлтээр эхэлж2026-11-13-нд288бүтэн хичээл бэлтгэсэн. Одоогийн бодит тайланг BUILD_STATUS-аас тулга.'),
    ('Одоогоор эдгээр нь plain Markdown төлөвлөгөө; dashboard-ийн бэлэн хичээлийн тоонд нэмэхгүй.',
     'Одоо бодит бүтэн Markdown хичээлүүд dashboard/Bases/reader-д каталогийн хоёр дүрслэлээр бүртгэлтэй. Шинэ төлөвлөсөн хоосон нэгжийг бэлэн материал гэж нэмэхгүй.'),
])
edit(BASE / 'PLAN.md', [
    ('Энэ нь **дараагийн материал бичих ажлын** санал; өнөөдөр 288 бүтэн хичээл бичигдсэн гэсэн үг биш.',
     'Энэ нь анхны материал бичих дарааллын санал. 2026-11-13-нд288бүтэн нэгж бэлтгэсэн; шалгасан/ажиллуулаагүй хүрээг BUILD_STATUS-аас тулгана.'),
    ('Шинэ багцын төлөвлөгөөг dynamic dashboard-ийн бэлэн хичээл/суралцсан бүртгэл рүү оруулаагүй.',
     'Бүтэн288нэгжийг dynamic dashboard/Bases-ийн каталогт холбоно; төлөвлөгөө/материал бэлтгэлээр суралцсан record/session/минут үүсгэхгүй.'),
])
print('Updated34course inventory, reader shelf, current navigation and future-AI guidance')

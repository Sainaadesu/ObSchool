"""Refresh preparation inventory from actual files; never writes learner records."""
from pathlib import Path
import json
import re

BASE = Path(__file__).resolve().parents[1]
index = json.loads((BASE / 'course-index.json').read_text(encoding='utf-8'))
rows, courses = [], []
for course in index['courses']:
    code = course['code']
    folder = BASE / 'courses' / code
    lessons = sorted((folder / 'lessons').glob(f'{code}-*.md'))
    planned = re.findall(rf'^\|\s*({code}-\d+)\s*\|', (folder / 'PLAN.md').read_text(encoding='utf-8-sig'), re.M)
    actual = {path.stem for path in lessons}
    missing = [uid for uid in planned if uid not in actual]
    supports = {name: (folder / name).is_file() for name in ['README.md', 'SESSIONS.md', 'CHECKPOINT.md', 'BUILD_STATUS.md', 'lesson-manifest.json']}
    courses.append({'code': code, 'planned': len(planned), 'writtenFiles': len(lessons),
                    'missingIds': missing, 'supportFiles': supports})
    path = f'courses/{code}/README.md' if supports['README.md'] else f'courses/{code}/PLAN.md'
    rows.append(f"| [{code}]({path}) | {len(lessons)}/{len(planned)} | {'бүрдсэн' if all(supports.values()) else 'бүрдүүлж байна'} | [PLAN](courses/{code}/PLAN.md) · [SOURCES](courses/{code}/SOURCES.md) |")
total = sum(c['writtenFiles'] for c in courses)
state = {'date': '2026-11-13', 'objective': 'Prepare all 34 planned courses / 288 full units and Obsidian integration, without learner-progress invention',
         'status': 'in_progress', 'plannedCourses': 34, 'plannedUnits': 288,
         'writtenLessonFiles': total, 'completionProven': False,
         'remaining': ['Finish all planned lesson bodies and support files', 'Independent editorial/source/math/runtime reviews and fixes',
                       'Library JSON+Markdown catalog, course overviews, shelf and guide integration',
                       'Structural tests and native Obsidian navigation', 'Requirement-by-requirement final acceptance'],
         'courses': courses}
(BASE / 'research-notes/build-state.json').write_text(json.dumps(state, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
(BASE / 'BUILD_STATUS.md').write_text(f'''# Бэлтгэлийн бодит төлөв

2026-11-13 · [Нүүр](README.md) · [Нэгдсэн төлөвлөгөө](PLAN.md) · [Хамрах хүрээ](COVERAGE.md)

## Одоогийн ажлын хүрээ

Хэрэглэгчийн шинэ хүсэлтээр **34 курсийн288төлөвлөсөн нэгжийг бүтэн хичээл болгох ажил үргэлжилж байна. Одоогоор {total} хичээлийн эх файл бичигдсэн.** Файлын тоо нь бүх редакц/runtime/native шалгалт дууссан тоо биш. Материалын бүрэн дуусалт **хараахан нотлогдоогүй**; [ажлын төлөв](research-notes/build-state.json)-д яг дутууIDбий.

Анхны2026-11-11төлөвлөгөө/0хичээлийн snapshot нь `.obsidian/library-audit/extended-lessons-2026-11-12/before/`-д хадгалагдсан. Одоогийн ахиц нь зөвхөн материалын бэлтгэл; root PROGRESS/хувийн READING-д суралцсан record/session/минут зохиогоогүй.

| Курс | Бичсэн эх/төлөвлөсөн | README/суулт/шалгуур/төлөв/manifest | Төлөвлөгөө ба эх |
| --- | --- | --- | --- |
{chr(10).join(rows)}

## Дуусгах үлдсэн шалгалт

Бүх288нэгжийн агуулга, өөрworked example, шийдээгүй өөрчилсөн ажил, hint, ягэх/огноо/хязгаар, SESSIONS/CHECKPOINT, хоёр дахь педагогикийн аудит хэрэгтэй. Дараа нь каталогийн хоёр дүрслэл, курсийн танилцуулга, тавиур, холбоос/тоо/тооцоо/тохирох runtime, native Obsidian замыг тулгана. Тэдгээрийг хийгээгүй байхад бүрэн дууссан гэж тэмдэглэхгүй.

LAW: энгийнвеб403гарсан ч дараахердийнChromiumнээлтээр гурваналбанбүтэнэх200нээгдсэн; ягзаалт/огноонытайлбарбичигдсэн. Одоогийнхууль/огноо/хэрэглэххязгаар нь түүний [BUILD_STATUS](courses/LAW/BUILD_STATUS.md)-д. AIWEB: existingteacherfixturesfresh24backend/26frontend+build,realPG/HTTP/browserAPI/dependency/restoreшалгалттай; шинэlearnerapp/AT/live/Docker/Linux/hostedCIбатлаагүй.

Түүхэн төлөвлөгөөний595холбоос/473хамгаалсанфайлын шалгалт нь одоогийн шинэхичээлүүдийн баталгаа биш. Шинэ нотолгоо `research-notes/build-*` болон курсийн BUILD_STATUS-д тусад нь хадгалагдана.
''', encoding='utf-8')
print({'written': total, 'planned': 288, 'completionProven': False})

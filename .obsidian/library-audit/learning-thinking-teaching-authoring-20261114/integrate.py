"""One-time, additive integration of the reviewed 80 lesson sources.

Not a general catalog generator. Existing entries and learner files must match
the captured baseline. Reruns reject an already integrated catalog.
"""
from pathlib import Path
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[3]
AUDIT = Path(__file__).resolve().parent
BASE = ROOT / 'learning/learning-thinking-teaching'
BEFORE = json.loads((AUDIT / 'before.json').read_text(encoding='utf-8'))


def read(path):
    return path.read_text(encoding='utf-8-sig')


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(value, encoding='utf-8', newline='\n')


def dump(path, value):
    write(path, json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


META = {
 'SDL': (8, 'Бие даан суралцах ба өөрийн сурах замыг удирдах', 'Бие даан суралцах',
   ['Шалгаж болох зорилго, суурь, эхээ сонгох.', 'Шинэ сэдвийн өөрийн жижиг курс, бодит эхний циклээр маршрутаа засах.']),
 'READ': (8, 'Ном, эх материалыг ойлгож унших ба мэдлэг болгох', 'Унших ба ойлгох',
   ['Номын хэсгийн утга, нөхцөл, эхийн байршлыг хадгалж унших.', 'Хоёр холбоотой хэсгээс тэмдэглэлгүй тайлбар, шинэ хэрэглээний багц гаргах.']),
 'THINK': (8, 'Мэдлэгээрээ бодох, асуудлыг шинжлэх ба дүгнэлтээ шалгах', 'Үндэслэлтэй бодох',
   ['Асуулт, баримт, таамаг, эсрэг тайлбар, тохирох аргыг ялгах.', 'Хоёр домэйнд дүгнэлтээ нотолгоогоор гаргаж, шинэ нөхцөлөөр засах.']),
 'WORK': (8, 'Үр дүнтэй ажиллах ба өөрийн ажлыг удирдах', 'Ажлаа удирдах',
   ['Хэрэгтэй үр дүн, хамаарал, бодит боломж, эхлэх алхмаа тогтоох.', 'Нэг жижиг бодит ажлыг шалгаж дуусгаад, хийсэн/үлдсэнээ үнэнээр хүлээлцэх.']),
 'TEACH': (12, 'Мэддэг зүйлээ заах ба суралцагчийн ойлголтыг хөгжүүлэх', 'Заах арга',
   ['Оношлох ажил, зорилго–дасгал–шалгалтыг уялдуулах.', 'Жижиг хичээл зааж, буруу ойлголтод тохируулан засах; simulation/хүний үр дүнг ялгах.']),
 'EXPL': (8, 'Ойлгомжтой тайлбарлах, бичих ба дүрслэх арга', 'Тайлбарлах арга',
   ['Объект/үйлдэл/учраас эхэлсэн, нөхцөл хадгалсан тайлбар бүтээх.', 'Хоёр үзэгчид зориулж өөрчилж, үл ойлголцлыг баримтаар засах.']),
 'SPEAK': (10, 'Ярих, сонсох, илтгэх ба асуултад хариулах', 'Ярих ба илтгэх',
   ['Сонсож тодруулах, гол санаагаа үзэгчид тохируулж хэлэх.', 'Богино яриа, 5–7 минутын илтгэл, асуулт-хариулт ба бодит оролдлогын засвар хийх.']),
 'AIP': (18, 'AI-д ажил даалгах, материал бүтээлгэх ба чанарыг хянах', 'AI-д ажил даалгах',
   ['Ажлын гэрээ, контекст, эх, үе шат, шинэ сорилоор AI ажлыг удирдах.', 'Сургалтын, эхтэй тайлангийн, баримт/өгөгдөл/үзүүлэнгийн гурван өөр бүтээл шалгаж хүлээлцэх.']),
}


def main():
    for protected in ['PROGRESS.md', 'Library/Personal/READING.md',
                      'Library/System/catalog.json', 'Library/System/course-overviews.json']:
        assert digest(ROOT / protected) == BEFORE[protected], f'Baseline changed: {protected}'
    catalog_path = ROOT / 'Library/System/catalog.json'
    overview_path = ROOT / 'Library/System/course-overviews.json'
    catalog = json.loads(read(catalog_path))
    overview = json.loads(read(overview_path))
    old_entries = catalog['entries']
    old_courses = overview['courses']
    assert len(old_entries) == 629
    old_ids = {e['id'] for e in old_entries}
    new_entries = []
    new_courses = []
    staged = []
    next_order = max(e['order'] for e in old_entries)
    for code, (count, title, topic, outcomes) in META.items():
        folder = BASE / 'courses' / code
        for name in ['README.md', 'SOURCES.md', 'SESSIONS.md', 'CHECKPOINT.md', 'BUILD_STATUS.md']:
            assert (folder / name).is_file(), str(folder / name)
        lessons = sorted((folder / 'lessons').glob('*.md'))
        expected = [f'{code}-{n:02d}' for n in range(1, count + 1)]
        assert [p.stem for p in lessons] == expected
        for lesson in lessons:
            lesson_title = re.search(r'^# (.+)$', read(lesson), re.M)[1]
            assert lesson_title.startswith(lesson.stem + ' · ')
            assert lesson.stem not in old_ids
            assert not (ROOT / f'Library/Catalog/{lesson.stem}.md').exists()
            next_order += 1
            source = lesson.relative_to(ROOT).as_posix()
            prefix = folder.relative_to(ROOT).as_posix()
            entry = dict(id=lesson.stem, unitId=lesson.stem, title=lesson_title,
                path=source, course=code, courseTitle=title, shelf='05',
                shelfTitle='Сэтгэлгээ ба амьдралын ур чадвар', topics=[topic],
                order=next_order, primaryRoute=False, materialStatus='material_ready',
                sessions=prefix + '/SESSIONS.md', checkpoint=prefix + '/CHECKPOINT.md',
                materialEvidence=prefix + '/BUILD_STATUS.md',
                catalogPath=f'Library/Catalog/{lesson.stem}.md')
            new_entries.append(entry)
            quoted = lambda text: json.dumps(text, ensure_ascii=False)
            card = '\n'.join([
                '---', 'kind: course-entry', f'entry_id: {entry["id"]}',
                f'unit_id: {entry["unitId"]}', f'title: {quoted(lesson_title)}',
                f'course: {code}', f'course_title: {quoted(title)}', 'shelf: "05"',
                f'shelf_title: {quoted(entry["shelfTitle"])}', 'topics:', f'  - {quoted(topic)}',
                f'lesson: {quoted("[[" + source[:-3] + "]]")}',
                f'lesson_path: {source}', f'source_path: {source}',
                'material_status: material_ready', f'material_evidence: {entry["materialEvidence"]}',
                f'order: {next_order}', 'primary_route: false',
                f'sessions: {quoted("[[" + prefix + "/SESSIONS]]")}',
                f'checkpoint: {quoted("[[" + prefix + "/CHECKPOINT]]")}',
                'learning_status: Бүртгэлгүй', 'review_date:', 'study_minutes: 0',
                'progress_projection: true', '---', f'# {lesson_title}', '',
                f'[[{source[:-3]}|Хичээлийг нээх →]]', '',
                f'[[{prefix}/SESSIONS|Суулт ба давтлага]] · [[{prefix}/CHECKPOINT|Шалгуур]] · [[{prefix}/BUILD_STATUS|Шалгасан хүрээ]]', '',
                '[[Library/05 Сэтгэлгээ ба амьдралын ур чадвар|← Тавиур]] · [[AI Course Library|Суралцах төв]]', '',
                'Бүтэн сургалтын материал; эх, жишээ, бодит шалгалтын хилийг бэлтгэлийн тайлангаас унш.',
                'Суралцагчийн бодит ахиц [[PROGRESS]]-д; материал бэлтгэл нь суралцсан гэсэн үг биш.', ''])
            staged.append((ROOT / entry['catalogPath'], card))
        key = f'05:{code}'
        prerequisite = ('Программ бичих, долоон курсийг дуусгах шаардлагагүй. Жижиг эх/ажлаас 01–04-өөр эхэлнэ.' if code == 'AIP'
            else f'Эхлэх бодит чадвар ба хэрэгтэй суурийн нөхөлтийг {code}-ийн README, тухайн нэгжээс тулгана; өмнөх бүх курсийг заавал давтахгүй.')
        route = ('01–08 суурь → хэрэгтэй хэрэглээний салаа → 17; файл/урт ажилд 15/16. Бүтэн төгсөхөд гурван өөр төрлийн бүтээл.' if code == 'AIP'
            else 'Нэгжүүдийг доорх дарааллаар, SESSIONS-ийн өөрийн оролдлого/feedback, CHECKPOINT-ийн бодит нотолгоогоор үзнэ. Баталсан суурийг хэрэгцээгээр нөхнө.')
        prefix = folder.relative_to(ROOT).as_posix()
        new_courses.append(dict(key=key, shelf='05', course=code, title=title,
            audience='Өөрийн ирээдүйн суралцах, ажиллах, мэдлэг бүтээх чадварыг хөгжүүлэх уншигч.',
            outcomes=outcomes, prerequisite=prerequisite, route=route,
            sourceRefs=[prefix+'/README.md', 'learning/learning-thinking-teaching/AI_WORK_PLAN.md' if code=='AIP' else 'learning/learning-thinking-teaching/PLAN.md', prefix+'/CHECKPOINT.md']))
        entrance = f'''---
cssclasses:
  - library-dashboard
  - library-shelf
kind: course-entrance
course_key: "{key}"
---
# Курсийн танилцуулга

[[AI Course Library|← Суралцах төв]] · [[Library/Курсууд|Бүх курс]] · [[{prefix}/README|Энгийн хичээлийн индекс]]

```dataviewjs
await dv.view("Library/System/discover", {{mode:"courses",courseKey:"{key}"}});
```
'''
        entrance_path = ROOT / f'Library/Courses/05-{code}.md'
        assert not entrance_path.exists()
        staged.append((entrance_path, entrance))
    assert len(new_entries) == 80 and len(new_courses) == 8
    assert not {c['key'] for c in new_courses} & {c['key'] for c in old_courses}
    for path, content in staged:
        write(path, content)
    dump(catalog_path, {**catalog, 'generated': '2026-11-14', 'entries': [*old_entries, *new_entries]})
    dump(overview_path, {**overview, 'courses': [*old_courses, *new_courses]})
    result = json.loads(read(catalog_path))
    assert result['entries'][:len(old_entries)] == old_entries
    assert json.loads(read(overview_path))['courses'][:len(old_courses)] == old_courses
    for p in ['PROGRESS.md', 'Library/Personal/READING.md']:
        assert digest(ROOT / p) == BEFORE[p]
    dump(AUDIT / 'integration.json', dict(date='2026-11-14', oldEntries=len(old_entries),
        addedEntries=len(new_entries), totalEntries=len(result['entries']), addedCourses=8,
        totalCourses=len(old_courses)+8, oldEntriesPreserved=True, oldOverviewsPreserved=True,
        progressUnchanged=True, readingUnchanged=True, addedIds=[e['id'] for e in new_entries]))
    print(json.dumps({'added':len(new_entries), 'catalog':len(result['entries']),
                      'courses':len(old_courses)+8}, ensure_ascii=False))


if __name__ == '__main__':
    main()

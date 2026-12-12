"""Render authored lesson data; learner records and global catalog are never written."""
from pathlib import Path
import json
import re

BASE = Path(__file__).resolve().parents[1]
DATE = '2026-11-12'

def render(data_path):
    data = json.loads(Path(data_path).read_text(encoding='utf-8'))
    code = data['code']
    folder = BASE / 'courses' / code
    plan = (folder / 'PLAN.md').read_text(encoding='utf-8-sig')
    rows = {}
    for line in plan.splitlines():
        cells = [v.strip() for v in line.strip().strip('|').split('|')]
        if cells and re.fullmatch(code + r'-\d{2}', cells[0]):
            rows[cells[0]] = cells
    assert len(rows) == len(data['units']) == 8, (code, len(rows))
    lessons = folder / 'lessons'
    lessons.mkdir(exist_ok=True)
    manifest = []
    sessions = [f'# {code} — унших, хийх, шалгах суултууд\n', '[Курс](README.md) · [Шалгуур](CHECKPOINT.md)\n', 'Нэгжийн цаг нь дээд хязгаар биш. Доорх гурван суултыг бодит оролдлогоос шалтгаалж хувааж болно. Өмнөх ажил, тусламж, дараагийн алхмыг сурах үед л тэмдэглэнэ.\n']
    checkpoints = [f'# {code} — нэгж ба нэгдсэн бүтээлийн шалгуур\n', '[Курс](README.md) · [Нэгдсэн рубрик](../../ASSESSMENT.md)\n', 'Нэгж бүр ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2. Эхийн хүрээ, хувийн мэдээлэл, онош/эмчилгээ болон баримт зохиохгүй байх зайлшгүй нөхцөлийг оноогоор нөхөхгүй. Хариуг оролдлогоос өмнө өгөхгүй; хүссэн тохиолдолд assisted гэж ялгана.\n']
    readme = [f'# {code} — {data["title"]}\n', '[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн төлөв](BUILD_STATUS.md)\n', data['intro'] + '\n', 'Эндхийн кейс, тоо, яриа нь сургалтад зориулсан зохиомол жишээ. Эхээр нотолсон ерөнхий ойлголтыг зохиомол үр дүнгээс ялгаж уншина. Хичээл бэлэн болох нь суралцагч үзсэн, бие даан эзэмшсэн гэсэн үг биш.\n', '| Нэгж | Бүтэн хичээл | Хадгалах бүтээл |\n| --- | --- | --- |']
    for n, unit in enumerate(data['units'], 1):
        uid = f'{code}-{n:02}'
        row = rows[uid]
        title = row[1]
        artifact = row[3]
        unit = {**unit}
        unit.setdefault('goal', f'Энэ нэгжийн ойлголтыг өгсөн ба өөрчилсөн кейст хэрэглэж, дараах бүтээлийг гаргана: {artifact}')
        unit.setdefault('prior', data.get('prior', 'Ажигласан зүйл ба өөрийн тайлбарыг тус тус нэг өгүүлбэрээр хэл. Дутуу нэрийг доорх жишээнд нь нөхнө.'))
        unit.setdefault('check', f'{artifact} гэсэн гаралт бодитоор бий эсэхийг тулга. Гол алхмын учрыг тайлбарласан, эсрэг тохиолдол ба хэмжээгүй/батлаагүй хэсэг тодорхой, өөрчилсөн бие даасан ажлын нөхцөлд өмнөх аргыг үндэслэлтэй тохируулсан байх.')
        unit.setdefault('sessionWork', f'{title} сэдвийн жишээнд үйл явц ба дүгнэлтийн холбоог зураглах.')
        if isinstance(unit['source'], str):
            unit['source'] = data['sources'][unit['source']]
        source = unit['source']
        extra_sources = [data.get('sources', {}).get(s, s) if isinstance(s, str) else s for s in unit.get('extraSources', [])]
        prior = f'{code}-{n-1:02}.md' if n > 1 else '../README.md'
        nxt = f'{code}-{n+1:02}.md' if n < 8 else '../CHECKPOINT.md'
        body = f'''---
course_id: {code}
unit_id: {uid}
material_status: source_checked
prepared_date: {DATE}
---
# {uid} · {title}

[Курс](../README.md) · [Суулт](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Өмнөх]({prior}) · [Дараах]({nxt})

## Энэ нэгжээр хийх зүйл

{unit['goal']}

Өмнөх ойлголтоо шалгах: {unit['prior']}

## Бодит зүйлээс эхэлье

{unit['case']}

## Үйл явц ба утга

{unit['explain']}

## Багшийн жишээг алхамчлан үзье

{unit['worked']}

## Эндүүрэл ба хэрэглэх хязгаар

{unit['limit']}

## Тусламжтай нэг ажил

{unit['guided']}

Эхний сэжүүр: {unit['hint']}

## Өөрчилсөн бие даасан ажил

{unit['independent']}

Өөрийн ажлаа `practice/extended-curriculum/{code}/{uid}/`-д эсвэл өөрийн тэмдэглэлд хадгал. Энэ хавтсыг багш хийсэн хариугаар урьдчилан бөглөөгүй. Хүлээх бүтээл: **{artifact}**. Эхний оролдлогоо хадгалж, авсан тусламжийг нэрлэ; бэлэн жишээ хуулсан ажлыг бие даасан гэж үнэлэхгүй.

## Шалгах, засах, эргэн санах

{unit['check']}

Засахдаа эхний дутуу холбоог тэмдэглээд тухайн алхмыг дахин хий. Дараагийн суултад жишээг харалгүй гол үйл явцыг сэргээ; 1–2 долоо хоногийн дараа өөр нөхцөлд дахин хэрэглэ. Дахин санах өдрийг бодит оролдлогын дараа тогтооно. Материал уншсан болон өөрчилсөн ажилд бие даан хэрэглэсэн хоёр нотолгоог ялгана.

## Эх ба шалгасан хүрээ

- [{source['name']}]({source['url']}) — **{source['section']}**. Нээж шалгасан: {DATE}. {source.get('scope', 'HTML тайлбарын сонгосон хэсэг нээгдсэн; бүх ном, эхийн бүх судалгааг мөр бүрээр аудит хийгээгүй.')}
- Жишээний өөрчлөлт: {unit.get('adaptation', 'Дээрх кейс, нэр, өгөгдөл, ажлын нөхцөлийг энэ номын санд зориулж шинээр зохиосон; эхийн өгүүлбэр, зураг, дасгалыг хуулбарлаагүй.')}
- Ажиллуулалт: {unit.get('runtime', 'Кодын лаборатори биш; жишээг тайлбар, гараар мөрдөх түвшинд боловсруулсан. Хүн оролцсон бодит судалгаа, төхөөрөмжийн хэмжилт, эмнэлгийн үнэлгээ хийгээгүй.')}
- Материалын үнэлгээ: зохиогчийн хоёр дахь тайлбарын хяналт хийсэн; тусдаа нэгдсэн хяналтын бодит хүрээг [BUILD_STATUS](../BUILD_STATUS.md)-аас харна. Суралцагчийн record/session/минут өөрчлөөгүй.
'''
        for extra in extra_sources:
            line = f'- [{extra["name"]}]({extra["url"]}) — **{extra["section"]}**. Нээж шалгасан: {DATE}. {extra.get("scope", "Сонгосон HTML тайлбар нээгдсэн; бүх судалгааг дахин шинжлээгүй.")}\n'
            body = body.replace('- Жишээний өөрчлөлт:', line + '- Жишээний өөрчлөлт:')
        body = body.replace('.**.', '.**')
        (lessons / f'{uid}.md').write_text(body, encoding='utf-8')
        manifest.append({'id': uid, 'title': title, 'path': f'lessons/{uid}.md', 'sources': [dict(s, checkedDate=DATE) for s in [source, *extra_sources]], 'materialStatus': 'source_checked', 'editorialReview': 'author_second_pass', 'independentReview': 'pending_parent_review', 'runtimeLimits': unit.get('runtime', 'document_only_no_human_experiment')})
        readme.append(f'| {uid} | [{title}](lessons/{uid}.md) | {artifact} |')
        sessions.extend([f'\n## {uid}\n', f'1. **Ойлголт:** [{title}](lessons/{uid}.md), «Энэ нэгжээр хийх зүйл» → «Багшийн жишээг алхамчлан үзье». Ажил: {unit["sessionWork"]} Гаралт: тайлбар/зураг. Тусламж: жишээг хамт мөрдөх. Зогсох: гол холбоо ба нөхцөлийг өөрийн үгээр тайлбарласан эсвэл гацсан холбоог нэрлэсэн. Дараа: тусламжтай ажил.', f'2. **Хэрэглэх:** «Эндүүрэл ба хэрэглэх хязгаар» → «Тусламжтай нэг ажил». Ажил: өгсөн нэг кейс; гаралт: өөрийн оролдлого, авсан hint. Зогсох: гаралтаа шалгаж эхний алдаагаа зассан. Дараа: өөрчилсөн ажил.', f'3. **Шилжүүлэх:** «Өөрчилсөн бие даасан ажил» → «Эх ба шалгасан хүрээ». Ажил: шинэ нөхцөл дээр өөрөө шийдвэрлэх; гаралт: {artifact}. Тусламж: эхний оролдлогын дараа ганц hint. Зогсох: CHECKPOINT-ийн зайлшгүй нөхцөл хангагдсан эсвэл нэг нөхөх ажил тодорхой. Дараа: дараагийн нэгж/хожмын давтлага.'])
        checkpoints.extend([f'\n## {uid}\n', unit['check'], f'Бүтээл: {artifact}. Өөрчилсөн бие даасан ажлын тайлбар болон хэрэглэхгүй нөхцөлийн нэг жишээг заавал холбоно.'])
    readme.extend(['\n## Эхлэх, үргэлжлүүлэх\n', f'Эхний нэгж: [{code}-01](lessons/{code}-01.md). Нэг удаад нэг ажлыг хийж хариугаа шалгуулна. Бүх найман нэгжийн материалыг урьдчилан бэлтгэсэн; дараагийн нэгжийг уншсан гэж автоматаар тэмдэглэхгүй.', '\n## Дараагийн AI-д\n', 'PLAN-ийн зайлшгүй хамрах хүрээ, ASSESSMENT-ийн дөрвөн хэмжээс, SESSIONS-ийн яг гарчгийн хүрээг ашигла. Бодит оролдлогоор тайлбарын ачааллыг өөрчил. Эрүүл мэнд/хууль/үйлчилгээний шинэ мэдээлэл хэрэглэхдээ эхийг тухайн үед дахин нээ; энэ багцын шалгасан огноог өнөөгийн баталгаа гэж хуулж болохгүй.'])
    checkpoints.extend(['\n## Нэгдсэн бүтээл\n', data['capstone'], 'Курсийн PLAN-д байгаа бусад зайлшгүй шалгуурыг мөн тулгана. Сүүлчийн бүтээл сайн болсон нь өмнөх хараагүй чадваруудыг автоматаар тэнцүүлэхгүй. Хувийн мэдээлэл эсвэл бодит хүний хэмжилт авах шаардлагагүй.'])
    (folder / 'README.md').write_text('\n'.join(readme)+'\n', encoding='utf-8')
    (folder / 'SESSIONS.md').write_text('\n'.join(sessions)+'\n', encoding='utf-8')
    (folder / 'CHECKPOINT.md').write_text('\n'.join(checkpoints)+'\n', encoding='utf-8')
    (folder / 'lesson-manifest.json').write_text(json.dumps({'schemaVersion':1,'course':code,'preparedDate':DATE,'lessonCount':8,'lessons':manifest},ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
    (folder / 'BUILD_STATUS.md').write_text(f'# {code} — бэлтгэлийн бодит төлөв\n\n{DATE}: 8/8 бүтэн Markdown нэгж, README, SESSIONS, CHECKPOINT, lesson-manifest бэлтгэсэн. Курсийн өмнөх PLAN/SOURCES-ийг хадгалсан.\n\nМатериалын хаалга: `source_checked`, зохиогчийн хоёр дахь педагогикийн хяналт хийсэн. Тусдаа эцсийн review-г нэгдсэн тайлангаас тулгана; одоогоор parent review хүлээж байна.\n\nШалгасан хүрээ: эхийн сонгосон HTML хэсэг, тайлбарын шатлал, шинэ нэрийн утга, worked example/бие даасан ажлын ялгаа, зайлшгүй хязгаар; локал ID/файл/холбоосыг build-human verification-аар тулгана.\n\nХийгдээгүй: хүн оролцсон туршилт, клиник онош/эмчилгээ, бүх үйлчилгээний live тохиргоо, бодит судалгааны үр дүн, суралцагчийн эзэмшил. Кодгүй материалд хиймэл runtime coverage гаргаагүй. Эхийн яг URL/хэсэг ба ажиллагааны хүрээ нэгж бүрд бий.\n\nАхиц: root PROGRESS болон хувийн READING-д бичилт хийгээгүй.\n',encoding='utf-8')
    print(code, len(manifest), 'lessons rendered')

if __name__ == '__main__':
    import sys
    for target in sys.argv[1:]:
        render(target)

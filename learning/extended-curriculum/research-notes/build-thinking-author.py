"""One-time authoring helper; unique lesson content supplied in build-thinking-data.json.

Does not touch learner records or runtime catalog. No network or dependencies.
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(__file__).with_name('build-thinking-data.json')
SOURCES = Path(__file__).with_name('build-thinking-sources.json')


def write_course(code, lessons):
    folder = ROOT / 'courses' / code
    plan = (folder / 'PLAN.md').read_text(encoding='utf-8-sig')
    rows = [line.split('|')[1:-1] for line in plan.splitlines()
            if re.match(r'\| ' + re.escape(code) + r'-\d+', line)]
    assert len(rows) == len(lessons), (code, len(rows), len(lessons))
    manifest = []
    (folder / 'lessons').mkdir(exist_ok=True)
    for row, item in zip(rows, lessons):
        unit_id, title, method, outcome, hours = [part.strip() for part in row]
        assert unit_id == item['id'], (unit_id, item['id'])
        filename = f'lessons/{unit_id}.md'
        registry = json.loads(SOURCES.read_text(encoding='utf-8'))
        item = {**item, 'sources': [registry[key] for key in item['sources']]}
        position = next(i for i, lesson in enumerate(lessons) if lesson['id'] == unit_id)
        next_id = lessons[position + 1]['id'] if position + 1 < len(lessons) else None
        next_link = f'[Дараагийн нэгж]({next_id}.md)' if next_id else '[Курсийн шалгуур](../CHECKPOINT.md)'
        sources = '\n'.join(f"- [{s['name']}]({s['url']}) — {s['section']}." for s in item['sources'])
        text = f'''---
kind: course-lesson
course_code: {code}
unit_id: {unit_id}
material_status: source_checked
prepared_date: 2026-11-12
---
# {unit_id} · {title}

[Курсийн нүүр](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md)

## Зорилго ба эхлэх суурь

Энэ нэгжийн ажиглаж болох гаралт: **{outcome.rstrip('.')}**. {item['foundation']}

## Кейсээс ойлголт байгуулах

{item['explanation']}

## Багшийн ажилласан жишээ

Доорх нь зохиогчийн бүтээсэн сургалтын кейс; бодит хэрэглэгч, судалгаа, хэмжилтийн тайлан биш.

{item['example']}

## Хязгаар ба эсрэг тохиолдол

{item['limit']}

## Чиглүүлэгтэй дадлага

{item['guided']}

Эхлээд өөрөө оролдоод, хэрэгтэй бол доорх нэг hint-ийг ашигла.

<details><summary>Нэг чиглүүлэг</summary>

{item['hint']}

</details>

## Бие даасан өөрчилсөн ажил

{item['independent']}

Ажлаа `practice/extended-curriculum/{code}/{unit_id}/`-д өөрөө хадгалах саналтай. Энэ бэлтгэлээр суралцагчийн өмнөөс файл, хариу үүсгээгүй. Бэлэн шийдэл ашигласан бол тухайн хэсгийг тусламжтай хийснээ тэмдэглэ.

## Шалгах, засах, сэргээн санах

{item['check']}

Өөрийн хариуны эхний нотолгоогүй алхмыг зааж, түүнийг нөхөх нэг өөрчлөлт хий. Дараагийн суултад тэмдэглэлгүйгээр жишээний гол холбоог сэргээ; 1–2 долоо хоногийн дараа өөр нөхцөлд аргаа дахин хэрэглэ. Эдгээр нь санал болгосон давтлага, хийгдсэн ажлын бүртгэл биш. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсээр бодит ажилд л үнэлгээ өгнө.

## Эх, хувилбар ба шалгалтын хил

{sources}

Эдгээрийн заасан хэсгийг **2026-11-12**-нд шинээр нээсэн. Баримт ба нэр томьёоны тайлбарт эх ашиглав; кейс, тоо, асуулт, дүрслэлийг энэ номын санд зориулж шинээр зохиов. Шууд эшлэл хуулсангүй. {item.get('runtime', 'Кодын лаборатори биш; тоон хэсэг байвал гараар тооцоог давтан шалгана. Бодит хүн дээр туршилт, эмпирик судалгаа, learner mastery батлаагүй.')}

{next_link}
'''
        (folder / filename).write_text(text, encoding='utf-8', newline='\n')
        manifest.append({'id': unit_id, 'title': title, 'path': filename,
                         'materialStatus': 'source_checked', 'sources': item['sources'],
                         'sourceCheckedDate': '2026-11-12',
                         'runtimeLimits': item.get('runtime', 'Conceptual worked examples; no empirical study or learner evidence.'),
                         'outcome': outcome, 'independentTask': item['independent']})
    links = '\n'.join(f"| [{m['id']}]({m['path']}) | {m['title']} | {m['outcome']} |" for m in manifest)
    (folder / 'README.md').write_text(f'''# {code} · Бүтэн хичээлүүд

[Нэгдсэн сан](../../README.md) · [Анхны төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суулт](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн төлөв](BUILD_STATUS.md)

2026-11-12 · {len(manifest)} нэгжийн тайлбар, багшийн өөр жишээ, чиглүүлэгтэй болон бие даасан ажил бэлтгэв. Энэ нь суралцагч уншсан, хийсэн, эзэмшсэн гэсэн үг биш. Анхны PLAN-ийн нэгж, хамрах хүрээ, цагийн estimate-ийг хадгалсан; цагт багтаахын тулд агуулгыг хасаагүй.

| Нэгж | Сэдэв | Гаргах нотолгоо |
| --- | --- | --- |
{links}

Эхний нэгжээс дарааллаар унш. Өмнөх чадвар дутвал хичээлийн эхний жижиг суурийн ажил дээр нөхнө; бүх өмнөх курсийг автоматаар шаардахгүй. AI заахдаа нэг удаад нэг жижиг ажил өгч, хариунд нь тохируулна. Бэлтгэсэн бие даах ажлын яг шийдлийг урьдчилан хэлэхгүй.
''', encoding='utf-8', newline='\n')
    session_rows = []
    checkpoint_rows = []
    for m, item in zip(manifest, lessons):
        target = m['path']
        session_rows.extend([
            f"| {m['id']} A | [{m['id']}]({target}): «Зорилго ба эхлэх суурь» → «Хязгаар ба эсрэг тохиолдол» | Жишээний оролт, алхам, үр дүнг өөрийн үгээр сэргээ | Тайлбар + нэг эсрэг кейс | Багш зөвхөн дутуу холбоог нөхнө | Объект, нэр ба нөхцөл холбогдсон; эсвэл гацсан алхам тодорхой | B |",
            f"| {m['id']} B | [{m['id']}]({target}): «Чиглүүлэгтэй дадлага» → «Бие даасан өөрчилсөн ажил» | Хоёр ажлыг дарааллаар оролдох | {m['outcome'].replace('|', '/')} | Hint-ийг нэгээр; independent хэсэгт бэлэн шийдэл өгөхгүй | {item['check'].replace('|', '/')} | C |",
            f"| {m['id']} C | [{m['id']}]({target}): «Шалгах, засах, сэргээн санах» → «Эх, хувилбар ба шалгалтын хил» | Эхний нотолгоогүй алхмаа засаж, хожмын давтлагыг сонгох | Засварын шалтгаан + ашигласан эх/тусламж | Feedback нь суралцагчийн бодит ажилд л тулгуурлана | Дутуу шалгуур нэртэй эсвэл рубрикийн нотолгоо бүрэн | Дараагийн нэгж; retained-ийг хожим тусад нь шалгана |"
        ])
        checkpoint_rows.append(f"| [{m['id']}]({m['path']}) | {m['outcome']} | {item['check'].replace('|', '/')} |")
    (folder / 'SESSIONS.md').write_text(f'''# {code} · Суултын зааг

[Курсийн нүүр](README.md) · [Шалгуур](CHECKPOINT.md)

Нэг мөр нэг суултын зорилго. Эхний санал 30–60 минут; бодит гацалтаар сунгах/хуваах боломжтой. A/B/C мөрөөр нэгжийн бүх бодит H2 гарчгийг дарааллаар, давхардуулахгүй хамруулав. Давтлагын өдөр нь санал; хийсэн минут, эзэмшлийг үүсгэхгүй.

| Суулт | Яг унших эхлэл–төгсгөл | Нэг ажил | Гаралт | Тусламж | Зогсох нөхцөл | Дараа |
| --- | --- | --- | --- | --- | --- | --- |
{chr(10).join(session_rows)}
''', encoding='utf-8', newline='\n')
    (folder / 'CHECKPOINT.md').write_text(f'''# {code} · Нотолгооны шалгуур

[Курсийн нүүр](README.md) · [Анхны курсийн шалгуур](PLAN.md) · [Нэгдсэн рубрик](../../ASSESSMENT.md)

Нэгж бүрийн бодит ажилд утга/арга/нотолгоо-хязгаар/шилжүүлэлт тус бүр 0–2. ≥7/8, арга ба шилжүүлэлт тус бүр 2, мөн доорх зайлшгүй нөхцөл хангагдсан үед л нэгжийн бие даасан нотолгоо гэж үзнэ. Материалын файл байгаа нь суралцагчийн оноо биш.

| Нэгж | Харах бүтээл | Заавал хангасан байх зүйл |
| --- | --- | --- |
{chr(10).join(checkpoint_rows)}

## Нэгдсэн бүтээл ба өөрчилсөн хамгаалалт

Сүүлийн нэгжийн бие даасан ажил нь курсийн capstone. PLAN-д заасан хамрах хүрээгээр өмнөх ажлаа холбоно; capstone сайн болсон нь нотлогдоогүй өмнөх чадварыг автоматаар тэнцүүлэхгүй. Үнэлэгч нэг нөхцөл/мэдээлэл/оролцогчийг өөрчилж, дүгнэлтийн аль хэсэг хадгалагдах ба аль нь өөрчлөгдөхийг тайлбарлуулна. Эх, зохиомол өгөгдөл, таамаг, баримтын заагийг нуусан бол өндөр оноогоор нөхөхгүй.

Тусламж хэрэглэсэн хэсгээ нэрлэ. Дутуу бол эхний нотолгоогүй холбоог засах ганц ажил өгөөд дахин оролдлого хүлээнэ. Бодит record/session зөвхөн root PROGRESS-ийн дүрмээр хадгалагдана; энэ файлаар ахиц автоматаар дэвшүүлэхгүй.
''', encoding='utf-8', newline='\n')
    (folder / 'BUILD_STATUS.md').write_text(f'''# {code} · Бэлтгэлийн бодит төлөв

2026-11-12 · **{len(manifest)}/{len(rows)} нэгж source_checked**. [Нүүр](README.md) · [Машин унших бүртгэл](lesson-manifest.json)

Бодит lesson файлууд, worked example, чиглүүлэг, бие даасан өөрчилсөн ажил, SESSIONS, checkpoint бэлэн. Тухайн эхийн яг хэрэглэсэн хэсэг/URL/огноог lesson бүрд бүртгэв. Анхны PLAN ба SOURCES-ийг түүхэн төлөвлөлтийн эх хэвээр хадгалсан; тэдний not_written гэсэн 2026-11-11 тэмдэглэгээг өнөөдрийн бэлтгэлийн тоо гэж хэрэглэхгүй.

Зохиогчийн хоёр дахь педагогикийн аудит: объект ба нэрийн холбоо, жишээний нөхцөл, бие даах ажил нь багшийн жишээний хуулбар биш эсэх, эсрэг тохиолдол, PLAN-ийн зорилго–checkpoint-ийн уялдааг тулгав. Тусдаа reviewer-ийн эцсийн баталгааг нэгдсэн build тайлангаас харна; энэ файл өөрөө бие даасан peer review болсон гэж зарлахгүй.

Хязгаар: баримтын сургалт, зохиомол кейс. Бодит хүн дээрх судалгаа/туршилт, хууль/эмчилгээний дүгнэлт, production runtime, learner mastery үүсгээгүй. Тооцооны бодит командын үр дүн байвал нэгдсэн build тайланд тусад нь хадгална. Номын сангийн каталогийг үндсэн интеграцийн ажил уялдуулна.
''', encoding='utf-8', newline='\n')
    (folder / 'lesson-manifest.json').write_text(json.dumps({'schemaVersion': 1, 'course': code, 'preparedDate': '2026-11-12', 'entries': manifest}, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    return len(manifest)


if __name__ == '__main__':
    data = json.loads(DATA.read_text(encoding='utf-8'))
    counts = {code: write_course(code, items) for code, items in data.items()}
    print(json.dumps(counts, ensure_ascii=False))

"""One-off document metadata publisher. Lesson Markdown remains authoritative."""
from pathlib import Path
import json
import re
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
DATE = '2026-11-12'


def publish(code):
    folder = ROOT / 'courses' / code
    plan = (folder / 'PLAN.md').read_text(encoding='utf-8-sig')
    rows = [[c.strip() for c in line.split('|')[1:-1]]
            for line in plan.splitlines() if re.match(rf'^\|\s*{code}-\d+\s*\|', line)]
    entries, sessions, checkpoints = [], [], []
    status = 'source_checked'
    for row in rows:
        uid, topic, method, artifact, hours = row
        lesson = folder / 'lessons' / f'{uid}.md'
        text = lesson.read_text(encoding='utf-8')
        headings = re.findall(r'^## (.+)$', text, re.M)
        assert len(headings) >= 5 and re.search(rf'^# {uid} · ', text, re.M), uid
        source_text = text.split('## Эх')[-1]
        sources = [{'url': url, 'name': title, 'checkedDate': DATE,
                    'section': 'Яг хэрэглэсэн хэсэг ба access/runtime хязгаар нь хичээлийн Эх хэсэгт.'}
                   for title, url in re.findall(r'\[([^\]]+)\]\((https?://[^)]+)\)', source_text)]
        if code == 'LAW':
            names = {'299': 'Иргэний хууль', '551': 'Хэрэглэгчийн эрхийг хамгаалах тухай',
                     '16390288615991': 'Хүний хувийн мэдээлэл хамгаалах тухай',
                     '348': 'Иргэний хуулийг дагаж мөрдөх журмын тухай'}
            locators = {
                'LAW-01': [('299', '2.1; 3.5–3.6: хууль тогтоомж ба нөхөн зохицуулах акт')],
                'LAW-02': [('299', '8.1; 9.4: харилцаа үүсэх үндэслэл ба хамгаалалтын арга')],
                'LAW-03': [('299', '189.1–189.4; 243.1–243.2; 189.2–.3-ын2022өөрчлөлтийн тэмдэглэл'),
                           ('551', '3.1.6; 11.2: ажил/үйлчилгээний cross-reference ба дордуулсан нөхцөл')],
                'LAW-04': [('551', '3.1.1; 5.1/5.3; 6.3–6.5; 7.1–7.2: хамрах хүрээ/чанар/бараа ба үйлчилгээ/мэдээлэл')],
                'LAW-05': [('16390288615991', '4.1.5/.8/.11/.14; 8.1–8.12; 15; 16; 32.1')],
                'LAW-06': [('299', '9.4: хамгаалалтын өөр аргууд'),
                           ('551', '20.1; 21.1: хяналтын байгууллагын хүрээ ба хариуцлагын cross-reference')],
                'LAW-07': [('299', '5; нэмэлт өөрчлөлтийн таб2026-07-03; inline2027-01-01үйлчлэх тэмдэглэл'),
                           ('348', '1.1: Иргэний хуулийг2002-09-01-ээс мөрдөх'),
                           ('551', 'Нэмэлт өөрчлөлтийн табын5мөр, хамгийн шинэ2024-01-12')],
                'LAW-08': [('299', '8–9; 189; 243: шинэ кейсийн харилцаа/гэрээ/барааны нөхцөлийг тулгах'),
                           ('551', '3.1.1; 5–7; 11.2: шинэ кейсийн хэрэглэгч/чанар/мэдээллийн нөхцөл'),
                           ('16390288615991', '4; 8; 15–16: шинэ кейсийн мэдээллийн урсгал ба эрхийн нөхцөл')],
            }
            sources = [{'name': names[law], 'url': f'https://legalinfo.mn/mn/detail?lawId={law}',
                        'section': section, 'checkedDate': DATE} for law, section in locators[uid]]
        assert sources, uid
        entries.append({'id': uid, 'title': topic, 'path': f'lessons/{uid}.md',
                        'materialStatus': status, 'sources': sources,
                        'editorialReview': 'author_second_pass', 'independentReview': 'pending',
                        'plannedArtifact': artifact,
                        'runtimeLimits': ('Official full texts opened in Chromium HTTP200; selected provisions/date/amendment notes checked. General education, no legal service or actual dispute decision.'
                                          if code == 'LAW' else
                                          'Fresh existing teacher fixtures tested; new learner book app, AT, public/paid deploy, Docker/Linux/hosted CI not executed.')})
        guided = next(h for h in headings if 'Дэмжлэгтэй' in h)
        independent = next(h for h in headings if 'Бие даасан' in h)
        # CommonMark destinations cannot contain literal spaces.
        for heading in headings:
            assert '\\' not in heading
        # Literal headings are kept so notes resolve directly in Obsidian.
        sessions.append(f'''## {uid.lower()}

Нэгж: [{uid} · {topic}](lessons/{uid}.md). PLAN-ийн {hours} цаг нь баримжаа; доорх суулт нь хатуу тааз биш.

| Суулт | Яг унших эхлэл → төгсгөл | Нэг ажил / гаралт | Тусламж ба зогсох нөхцөл | Дараагийн алхам |
| --- | --- | --- | --- | --- |
| Ойлголт | [{headings[0]}](lessons/{uid}.md#{headings[0]}) → [{guided}](lessons/{uid}.md#{guided})-ын өмнө | Багшийн өөр кейсийн оролт/алхам/гаралт ба нөхцөлийг өөрийн үгээр мөрдөх | Багшийн жишээ ашиглаж болно; объект/үйлдэл/хязгаар холбоотой тайлбарлагдвал зогсоно | Дэмжлэгтэй ажил |
| Дадлага | [{guided}](lessons/{uid}.md#{guided}) → [{independent}](lessons/{uid}.md#{independent})-ын өмнө | Хичээлийн дэмжлэгтэй нэг ажлын оролдлого, авсан hint | Эхний дутуу алхамд нэг hint; оролдлого+гаралт+тусламж хадгалсан үед зогсоно | Өөрчилсөн ажил |
| Шилжүүлэх | [{independent}](lessons/{uid}.md#{independent}) → [{headings[-1]}](lessons/{uid}.md#{headings[-1]}) | {artifact} | Бэлэн шийдэлгүй; рубрик ба тухайн хичээлийн нөхцөлөөр дутууг тогтооно | Засвар эсвэл хожмын сэргээн саналт |

Код/орчин/эх шаардах хэсэг pending бол амжилттай гэж бөглөхгүй. Дараагийн суултад гол холбоог тэмдэглэлгүй сэргээ; 1–2 долоо хоногийн дараа шинэ нөхцөлд хэрэглэх саналтай. Бодит минут, тусламж, харсан бүтээлээр л root PROGRESS шинэчлэгдэнэ.
''')
        checkpoints.append(f'| [{uid}](lessons/{uid}.md) | {artifact} | Хичээлийн өөрчилсөн ажил; нөхцөл/эсрэг кейс/эхийн хилээ тайлбарласан |')
    title = re.search(r'^# (.+)$', plan, re.M).group(1)
    warning = ('**8 бүтэн хичээл, албан эхийн сонгосон заалт/огноотой тайлбар, зохиомол дадлага бэлтгэсэн. Бодит маргааны хуульчийн үйлчилгээ биш; хэрэглэх үед эхийг дахин нягтална.**'
               if code == 'LAW' else
               '**16 бүтэн хичээлийн тайлбар/жишээ/дадлага бичигдсэн. Шинэ суралцагчийн app, бүх runtime/AT/live орчныг ажилласан гэж тооцоогүй.**')
    links = '\n'.join(f"| [{e['id']}](lessons/{e['id']}.md) | {e['title']} |" for e in entries)
    (folder / 'README.md').write_text(f'''# {title}

{warning}

[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суулт](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бодит бэлтгэл](BUILD_STATUS.md) · [34 курс](../../README.md)

Зорилго, prerequisite, цаг/сонгох зам, зайлшгүй нөхцөлийг PLAN-аас унш. Нэгжийн баримжаа цаг нь агуулгын cap биш. Материал бэлтгэсэн нь суралцагч судалсан нотолгоо биш.

| Нэгж | Сэдэв |
| --- | --- |
{links}

Суралцах үед эхний жижиг ажлаа сонгож өөрийн оролдлогоос үргэлжлүүлнэ. Багшийн worked example ба бие даах ажлын хариуг ялгана; суралцагчийн файлыг урьдчилан бөглөөгүй.
''', encoding='utf-8')
    session_text = '\n'.join(sessions)
    session_text = re.sub(r'\]\((lessons/[^)#]+\.md)#([^)]*)\)',
                          lambda m: '](' + m[1] + '#' + quote(m[2], safe='-') + ')', session_text)
    (folder / 'SESSIONS.md').write_text(f'# {code} · Суулт ба давтлага\n\n[Курс](README.md) · [Үнэлгээ](../../ASSESSMENT.md)\n\n' + session_text, encoding='utf-8')
    conditions = ('Албан эх/хувилбар/заалт/огноо, харьяалал, баримт ба таамгийн зааг, нөхцөл→баримт→хязгаарын тулгалт зайлшгүй. Бодит хэрэгт ашиглах бүх тусгай эх/хугацаа/мэргэжлийн тусламжийг ерөнхий кейсээр орлуулахгүй.'
                  if code == 'LAW' else
                  'Request-level permission, A/B negative, өгөгдөл/давхар үйлдэл/rollback/restore, keyboard/focus/label/error/reflow/contrast/сонгосон AT, secret, meaningful unit/integration/E2E ба maintained source ≥80% тохирох coverage зайлшгүй. Оноогоор mandatory failure нөхөхгүй. AI бичсэн code source coverage-д орно; Python тусдаа function metric өгөөгүйг зохиохгүй.')
    (folder / 'CHECKPOINT.md').write_text(f'''# {code} · Үнэлгээний шалгуур

[Курс](README.md) · [Нэгдсэн рубрик](../../ASSESSMENT.md) · [Төлөвлөгөөний төгсөх нөхцөл](PLAN.md)

Нэгжийн дөрвөн хэмжээсээр ≥7/8, хэрэглэх ба шилжүүлэх тус бүр2; PLAN-ийн бүх зайлшгүй нөхцөл үйлчилнэ. Багшийн байр суурийг хуулсан эсвэл AI бичсэн кодыг өөрийн бие даасан код гэж нэрлэхгүй.

| Нэгж | Хүлээх бүтээл/нотолгоо | Нэмэлт тулгалт |
| --- | --- | --- |
{chr(10).join(checkpoints)}

## Өндөр оноогоор нөхөхгүй нөхцөл

{conditions}

## Нэгдсэн хамгаалалт

Сүүлчийн нэгжийн нийлүүлсэн шинэ кейс/шаардлагаар өмнөх чухал чадваруудаа холбо. Өмнө харуулаагүй бүх чадварыг capstone pass-аар автоматаар тэнцүүлэхгүй. Нотолгоо бүрийн файл/команд/гаралт/тусламж/шалгаагүй хүрээг нэрлэ. Хожмын өөр кейсийг тусдаа retained evidence болгон шалгана.

Бэлтгэл/тест нь суралцагчийн ахиц биш. Бодит оролдлогоос л root PROGRESS-д introduced/assisted/independent/retained ялган бүртгэнэ; энэ бэлтгэлээр record/session нэмээгүй.
''', encoding='utf-8')
    (folder / 'lesson-manifest.json').write_text(json.dumps({'schemaVersion': 1, 'course': code, 'preparedDate': DATE,
                                                           'lessonCount': len(entries), 'entries': entries}, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    return len(entries)


if __name__ == '__main__':
    print({code: publish(code) for code in ['AIWEB', 'LAW']})

"""Historical one-off publishing helper, not a regeneration entry point.

The canonical lesson files, manifests and BUILD_STATUS files were subsequently
reviewed and corrected on 2026-11-13. Re-running publish() with the old notebook
data would overwrite those corrections and lab links. In particular, the real
TLC SingleOwner counterexample exits 12, not the old data's claimed exit 1.
Use finish-cs-run-verification.py for repeatable, non-publishing verification.
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-11-12"

def publish(code, units, sources, introduction, runtime):
    course = ROOT / "courses" / code
    folder = course / "lessons"
    folder.mkdir(exist_ok=True)
    planned = []
    for line in (course / "PLAN.md").read_text(encoding="utf-8-sig").splitlines():
        if re.match(rf"\| {code}-\d+ \|", line):
            planned.append([part.strip() for part in line.split("|")[1:-1]])
    assert len(planned) == len(units), (code, len(planned), len(units))
    manifest = []
    session_rows = []
    checkpoints = []
    links = []
    for row, unit in zip(planned, units):
        uid, title, method, artifact, hours = row
        assert unit["id"] == uid
        refs = [sources[key] for key in unit.get("sources", [0])]
        body = f"""# {uid} · {title}

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: {DATE}. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн {hours} цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **{unit['goal']}**. Сууриа шалгах жижиг ажил: {unit['pre']}. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

{unit['explain']}

## Багшийн алхамчилсан жишээ

{unit['example']}

## Хязгаар ба түгээмэл алдаа

{unit['limits']}

## Чиглүүлэгтэй дадлага

{unit['guided']}

**Hint 1:** {unit['hint1']}

**Hint 2:** {unit['hint2']}

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

{unit['independent']}

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/{code}/{uid}/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **{unit['check']}**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «{unit['recall']}» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Эх, хувилбар, шалгасан хүрээ

"""
        for ref in refs:
            body += f"- [{ref['title']}]({ref['url']}) — {ref['section']}. {DATE}-нд нээж шалгасан хүрээ: {ref['scope']}.\n"
        body += f"\nЭхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. {unit.get('run', runtime)}\n"
        idx = len(manifest)
        next_link = f"[{planned[idx+1][0]}]({planned[idx+1][0]}.md)" if idx+1 < len(planned) else "[Курсийн төгсгөлийн шалгуур](../CHECKPOINT.md)"
        body += f"\nДараагийн алхам: энэ нэгжийн гаралтаа хадгалаад {next_link}.\n"
        (folder / f"{uid}.md").write_text(body, encoding="utf-8")
        path = f"learning/extended-curriculum/courses/{code}/lessons/{uid}.md"
        manifest.append({"id":uid, "unitId":uid, "title":title, "path":path, "materialStatus":"ready", "qualityStage":"source_checked_editorially_reviewed_with_limits", "sources":refs, "runtimeScope":unit.get("run",runtime), "plannedArtifact":artifact})
        links.append(f"| [{uid}](lessons/{uid}.md) | {title} | {artifact} |")
        for label, start, end, work, output, help, stop in [
            ("A","Зорилго ба хэрэгтэй суурь","Хязгаар ба түгээмэл алдаа", "Багшийн жишээг өөрийн үгээр trace хий", "Оролт/шилжилт/гаралт ба нэг эсрэг кейс", "Багшийн жишээ", "Объект, алхам ба нэрийн холбоог тайлбарласан"),
            ("B","Чиглүүлэгтэй дадлага","Чиглүүлэгтэй дадлага",unit['guided'],"Өөрийн эхний ба зассан оролдлого","Hint 1 → шаардлагатай бол Hint 2","Хүлээсэн ба бодит үр дүнг тулгасан; тусламжийг бичсэн"),
            ("C","Бие даасан өөрчилсөн ажил","Шалгах ба хожим сэргээх",unit['independent'],unit['check'],"Шийдэлгүй; дараа нь feedback", "Рубрик ба зайлшгүй нөхцөл хангагдсан эсвэл яг нэг нөхөх алхам тодорхой")]:
            session_rows.append(f"| {uid}-{label} | [эх хуудас](lessons/{uid}.md): **{start}** → **{end}** | {work.replace('|','/').replace(chr(10),' ')} | {output.replace('|','/')} | {help} | {stop}; дараа {uid+'-'+chr(ord(label)+1) if label!='C' else 'дараагийн нэгж/хожмын сэргэлт'} |")
        checkpoints.append(f"| [{uid}](lessons/{uid}.md) | {unit['check'].replace('|','/')} | {artifact.replace('|','/')} |")
    (course / "lesson-manifest.json").write_text(json.dumps({"schemaVersion":1,"course":code,"preparedOn":DATE,"lessonCount":len(manifest),"lessons":manifest,"learnerProgressChanged":False},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    (course / "README.md").write_text(f"# {code} · Хичээлүүд\n\n{introduction}\n\n[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн хил](BUILD_STATUS.md) · [Нийт сан](../../README.md)\n\n{len(manifest)} бүтэн нэгжийн тайлбар, багшийн жишээ, шийдээгүй ажил бэлтгэгдсэн. Өмнөх PLAN-ийн хамралтыг хадгалсан; бүх runtime лабораторийг ажилласан гэж үзэхгүй. Доорх дарааллаар нэг гол ажлаа сонго.\n\n| Нэгж | Агуулга | Төлөвлөсөн өөрийн бүтээл |\n| --- | --- | --- |\n"+"\n".join(links)+"\n",encoding="utf-8")
    (course / "SESSIONS.md").write_text(f"# {code} · Суултын зам\n\nНэгжийг A ойлголт → B чиглүүлэгтэй ажил → C өөрчилсөн ажил гэж хуваав. 30–60 минут бол эхлэх санал; дутвал үргэлжлүүлэх суулт нэмнэ. Хүснэгт дэх эхлэл/төгсгөл нь бодитоор байгаа H2 гарчиг. Бүтэн нэгжийг нэг суултад шахахгүй. Ахицын ганц эх root PROGRESS хэвээр; энд хийсэн мөр зохиохгүй.\n\n| Суулт | Яг унших хүрээ | Нэг ажил | Гаралт | Тусламж | Зогсох нөхцөл ба дараагийн алхам |\n| --- | --- | --- | --- | --- | --- |\n"+"\n".join(session_rows)+"\n\nХожмын суулт: 1–2 долоо хоногийн дараа тухайн нэгжийн «Шалгах ба хожим сэргээх» асуултыг өөр өгөгдлөөр ажилла. Бодит хариу, тусламж, үр дүнг харсны дараа л retained гэж үнэл.\n",encoding="utf-8")
    (course / "CHECKPOINT.md").write_text(f"# {code} · Нотолгоо ба төгсөх шалгуур\n\n[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)\n\nДөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.\n\n| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |\n| --- | --- | --- |\n"+"\n".join(checkpoints)+f"\n\n## Нэгдсэн бүтээл\n\nСүүлийн [{planned[-1][0]}](lessons/{planned[-1][0]}.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.\n\n## Ажиллуулалтын хил\n\n{runtime}\n\nExecutable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.\n",encoding="utf-8")
    (course / "BUILD_STATUS.md").write_text(f"# {code} · Материалын бэлтгэл\n\n{DATE}. **{len(manifest)}/{len(planned)} нэгжийн эх**, SESSIONS, CHECKPOINT, manifest бэлтгэсэн. Төлөв: эхийн нээлттэй хэсгүүдийг тулгасан, хоёр дахь педагогикийн self-audit хийсэн; хязгаарыг доор илэрхийлэв. Тусдаа reviewer-ийн эцсийн дүгнэлт нь нэгдсэн build тайланд орно.\n\nАудит: объект/оролт/алхам/гаралт → нэр/дүрэм, тэмдэг/нэгжийн утга, эсрэг кейс, өөрчилсөн шийдээгүй ажил, эхийн хэсэг/огноо, бодит гарчигтай суулт/шалгуур бүрийг тулгасан. Код/тооцооны бодит шалгалтын тусдаа report байгаа бол түүнээс exact хүрээг хар; файл байгаа нь runtime pass биш.\n\n{runtime}\n\nБэлтгэсэн материал нь суралцагчийн хийсэн ажил биш. Root PROGRESS болон хувийн READING-д бичилт хийгээгүй. Хуучин PLAN/SOURCES-ийг эх түүхтэй нь хадгалсан; хичээл бүрийн «Эх, хувилбар, шалгасан хүрээ» хэсэг шинэ нээлтийг бүртгэнэ.\n",encoding="utf-8")
    print(code, len(manifest), sum((folder/f"{r[0]}.md").stat().st_size for r in planned))

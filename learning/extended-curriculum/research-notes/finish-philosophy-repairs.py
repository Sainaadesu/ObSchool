"""One-off editorial continuation. Do not render courses from old authoring data.

Canonical Markdown is the source. Existing major repairs are preserved; this
script applies inspected residual passages and synchronizes their manifests.
"""
from pathlib import Path
from hashlib import sha256
import json
import re

BASE = Path(__file__).resolve().parents[1]
VAULT = BASE.parents[1]
CODES = ('EPI', 'ETH', 'EXIST', 'PHSCI')
BACKUP = BASE / 'research-notes/finish-philosophy-before/2026-11-13-continuation'
DATE = '2026-11-13'

REPAIRS = {
    'EPI-02': [
        ('Багшийн зохиомол цаг өдөр бүр зөв ажилладаг байсан ч өнөөдөр 10:00 дээр гацжээ. Ану гацсаныг мэдэхгүй, яг маргаашийн биш өнөөдрийн 10:00-д харж «одоо10:00» гэж итгэв.',
         'Багшийн зохиомол цаг өмнө нь өдөр бүр зөв ажилладаг байсан ч өчигдөр 10:00 дээр гацжээ. Ану гацсаныг мэдэхгүй, өнөөдөр яг 10:00-д харж «одоо 10:00» гэж итгэв.'),
    ],
    'EPI-03': [
        ('«хурал14:00»', '«хурал 14:00»'),
        ('UTCцагийг', 'UTC цагийг'),
        ('хөрвүүлэлт timezoneбуруу', 'хөрвүүлэлтэд цагийн бүс буруу'),
        ('Номын байршлын3өөр мэдэгдэлд эх, алдааны боломж, шалгах аргыг хүснэгтлэ.',
         'Номын байршлын тухай «би тавиурт харсан», «өчигдөр тэнд байсан гэж санаж байна», «номын санч тэнд байгаа гэж хэлсэн» гэсэн гурван мэдэгдэлд эх, алдааны боломж, шалгах аргыг хүснэгтлэ. Эдгээр нь дасгалын өгсөн нөхцөл; тухайн ном үнэхээр тэнд байгаа эсэхийг нэмж зохиохгүй.'),
        ('Дор хаяж3эх', 'Дор хаяж 3 эх'),
    ],
    'EPI-04': [('Coherenceнь', 'Итгэлүүдийн нийцэл буюу coherence нь')],
    'EPI-05': [
        ('Internalistтайлбар', 'Internalist тайлбар'),
        ('externalistтайлбар', 'externalist тайлбар'),
        ('нарийсгаад100%найдвартай', 'нарийсгаад 100% найдвартай'),
    ],
    'EPI-06': [
        ('skepticalасуулт', 'өргөн эргэлзээний асуулт'),
        ('refreshшалгалт', 'хуудсыг дахин ачаалах шалгалт'),
        ('skepticalаргументын', 'эргэлзээний аргументын'),
        ('яг аль premise-д', 'яг аль урьдчилсан үндэслэлд'),
    ],
    'EPI-07': [
        ('«аргаAсайн»', '«арга A сайн»'), ('«аргаAсул»', '«арга A сул»'),
        ('peerсанаа зөрөлт', 'мэдлэг, чадварын хувьд тэнцүү талуудын санал зөрөлт'),
        ('Багшийн зохиомол эхA2020оны desktopхэрэглэгчийн туршилт, эхB2026оны гар утасны туршилтыг тайлагнав.',
         'Багшийн зохиомол эх A нь 2020 оны суурин компьютерийн хэрэглэгчийн туршилт, эх B нь 2026 оны гар утасны туршилтыг тайлагнав.'),
        ('«товч байрлал»дээр', '«товч байрлал» дээр'),
        ('А/Вэхийн', 'A/B эхийн'),
    ],
    'EPI-08': [('«үнэн»гэсэн', '«үнэн» гэсэн'), ('«энэ замаар мэдсэн»гэсэн', '«энэ замаар мэдсэн» гэсэн')],
    'ETH-01': [('хугацаа хэтэрсэн3ажил', 'хугацаа хэтэрсэн 3 ажил')],
    'ETH-02': [
        ('Багшийн зохиомолAхувилбар100хүнд тус бүр1нэгж ашиг,10хүнд тус бүр8нэгж хохирол өгнө гэж таамаглав: нийт20. Bнь80хүнд1, хүнд хохиролгүй: нийт80. Энэ тооцооноосBдавуу ч оноонууд хоорондоо үнэхээр нэмэгдэх, бүх нөлөөг хамарсан гэсэн таамагтай. Ажиглаагүй хохирлыг0гэж тавих нь тооцоог зөвтгөхгүй.',
         'Багшийн зохиомол A хувилбар 100 хүнд тус бүр 1 нэгж ашиг, 10 хүнд тус бүр 8 нэгж хохирол өгнө гэж таамаглав: нийт 100×1 − 10×8 = 20. B нь 80 хүнд тус бүр 1 нэгж ашиг, хүнд хохиролгүй: нийт 80. Энэ тооцоогоор B давуу ч оноонууд хоорондоо үнэхээр нэмэгдэх, бүх нөлөөг хамарсан гэсэн таамагтай. Ажиглаагүй хохирлыг 0 гэж тавих нь тооцоог зөвтгөхгүй.'),
        ('consequentialistаргумент', 'үр дагаварт тулгуурласан аргумент'),
    ],
    'ETH-03': [('deontologicalаргумент', 'үүрэг, эрхэд тулгуурласан аргумент')],
    'ETH-04': [
        ('кодын permissionшалгалтын', 'кодын эрхийн шалгалтын'),
        ('нэг virtueтайлбар', 'зан чанарт тулгуурласан нэг тайлбар'),
        ('яг хийх3алхам', 'яг хийх 3 алхам'),
    ],
    'ETH-05': [
        ('өдөр бүр22:00-с', 'өдөр бүр 22:00-оос'),
        ('careтайлбар', 'халамжийн ёс зүйн тайлбар'),
        ('PDFфайл', 'PDF файл'), ('22:00дүрмийн', '22:00-ийн дүрмийн'),
        ('үл харагдах2оролцогч', 'үл харагдах 2 оролцогч'),
        ('тусламжийн2хувилбар', 'тусламжийн 2 хувилбар'),
    ],
    'ETH-06': [
        ('засварт10цагтай', 'засварт 10 цагтай'),
        ('боломж100хүнд', 'боломж 100 хүнд'),
        ('засвар10хүнд', 'засвар 10 хүнд'),
        ('«Адил10минут»гэсэн', '«Адил 10 минут» гэсэн'),
        ('А/Вхоёр', 'A/B хоёр'),
        ('Сайн memo аль', 'Шийдвэрийг үндэслэсэн сайн товч бичиг буюу memo нь аль'),
    ],
    'ETH-07': [
        ('AIуншигчийг', 'AI уншигчийг'), ('«AIхийсэн»гэж', '«AI хийсэн» гэж'),
        ('privacy, autonomy,', 'хувийн мэдээллийн нууцлал, өөрөө шийдэх эрх,'),
        ('approveдарах', '«зөвшөөрөх» товч дарах'),
        ('техникийн2баримт, normative2асуулт, өртөхтал, засахболомж', 'техникийн 2 баримт, ёс зүйн 2 асуулт, өртөх тал, засах боломж'),
    ],
    'ETH-08': [
        ('Ёс зүйн memoнэг', 'Ёс зүйн шийдвэрийг үндэслэсэн товч бичиг буюу memo нь нэг'),
        ('«Бүгдтэй зөвлөнө»гэдэг', '«Бүгдтэй зөвлөнө» гэдэг'),
        ('аль эмпирик premiseсолигдсон', 'ажиглалтаар шалгах аль урьдчилсан үндэслэл солигдсон'),
    ],
    'EXIST-01': [
        ('prerequisiteнь', 'шаардагдах өмнөх чадвар нь'),
        ('«Орлого хэд вэ?»гэдгийг', '«Орлого хэд вэ?» гэдгийг'),
        ('«энэ ажлаар ямар хүн болж амьдрах вэ?»гэдгийг', '«энэ ажлаар ямар хүн болж амьдрах вэ?» гэдгийг'),
        ('«сонголттой л бай»гэж', '«сонголттой л бай» гэж'),
    ],
    'EXIST-02': [
        ('facticityгэсэн', 'facticity гэсэн'), ('өдөр1цаг', 'өдөр 1 цаг'),
        ('offlineбэлтгэх', 'интернэтгүй үед ашиглахаар бэлтгэх'),
        ('«боломжгүй»эсвэл«үнэгүйболомжтой»гэсэн', '«боломжгүй» эсвэл «өртөггүй боломжтой» гэсэн'),
    ],
    'EXIST-03': [
        ('bad faithасуулт', 'bad faith асуулт'), ('bad faithбиш', 'bad faith биш'),
        ('ямар3баримт bad faithтайлбарыг', 'ямар 3 баримт bad faith тайлбарыг'),
        ('«Тэр хүссэнгүй»гэж', '«Тэр хүссэнгүй» гэж'),
    ],
    'EXIST-04': [
        ('Философийн anxietyэмнэлзүйн', 'Философийн утгаар ярьж буй түгшүүр нь эмнэлзүйн'),
        ('долоо хоногт10цагийн', 'долоо хоногт 10 цагийн'),
        ('бүх34курсыг', 'бүх 34 курсыг'),
    ],
    'EXIST-06': [('paternalism-ийн эсрэг асуулт', 'тусалж байна гэсэн нэрээр хүний өмнөөс шийдэх эрсдэлийн тухай асуулт')],
    'EXIST-07': [
        ('SEPөгүүллийн4.2', 'SEP өгүүллийн 4.2'),
        ('Being and Nothingnessбүтэн', 'Being and Nothingness-ийг бүтэн'),
        ('Заасан4.2хэсгээс2богино', 'Заасан 4.2 хэсгээс 2 богино'),
        ('Сонгосон SEP4.1эсвэл4.3хэсгийн2догол', 'Сонгосон SEP өгүүллийн 4.1 эсвэл 4.3 хэсгийн 2 догол'),
    ],
    'PHSCI-01': [('Нэг универсал5алхамын', 'Бүх салбарт ижил үйлчлэх нэг 5 алхамт'), ('«Яагаад?»гэхэд', '«Яагаад?» гэхэд')],
    'PHSCI-02': [
        ('таамгийг3жижигMarkdownфайлаар', 'таамгийг 3 жижиг Markdown файлаар'),
        ('тэдгээр3оролтод', 'тэдгээр 3 оролтод'),
        ('Unicodeтэмдэгтэй', 'Unicode тэмдэгтэй'),
        ('амжилттай3кейс', 'амжилттай 3 кейс'),
        ('сулруулах3нөхцөл', 'сулруулах 3 нөхцөл'),
        ('болгох2төрлийн', 'болгох 2 төрлийн'),
        ('аргын3амжилтын', 'аргын 3 амжилтын'),
    ],
    'PHSCI-03': [
        ('«өдөрт5нэмээд2дуусгавал3-аар өснө»', '«өдөрт 5 материал нэмээд 2-ыг дуусгавал 3-аар өснө»'),
        ('бүртгэл1-ээр', 'бүртгэл 1-ээр'),
        ('гэхдээ2материал', 'гэхдээ 2 материал'),
        ('буцлахад100°Cзаана', 'буцлахад 100°C заана'),
        ('таамаг дэвшүүлэв.90°Cгарвал', 'таамаг дэвшүүлэв. 90°C гарвал'),
        ('туслах3таамаг', 'туслах 3 таамаг'),
        ('Зохиомол predictionбиелээгүй', 'Зохиомол таамаг биелээгүй'),
        ('үлдсэн uncertaintyбич', 'үлдсэн тодорхой бус байдлыг бич'),
        ('ad-hocшалтаг', 'үр дүнд тааруулж нэмсэн шалтаг'),
    ],
    'PHSCI-04': [
        ('өдөр бүр ижил5материал', 'өдөр бүр ижил 5 материал'),
        ('Ийм idealization нь', 'Ингэж зориуд хялбаршуулах буюу идеалчлах нь'),
        ('Багшийн хоёр загвар: Aөдөр бүр4хүсэлт нэгэн жигд ирнэ; Bдөрвүүл09:00-д ирнэ. Нэг ажилтан15минутын ажил хийвэл A-д хүлээлтгүй байж болно, B-д0/15/30/45минут хүлээнэ. Өдрийн нийт тоо хоёул4боловч хүлээлтийн асуултадAсул. Хялбаршуулсан нөхцөл яг ямар дүгнэлтийг өөрчилж байгааг энэ жижиг traceхаруулж байна.',
         'Багшийн хоёр загвар: A-д өдөр бүр 4 хүсэлт 09:00, 10:00, 11:00, 12:00-д ирнэ; B-д дөрвүүл 09:00-д ирнэ. Нэг ажилтан хүсэлт бүрд 15 минут зарцуулж, ирсэн дарааллаар завсарлагагүй ажиллана гэж өгье. A-д хүсэлт бүр шууд үйлчлүүлнэ; B-д эхнийх 0, хоёр дахь нь 15, гурав дахь нь 30, дөрөв дэх нь 45 минут хүлээнэ. Өдрийн нийт тоо хоёул 4 ч A-ийн тархай ирэлтийн таамгийг B нөхцөлд шууд шилжүүлж болохгүй. Ирэх цагийн бөөгнөрлийг орхиход яг ямар дүгнэлт өөрчлөгдөж байгааг энэ алхамчилсан мөрдөлт харуулж байна.'),
        ('загварын3орхисон', 'загварын 3 орхисон'), ('«Бодит биш»гэж', '«Бодит биш» гэж'),
    ],
    'PHSCI-05': [
        ('normal scienceбаparadigmасуулт', 'normal science ба paradigm-ийн тухай асуулт'),
        ('«Парадигм өөр»гэдгийг', '«Парадигм өөр» гэдгийг'),
        ('paradigmөөрчлөлтийн', 'парадигмын өөрчлөлтийн'),
    ],
    'PHSCI-06': [
        ('оролт2→гаралт4,3→6,4→8байв', 'оролт 2 → гаралт 4, оролт 3 → гаралт 6, оролт 4 → гаралт 8 байв'),
        ('«Дотор нь заавал үржүүлэгч байна»гэсэн', '«Дотор нь заавал үржүүлэгч байна» гэсэн'),
        ('«энэ хүрээнд хоёр дахин үржүүлсэн таамаг өгдөг»гэсэн', '«энэ хүрээнд хоёр дахин үржүүлсэн таамаг өгдөг» гэсэн'),
        ('empiricistэсрэг тайлбар', 'эмпирик нийцлийг хангалттай гэж үзсэн эсрэг тайлбар'),
    ],
    'PHSCI-07': [
        ('«Үнэт зүйл ордог»гэдгийг', '«Үнэт зүйл ордог» гэдгийг'),
        ('баримтын3шийдвэр, норматив2сонголт, biasбууруулах', 'баримтын 3 шийдвэр, норматив 2 сонголт, хазайлтыг бууруулах'),
        ('passгэж', 'тэнцсэн гэж'),
    ],
    'PHSCI-08': [
        ('өдөрт3нэгж', 'өдөрт 3 нэгж'),
        ('model/assumption/dataгэсэн', 'загвар/таамаг/өгөгдөл гэсэн'),
        ('хоёр философийн байр суурь үнэн зөв, өөрчилсөн нөхцөлд үндэслэлтэй зассан байх.',
         'индукцийн дэмжлэг ба няцаах шалгалтын хоёр хариуг үнэн зөв харьцуулсан, өөрчилсөн нөхцөлд үндэслэлтэй зассан байх.'),
    ],
}


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def save_before(path):
    target = BACKUP / path.relative_to(BASE)
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        target.write_bytes(path.read_bytes())


def main():
    protected = {str(p.relative_to(VAULT)): digest(p) for p in
                 (VAULT / 'PROGRESS.md', VAULT / 'Library/Personal/READING.md')}
    changes = []
    before = {}
    for code in CODES:
        folder = BASE / 'courses' / code
        for path in [*sorted((folder / 'lessons').glob('*.md')),
                     folder / 'lesson-manifest.json', folder / 'BUILD_STATUS.md']:
            save_before(path)
            before[str(path.relative_to(BASE))] = digest(path)
        for path in sorted((folder / 'lessons').glob('*.md')):
            text = path.read_text(encoding='utf-8-sig')
            updated = text
            for old, new in REPAIRS.get(path.stem, []):
                if old not in updated:
                    if new in updated:
                        continue
                    raise ValueError(f'{path.stem}: inspected text missing: {old}')
                updated = updated.replace(old, new)
            if updated != text:
                path.write_text(updated, encoding='utf-8')
                changes.append(str(path.relative_to(BASE)))

        manifest_path = folder / 'lesson-manifest.json'
        manifest = json.loads(manifest_path.read_text(encoding='utf-8-sig'))
        manifest = {**manifest,
                    'editorialReviewDate': DATE,
                    'editorialReview': {
                        'scope': 'Full substantive bodies of all eight lessons read against PLAN; examples, task inputs, provenance, reasoning and limits. Not a fresh audit of every external source.',
                        'report': '../../research-notes/finish-philosophy-review.md',
                        'verification': '../../research-notes/finish-philosophy-review.json',
                    }}
        entries = []
        for entry in manifest.get('entries', manifest.get('lessons', [])):
            lesson = folder / entry['path']
            text = lesson.read_text(encoding='utf-8')
            independent = text.split('## Бие даасан өөрчилсөн ажил', 1)[1].split('\nАжлаа ', 1)[0].strip()
            updated_entry = {**entry, 'independentTask': independent,
                             'editorialReviewDate': DATE,
                             'editorialReviewScope': 'Full lesson body and task alignment reviewed; see course-level scoped report.'}
            if entry['id'] == 'PHSCI-05':
                sources = []
                for source in entry['sources']:
                    if 'gutenberg.org' in source['url']:
                        source = {**source, 'recheckedDate': DATE,
                                  'recheckedSection': 'Discovery of Jupiter’s satellites, printed pp.45–47, Fig.1–3 and Jan.7/8/10 reports; historical observation distinguished from teacher interpretation.'}
                    sources.append(source)
                updated_entry = {**updated_entry, 'sources': sources,
                                 'runtimeLimits': 'Selected Galileo historical reports checked in Carlos1880 translation; no current telescope observation or empirical reproduction. Philosophical interpretation is authored.'}
            entries.append(updated_entry)
        manifest = {**manifest, 'entries': entries}
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        changes.append(str(manifest_path.relative_to(BASE)))

        status_path = folder / 'BUILD_STATUS.md'
        status = status_path.read_text(encoding='utf-8-sig')
        marker = '## 2026-11-13 · Тусдаа редакцын шалгалт'
        if marker not in status:
            status += ('\n' + marker + '\n\n'
                       'Найман хичээлийн бүтэн тайлбар, багшийн жишээ, хоёр төрлийн дадлага, hint, шалгуур, эхийн хилийг PLAN-тай тулган уншсан. '
                       'Хийсэн засвар, өмнөх ажилтны бэлэн засварыг тусад нь ялгасан '
                       '[нэгдсэн тайлан](../../research-notes/finish-philosophy-review.md) ба '
                       '[файл/холбоос/metadata-ийн JSON](../../research-notes/finish-philosophy-review.json)-ийг үз. '
                       'Энэ нь бүх гадаад эхийн бүтэн агуулгыг шинээр аудит хийсэн, бодит судалгаа давтсан, суралцагч эзэмшсэн гэсэн баталгаа биш. '
                       'Анхны 2026-11-12 эх нээсэн огноог бөөнөөр шинэчлээгүй.\n')
            status_path.write_text(status, encoding='utf-8')
            changes.append(str(status_path.relative_to(BASE)))

    protected_after = {name: digest(VAULT / name) for name in protected}
    assert protected == protected_after, 'Protected learner files changed during editorial command; inspect concurrent work'
    receipt = {'date': DATE, 'scope': list(CODES), 'initialHashes': before,
               'changedFiles': changes, 'protectedBefore': protected,
               'protectedAfter': protected_after, 'protectedUnchanged': True,
               'backup': str(BACKUP.relative_to(BASE))}
    path = BASE / 'research-notes/finish-philosophy-edit-receipt.json'
    path.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'changedFiles': len(changes), 'protectedUnchanged': True}))


if __name__ == '__main__':
    main()

from pathlib import Path
import json
import hashlib

root=Path(__file__).resolve().parents[1]
codes='NEURO SOCPSY BEHAV MIND LING RES NEG ECON MEDIA PRIV PHYS SLEEP'.split()
preserved=[]
for code in codes:
    folder=root/'courses'/code
    manifest=json.loads((folder/'lesson-manifest.json').read_text(encoding='utf-8'))
    sources=[]
    seen=set()
    for unit in manifest['lessons']:
        for s in unit['sources']:
            key=(s['url'],s['section'])
            if key not in seen:
                sources.append(s)
                seen.add(key)
    marker='## 2026-11-12 — бүтэн хичээлийн шинэ эхийн шалгалт'
    p=folder/'SOURCES.md'
    t=p.read_text(encoding='utf-8-sig')
    if marker not in t:
        preserved.append({'path':str(p.relative_to(root)),'sha256BeforeAppend':hashlib.sha256(p.read_bytes()).hexdigest()})
        table=['\n'+marker+'\n','Өмнөх төлөвлөгөөний эхийн шалгалтыг дээр нь түүхээр хадгалсан. Бүтэн хичээлд хэрэглэсэн шинэ URL/хэсэг/огноо ба хязгаар доор; яг аль нэгжид хэрэглэснийг lesson-manifest.json-оос тулга.\n','|Эх|Яг хэрэглэсэн хэсэг|Шалгасан өдөр ба хил|','|---|---|---|']
        for s in sources:
            table.append(f'|[{s["name"]}]({s["url"]})|{s["section"]}|2026-11-12; {s.get("scope","Сонгосон HTML хэсэг нээгдсэн; эхийн бүх судалгааг дахин шинжлээгүй.")}|')
        table.append('\nЖишээ/өгөгдөл нь тусгайлан өөрөөр шошголоогүй бол зохиогчийн сургалтын кейс. Кодгүй хичээлд хүний туршилт, клиник дүгнэлт, live үйлчилгээний ажиллагаа хийсэн гэж тайлагнаагүй. Нэвтрээгүй эхийг дээрх түүхээс чимээгүй амжилттай болгож өөрчлөөгүй.\n')
        p.write_text(t.rstrip()+'\n'+'\n'.join(table),encoding='utf-8')
    p=folder/'PLAN.md'
    t=p.read_text(encoding='utf-8-sig')
    marker='> **2026-11-12-ны материалын шинэ төлөв:**'
    if marker not in t:
        preserved.append({'path':str(p.relative_to(root)),'sha256BeforeAppend':hashlib.sha256(p.read_bytes()).hexdigest()})
        t=t.rstrip()+f'\n\n{marker} төлөвлөгөөний найман бүтэн нэгжийг [курсийн орох хуудас](README.md)-наас уншина. [SESSIONS](SESSIONS.md), [CHECKPOINT](CHECKPOINT.md), [BUILD_STATUS](BUILD_STATUS.md) бодитоор бий. Дээрх1.0 хувилбарын “бичигдээгүй” өгүүлбэрүүд нь2026-11-11-ний төлөвлөлтийн түүх; одоогийн материалын төлөвийг BUILD_STATUS-аар тулга. Суралцагчийн эзэмшлийн төлөв нэмээгүй.\n'
        p.write_text(t,encoding='utf-8')
    p=folder/'BUILD_STATUS.md'
    t=p.read_text(encoding='utf-8')
    t+='\n## Нэгдсэн баримтын шалгалт\n\n[96 нэгжийн статик/тооцооны шалгалт](../../research-notes/build-human-verification.json): бүх12 курсийн96 ID/файл/H1/заавал гарчиг/manifest,892 локал холбоос,12 багшийн арифметикийн тулгалт алдаагүй. Энэ нь бүх өгүүлбэрийн анхдагч судалгааны давталт, бүх орчны runtime эсвэл learner mastery биш. Parent-ийн бие даасан spot review-ийн засваруудыг [зохиогчийн тайлан](../../research-notes/build-human-report.md)-д нэрлэнэ.\n'
    p.write_text(t,encoding='utf-8')
(root/'research-notes/build-human-metadata-preservation.json').write_text(json.dumps({'date':'2026-11-12','method':'append_only_to_original_plan_and_sources','files':preserved},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Appended current lesson/source notes for',len(codes),'courses')

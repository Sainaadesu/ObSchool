"""Read-only local/structural verification of the 96 authored human/life units."""
from pathlib import Path
import json
import re
from urllib.parse import unquote
from statistics import mean

ROOT=Path(__file__).resolve().parents[1]
CODES='NEURO SOCPSY BEHAV MIND LING RES NEG ECON MEDIA PRIV PHYS SLEEP'.split()
errors=[]
counts=[]
links=0
headings=['Энэ нэгжээр хийх зүйл','Бодит зүйлээс эхэлье','Үйл явц ба утга','Багшийн жишээг алхамчлан үзье','Эндүүрэл ба хэрэглэх хязгаар','Тусламжтай нэг ажил','Өөрчилсөн бие даасан ажил','Шалгах, засах, эргэн санах','Эх ба шалгасан хүрээ']
for code in CODES:
    folder=ROOT/'courses'/code
    manifest=json.loads((folder/'lesson-manifest.json').read_text(encoding='utf-8'))
    expected=[f'{code}-{n:02}' for n in range(1,9)]
    if [u['id'] for u in manifest['lessons']]!=expected:errors.append(f'{code}: manifest order/IDs')
    words=[]
    for entry in manifest['lessons']:
        p=folder/entry['path']
        t=p.read_text(encoding='utf-8')
        if f'# {entry["id"]} · {entry["title"]}' not in t:errors.append(f'{entry["id"]}: H1')
        for heading in headings:
            if f'## {heading}' not in t:errors.append(f'{entry["id"]}: heading {heading}')
        if '2026-11-12' not in t:errors.append(f'{entry["id"]}: date')
        for src in entry['sources']:
            if not src.get('url','').startswith('https://') or not src.get('section'):errors.append(f'{entry["id"]}: source fields')
        words.append(len(re.findall(r'\S+',t)))
    for p in folder.rglob('*.md'):
        # Only new authored docs; old PLAN/SOURCES are preserved separately.
        if p.name in ('PLAN.md','SOURCES.md'):continue
        t=p.read_text(encoding='utf-8')
        for target in re.findall(r'\]\(([^)]+)\)', t):
            if target.startswith(('http:','https:','#','mailto:')):continue
            dest=unquote(target.split('#')[0])
            if not (p.parent/dest).exists():errors.append(f'{p.relative_to(ROOT)}: missing {target}')
            links+=1
    counts.append({'course':code,'lessons':8,'minWhitespaceTokens':min(words),'maxWhitespaceTokens':max(words),'totalWhitespaceTokens':sum(words)})

# Teacher arithmetic; no human observations or experimental inference.
math_checks={
 'neuro_frequency_2_per_0_1':2/0.1==20,
 'neuro_frequency_5_per_0_1':5/0.1==50,
 'behav_annual_costs':11*20==220 and 12*18==216,
 'econ_costs':40+30==70 and (40+70)/20==5.5,
 'econ_productivity':20/4==5 and 30/8==3.75,
 'econ_step_cost':40+50+100==190 and (190-110)/10==8,
 'econ_nominal_real':100*2==200 and 100*3==300,
 'econ_unemployment':20/(80+20)==0.2,
 'media_percentage_points':60-40==20 and (60-40)/40==0.5,
 'research_means':mean([30,40,50])==40 and mean([20,35,65])==40,
 'phys_flow_liters':70*70/1000==4.9,
 'sleep_minutes':(8*60+30)-20-30==7*60+40,
}
for name,ok in math_checks.items():
    if not ok:errors.append('Arithmetic: '+name)
restore=json.loads((ROOT/'courses/PRIV/fixtures/restore-evidence.json').read_text(encoding='utf-8'))
if not restore['restoredMatches'] or restore['cloudOrSyncClientTested']:errors.append('Restore evidence scope')
report={'date':'2026-11-12','scope':'96 authored human/life lessons; not full factual or native runtime certification','courses':counts,'lessonCount':sum(c['lessons'] for c in counts),'localLinksChecked':links,'arithmeticChecks':math_checks,'restoreEvidence':restore,'errors':errors,'passed':not errors}
(ROOT/'research-notes/build-human-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'courses':len(counts),'lessons':report['lessonCount'],'localLinks':links,'arithmetic':len(math_checks),'whitespaceTokens':sum(c['totalWhitespaceTokens'] for c in counts),'errors':errors},ensure_ascii=False))
raise SystemExit(bool(errors))

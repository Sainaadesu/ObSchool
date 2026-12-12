"""Static document checks; these do not establish learner mastery or live UI."""
from pathlib import Path
from urllib.parse import unquote
import json
import re

ROOT = Path(__file__).resolve().parents[1]
HEADINGS = ['Зорилго ба эхлэх суурь', 'Кейсээс ойлголт байгуулах', 'Багшийн ажилласан жишээ', 'Хязгаар ба эсрэг тохиолдол', 'Чиглүүлэгтэй дадлага', 'Бие даасан өөрчилсөн ажил', 'Шалгах, засах, сэргээн санах', 'Эх, хувилбар ба шалгалтын хил']

def check_course(code):
    folder = ROOT/'courses'/code
    manifest = json.loads((folder/'lesson-manifest.json').read_text(encoding='utf-8'))
    plan_ids = re.findall(r'^\| ('+code+r'-\d+) \|', (folder/'PLAN.md').read_text(encoding='utf-8'), re.M)
    ids = [entry['id'] for entry in manifest['entries']]
    assert ids == plan_ids and len(set(ids)) == 8, (code, ids, plan_ids)
    sessions = (folder/'SESSIONS.md').read_text(encoding='utf-8')
    result = []
    for entry in manifest['entries']:
        path = folder/entry['path']
        text = path.read_text(encoding='utf-8')
        assert re.search(r'^# '+entry['id']+r' · '+re.escape(entry['title'])+r'$',text,re.M)
        assert re.findall(r'^## (.+)$',text,re.M) == HEADINGS, path
        for heading in HEADINGS:
            body = text.split('## '+heading+'\n\n',1)[1].split('\n## ',1)[0]
            assert body.strip(), (path, heading)
        assert '<details><summary>Нэг чиглүүлэг</summary>' in text
        assert text.count('<details>') == text.count('</details>') == 1
        assert len(re.findall(r'^\| '+entry['id']+r' [ABCD] \|',sessions,re.M)) == 4
        for link in re.findall(r'\]\(([^)]+)\)',text):
            if link.startswith(('https://','http://','#')):
                continue
            local = unquote(link.split('#',1)[0])
            assert (path.parent/local).exists(), (path, local)
        for source in entry['sources']:
            assert source['url'] in text and source.get('section'), (path,source)
        independent = text.split('## Бие даасан өөрчилсөн ажил\n\n',1)[1].split('\n\nАжлаа `',1)[0].strip()
        assert entry['independentTask'] == independent, path
        bad_tokens = [x for x in re.findall(r'[А-Яа-яӨөҮүЁёA-Za-z0-9]+',text) if len(x)>30 and re.search('[А-Яа-яӨөҮүЁё]',x)]
        assert not bad_tokens, (path,bad_tokens)
        result.append({'id':entry['id'], 'words':len(text.split()),'headings':8,'sessionRows':4,'localLinks':'passed','sourceUrls':'passed','taskManifest':'passed'})
    return result

def main():
    courses = {code:check_course(code) for code in ('SOC','HSCI')}
    arithmetic = {'18/60':18/60,'12/20':12/20,'6/20':6/20,'30/40':30/40,'30/60':30/60,'(0.6-0.3)*100':(0.6-0.3)*100,'diameter20Squared':20**2}
    assert arithmetic['18/60'] == .3 and arithmetic['diameter20Squared'] == 400
    result={'checkedDate':'2026-11-13','courses':courses,'lessonCount':16,'sessionRows':64,'arithmetic':arithmetic,'limits':'Static documents and arithmetic only; no Obsidian runtime, empirical study, learner evidence, or legal professional certification.'}
    output=ROOT/'research-notes/finish-soc-verification.json'
    output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'lessonCount':16,'sessionRows':64,'checks':'passed','report':str(output)},ensure_ascii=False))

if __name__ == '__main__':
    main()

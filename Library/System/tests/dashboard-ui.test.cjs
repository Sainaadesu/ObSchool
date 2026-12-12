'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const core = require('../progress-core.js');
const data = require('../dashboard-data.js');
const monitoring = require('../dashboard-monitoring.js');
const widgets = require('../dashboard-widgets.js');
const ui = require('../dashboard-ui.js');
const { renderCatalog:catalogRenderer } = require('../dashboard-library.js');

test('library extensions give a newcomer a course entrance and a personal desk without learner writes', async () => {
  const f = fixture(); const calls=[];
  const library={path:'Library/Personal/READING.md',refresh:async()=>calls.push('refresh'),
    openReader:async id=>calls.push(id),
    renderWelcome:(parent,openCourse)=>{const b=f.dom.window.document.createElement('button');b.dataset.testid='newcomer';b.onclick=()=>openCourse('01:C02');parent.append(b);return{dispose(){}};},
    renderCourses:(parent,openCourse,key)=>{calls.push(['course',key]);return{showCourse:k=>calls.push(['show',k]),dispose(){}};},
    renderDesk:parent=>{parent.textContent='Хадгалсан ном, асуултууд';return{dispose(){}};}};
  const controller=await f.mount({library,catalogRenderer});
  assert.ok(f.get('tab-desk'));assert.equal(f.get('panel-desk').hidden,true);
  await act(f,'newcomer');
  assert.equal(f.get('panel-catalog').hidden,false);
  assert.equal(f.get('catalog-courses').hidden,false);
  assert.ok(calls.some(c=>Array.isArray(c)&&c[0]==='show'&&c[1]==='01:C02'));
  await act(f,'tab-desk');assert.match(f.get('panel-desk').textContent,/Хадгалсан/);
  await act(f,'current-read');assert.ok(calls.includes('LC-01'));
  assert.equal(f.writes.length,0);
  controller.dispose();f.dom.window.close();
});

test('a broken personal reading file leaves canonical tracking available and reports the error', async () => {
  const f=fixture();
  const library={path:'Library/Personal/READING.md',refresh:async()=>{throw Error('Хувийн бүртгэл гэмтсэн');}};
  const controller=await f.mount({library});
  assert.ok(f.get('current-title'));assert.match(f.get('notice').textContent,/Хувийн бүртгэл гэмтсэн/);
  assert.equal(f.writes.length,0);controller.dispose();f.dom.window.close();
});

test('an older failed reading refresh cannot disable the newest successful reading interface',async()=>{
  const f=fixture();let rejectOld;let reads=0;
  const library={path:'Library/Personal/READING.md',refresh:async()=>{reads++;if(reads===2)return new Promise((_,reject)=>{rejectOld=reject;});},
    openReader:async()=>{},renderWelcome:()=>({dispose(){}}),renderCourses:()=>({dispose(){},showCourse(){}}),renderDesk:()=>({dispose(){}})};
  const controller=await f.mount({library,catalogRenderer});
  const old=controller.refresh();for(let i=0;i<2;i++)await new Promise(setImmediate);
  await controller.refresh();rejectOld(Error('Хуучин уншилт'));await old;
  f.value('record-status','introduced');await act(f,'record-form','submit');
  assert.ok(f.get('current-read'));assert.equal(f.get('notice').dataset.level,'success');
  controller.dispose();f.dom.window.close();
});

test('committing learner progress rereads personal notes changed while the save was busy',async()=>{
  const f=fixture();let text='Өмнөх алхам',visible;let release;
  const library={path:'Library/Personal/READING.md',refresh:async()=>{visible=text;},openReader:async()=>{},
    renderWelcome:parent=>{parent.dataset.nextStep=visible;return{dispose(){}};},renderCourses:()=>({dispose(){},showCourse(){}}),renderDesk:()=>({dispose(){}})};
  const controller=await f.mount({library,catalogRenderer});
  const original=f.app.vault.process;
  f.app.vault.process=async(...args)=>{await new Promise(resolve=>{release=resolve;});return original(...args);};
  f.value('record-status','introduced');await act(f,'record-form','submit');
  assert.equal(f.container.getAttribute('aria-busy'),'true');text='Шинэ хувийн алхам';release();
  for(let i=0;i<8;i++)await new Promise(setImmediate);
  assert.equal(f.get('panel-today').dataset.nextStep,'Шинэ хувийн алхам');
  controller.dispose();f.dom.window.close();
});

const entries = [
  { id:'LC-01', title:'Логикийн эхлэл', path:'learning/transferable-skills/LC/lessons/LC-01.md', course:'LC', courseTitle:'Логик', topics:['Логик'], materialStatus:'material_ready', catalogPath:'Library/Catalog/LC-01.md', sessions:'learning/transferable-skills/LC/SESSIONS.md#lc-01', checkpoint:'learning/transferable-skills/LC/CHECKPOINT.md' },
  { id:'C02-01', title:'Python суурь', path:'learning/lessons/C02/C02-01.md', course:'C02', courseTitle:'Python', topics:['Python'], materialStatus:'material_ready', catalogPath:'Library/Catalog/C02-01.md' },
  { id:'WEB-01', title:'Веб лавлах', path:'full-stack/01-html/lesson.md', course:'WEB-01', courseTitle:'Веб', topics:['Веб'], materialStatus:'reference', catalogPath:'Library/Catalog/WEB-01.md' },
];

function fixture(options = {}) {
  const dom = new JSDOM('<!doctype html><main></main>', { url:'https://local.invalid' });
  const container = dom.window.document.querySelector('main');
  const list = options.entries || entries;
  const path = options.qa ? 'Library/System/fixtures/PROGRESS.md' : 'PROGRESS.md';
  const initial = options.state || core.createState(list);
  const files = new Map([[path, options.markdown || core.serializeDocument('\ufeff# Өмнөх ахиц\r\nБодит нотолгоог хадгална.\r\n', initial, list)]]);
  const projections = new Map();
  const opened = [];
  const writes = [];
  let eventHandler;
  const app = {
    vault: {
      getAbstractFileByPath: filePath => options.missing ? null : ({ path:filePath }),
      read: async file => { if(options.readError) throw new Error('Уншиж чадсангүй'); return files.get(file.path); },
      process: async (file, change) => { if(options.writeError) throw new Error('Диск дүүрсэн'); const text = change(files.get(file.path)); writes.push(text); files.set(file.path, text); return text; },
      on: (name, handler) => { assert.ok(['modify','create'].includes(name)); eventHandler = handler; return { name }; },
      offref: () => { eventHandler = null; },
    },
    workspace: { openLinkText: async (...args) => { if(options.openError) throw new Error('Нээж чадсангүй'); opened.push(args); } },
    fileManager: { processFrontMatter: async (file, change) => { if(options.projectionError) throw new Error('Кэш түгжээтэй'); const fm = { title:'хадгална', ...projections.get(file.path) }; change(fm); projections.set(file.path, fm); } },
  };
  return { dom, container, app, files, projections, opened, writes, path, list,
    mount: extra => ui.mount({ container, app, entries:list, core, data, monitoring, widgets, today:'2026-11-10', progressPath:path, qa:!!options.qa, ...extra }),
    get: id => container.querySelector(`[data-testid="${id}"]`),
    value(id, value, kind='change') { const input = this.get(id); assert.ok(input, id); input.value = value; input.dispatchEvent(new dom.window.Event(kind,{bubbles:true})); },
    state() { return core.parseDocument(files.get(path),list); },
    external(text) { files.set(path,text); if(eventHandler) eventHandler({path}); },
  };
}

async function act(f, id, kind='click') {
  const element = f.get(id); assert.ok(element, id);
  element.dispatchEvent(new f.dom.window.Event(kind,{bubbles:true,cancelable:true}));
  for(let index=0;index<4;index++) await new Promise(resolve=>setImmediate(resolve));
}

test('initial dashboard separates prepared material from learning and opens actual sources', async () => {
  const f = fixture(); const controller = await f.mount();
  assert.equal(f.get('metric-ready').textContent,'2');
  assert.equal(f.get('metric-started').textContent,'0');
  assert.equal(f.get('metric-mastered').textContent,'0');
  assert.equal(f.get('metric-total-minutes').textContent,'0');
  assert.match(f.get('current-title').textContent,/Логикийн эхлэл/);
  assert.match(f.get('reviews').textContent,/Давтах өдөр болсон хичээл алга/);
  assert.equal(f.writes.length,0);
  await act(f,'current-source');
  await act(f,'current-sessions');
  await act(f,'current-checkpoint');
  await act(f,'open-catalog');
  assert.deepEqual(f.opened.map(args=>args[0]),[entries[0].path,entries[0].sessions,entries[0].checkpoint,'Library/Хичээлийн каталог.md']);
  assert.equal(f.container.querySelectorAll('.cl-bar').length,7);
  controller.dispose(); f.dom.window.close();
});

test('filters compose and selecting another lesson changes only current selection', async () => {
  const f = fixture(); await f.mount();
  f.value('filter-search','PYTHON','input');
  f.value('filter-topic','Python');
  f.value('filter-course','C02');
  f.value('filter-status','not_started');
  assert.equal(f.container.querySelectorAll('[data-entry-row]').length,1);
  assert.match(f.get('catalog-results').textContent,/Python суурь/);
  await act(f,'select-C02-01');
  assert.equal(f.state().activeId,'C02-01');
  assert.deepEqual(f.state().records,{});
  assert.deepEqual(f.state().sessions,[]);
  assert.equal(f.projections.size,0);
  assert.match(f.get('current-title').textContent,/Python/);
  await act(f,'filter-reset');
  assert.equal(f.container.querySelectorAll('[data-entry-row]').length,3);
  f.value('filter-status','retained');
  assert.match(f.get('catalog-results').textContent,/Тохирох хичээл олдсонгүй/);
  f.dom.window.close();
});

test('recording controls appear before the catalog and preserve the chosen disclosure state', async () => {
  const f = fixture(); await f.mount();
  const editor = f.get('entry-editor');
  assert.equal(editor.tagName,'DETAILS');
  assert.equal(editor.open,false);
  assert.match(editor.querySelector('summary').textContent,/LC-01 · Ахиц, цаг, ажил бүртгэх/);
  assert.ok(editor.compareDocumentPosition(f.container.querySelector('.cl-catalog')) & f.dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
  editor.open = true;
  f.value('record-status','introduced'); await act(f,'record-form','submit');
  assert.equal(f.get('entry-editor').open,true);
  assert.equal(f.get('metric-started').textContent,'1');
  await act(f,'select-C02-01');
  assert.equal(f.get('entry-editor').open,true);
  assert.match(f.get('entry-editor').querySelector('summary').textContent,/C02-01/);
  f.get('entry-editor').open = false;
  await act(f,'select-LC-01');
  assert.equal(f.get('entry-editor').open,false);
  f.dom.window.close();
});

test('a local day rollover updates due reviews and current dates while preserving drafts', async () => {
  let currentDay = '2026-11-10';
  let tick;
  let cleared;
  const state = core.updateRecord(core.createState(entries),'LC-01',{status:'introduced',reviewDate:'2026-11-11'},entries);
  const f = fixture({state});
  f.dom.window.setInterval = (callback, duration) => { assert.equal(duration,60000); tick=callback; return 91; };
  f.dom.window.clearInterval = id => { cleared=id; };
  const controller = await f.mount({today:undefined,data:{...data,localToday:()=>currentDay}});
  assert.equal(f.get('metric-due').textContent,'0');
  assert.equal(f.get('session-date').value,'2026-11-10');
  f.value('record-notes','Хадгалаагүй тайлбар');
  await tick();
  currentDay = '2026-11-11';
  await tick();
  assert.equal(f.get('metric-due').textContent,'1');
  assert.equal(f.get('session-date').value,'2026-11-11');
  assert.equal(f.get('record-notes').value,'Хадгалаагүй тайлбар');
  assert.equal(f.writes.length,0);
  controller.dispose();
  assert.equal(cleared,91);
  await tick();
  f.dom.window.close();
});

test('catalog pages preserve every entry and filter resets page', async () => {
  const many = Array.from({length:43},(_,i)=>({...entries[1],id:`C02-${String(i+1).padStart(2,'0')}`,title:`Python ${i+1}`}));
  const f = fixture({entries:many}); await f.mount();
  assert.equal(f.container.querySelectorAll('[data-entry-row]').length,20);
  assert.equal(f.get('catalog-prev').disabled,true);
  await act(f,'catalog-next'); await act(f,'catalog-next');
  assert.equal(f.container.querySelectorAll('[data-entry-row]').length,3);
  assert.equal(f.get('catalog-next').disabled,true);
  await act(f,'catalog-prev');
  assert.equal(f.container.querySelectorAll('[data-entry-row]').length,20);
  f.value('filter-search','Python 43','input');
  assert.equal(f.container.querySelectorAll('[data-entry-row]').length,1);
  assert.match(f.get('catalog-page').textContent,/1/);
  f.dom.window.close();
});

test('record evidence guard, date validation and successful proof write remain atomic', async () => {
  const f = fixture(); await f.mount(); const original = f.files.get(f.path);
  f.value('record-status','independent');
  await act(f,'record-form','submit');
  assert.equal(f.files.get(f.path),original);
  assert.match(f.get('notice').textContent,/нотолгоо/i);
  f.value('record-evidence','practice/LC-01.md — өөр жишээг тайлбарлав');
  f.value('record-date','2026-11-11');
  await act(f,'record-form','submit');
  assert.equal(f.writes.length,0);
  assert.match(f.get('notice').textContent,/ирээдүй/i);
  f.value('record-date','2026-11-10'); f.value('record-review','2026-11-12');
  f.value('record-help','Эхний асуултад AI тусалсан'); f.value('record-notes','Дараагийн удаа шинэ жишээ');
  const concurrent = f.files.get(f.path)+'\r\nӨөр цонхны шинэ нотолгоо.\r\n';
  f.files.set(f.path,concurrent);
  await act(f,'record-form','submit');
  const record = f.state().records['LC-01'];
  assert.equal(record.status,'independent'); assert.equal(record.lastStudied,'2026-11-10');
  assert.equal(record.reviewDate,'2026-11-12'); assert.match(record.help,/AI/);
  assert.ok(f.files.get(f.path).endsWith('Өөр цонхны шинэ нотолгоо.\r\n'));
  assert.ok(f.files.get(f.path).startsWith('\ufeff# Өмнөх ахиц\r\nБодит нотолгоог хадгална.\r\n'));
  assert.equal(f.projections.get(entries[0].catalogPath).learning_status,'Өөрөө хийж баталсан');
  assert.equal(f.projections.get(entries[0].catalogPath).title,'хадгална');
  assert.equal(f.get('metric-mastered').textContent,'1');
  assert.equal(f.get('metric-started').textContent,'1');
  f.value('record-review',''); await act(f,'record-form','submit');
  assert.equal(f.state().records['LC-01'].reviewDate,null);
  f.dom.window.close();
});

test('recorded time does not certify learning, shows history and rejects invalid or future sessions', async () => {
  const f = fixture(); await f.mount();
  f.value('session-minutes','0'); await act(f,'session-form','submit');
  assert.equal(f.writes.length,0); assert.match(f.get('notice').textContent,/1–600/);
  f.value('session-minutes','35'); f.value('session-date','2026-11-11');
  await act(f,'session-form','submit'); assert.equal(f.writes.length,0);
  f.value('session-date','2026-11-10'); f.value('session-notes','Асуулт 1–2');
  f.value('session-help','AI-тай ярилцав'); f.value('session-evidence','practice/LC-01.md');
  await act(f,'session-form','submit');
  assert.equal(f.state().records['LC-01'].status,'not_started');
  assert.equal(f.state().sessions.length,1); assert.equal(f.state().sessions[0].minutes,35);
  assert.equal(f.state().sessions[0].help,'AI-тай ярилцав');
  assert.equal(f.get('metric-total-minutes').textContent,'35');
  assert.equal(f.get('metric-started').textContent,'0');
  assert.equal(f.get('metric-week-minutes').textContent,'35');
  assert.match(f.get('recent-sessions').textContent,/35 мин/);
  assert.equal(f.projections.get(entries[0].catalogPath).study_minutes,35);
  f.dom.window.close();
});

test('due review selection keeps review pending until an explicit date edit', async () => {
  let state = core.createState(entries);
  state = core.updateRecord(state,'C02-01',{status:'needs_review',reviewDate:'2026-11-09',notes:'Давталт'},entries);
  const f = fixture({state}); await f.mount();
  assert.match(f.get('reviews').textContent,/Python/);
  assert.equal(f.get('metric-due').textContent,'1');
  await act(f,'review-C02-01');
  assert.equal(f.state().activeId,'C02-01');
  assert.equal(f.state().records['C02-01'].reviewDate,'2026-11-09');
  f.value('record-review','2026-11-20'); await act(f,'record-form','submit');
  assert.equal(f.get('metric-due').textContent,'0');
  assert.match(f.get('reviews').textContent,/Давтах өдөр болсон хичээл алга/);
  f.dom.window.close();
});

test('Tasks form rejects injection and recurrence without due date, then appends only a scoped task', async () => {
  const f = fixture(); await f.mount(); const original = f.files.get(f.path);
  f.value('task-title','x\n- [x] forged'); await act(f,'task-form','submit');
  assert.equal(f.files.get(f.path),original);
  f.value('task-title','Шинэ жишээ'); f.value('task-recurrence','every week');
  await act(f,'task-form','submit'); assert.equal(f.writes.length,0);
  f.value('task-due','2026-11-12'); await act(f,'task-form','submit');
  assert.match(f.files.get(f.path),/- \[ \] #study \[\[learning\/.*🔁 every week 📅 2026-11-12/);
  assert.deepEqual(f.state(),core.createState(entries));
  assert.equal(f.projections.size,0);
  assert.match(f.get('notice').textContent,/Ажил нэмэгдлээ/);
  f.dom.window.close();
});

test('text and links cannot execute markup, unsafe catalog paths are rejected', async () => {
  const malicious = '<img src=x onerror="throw 1">';
  const list = [{...entries[0],title:malicious}];
  let state = core.updateRecord(core.createState(list),'LC-01',{notes:'<script>bad()</script>'},list);
  state = core.addSession(state,{id:'s1',date:'2026-11-10',entryId:'LC-01',minutes:1,notes:malicious},list);
  const f = fixture({entries:list,state}); await f.mount();
  assert.equal(f.container.querySelector('img'),null);
  assert.equal(f.container.querySelector('script'),null);
  assert.equal(f.get('record-notes').value,'<script>bad()</script>');
  assert.match(f.get('current-title').textContent,/<img/);
  const bad = fixture({entries:[{...entries[0],path:'https://example.com/exploit.md'}]});
  await bad.mount(); assert.match(bad.get('notice').textContent,/зам|файл|хичээл/i);
  assert.equal(bad.get('record-form'),null);
  f.dom.window.close(); bad.dom.window.close();
});

test('QA writes only fixture and skips real catalog cache; other write paths are forbidden', async () => {
  const f = fixture({qa:true}); await f.mount();
  f.value('session-minutes','10'); await act(f,'session-form','submit');
  assert.equal(f.files.has('PROGRESS.md'),false); assert.equal(f.projections.size,0);
  assert.match(f.container.textContent,/Туршилтын/);
  await assert.rejects(()=>f.mount({progressPath:'../PROGRESS.md'}),/зам|PROGRESS/);
  await assert.rejects(()=>f.mount({progressPath:'Library/System/fixtures/PROGRESS.md',qa:false}),/зам|PROGRESS/);
  await assert.rejects(()=>f.mount({progressPath:'PROGRESS.md',qa:true}),/зам|PROGRESS/);
  f.dom.window.close();
});

test('read, malformed-state, missing-file and write failures are visible without silent reset', async () => {
  for(const options of [{readError:true},{missing:true},{markdown:'# Ахиц\n'+core.START_MARKER+'\nbroken'}]) {
    const f = fixture(options); await f.mount();
    assert.equal(f.get('notice').getAttribute('role'),'alert');
    assert.equal(f.get('record-form'),null); assert.equal(f.writes.length,0);
    f.dom.window.close();
  }
  const f = fixture({writeError:true}); await f.mount(); const original=f.files.get(f.path);
  f.value('record-status','introduced'); await act(f,'record-form','submit');
  assert.match(f.get('notice').textContent,/Диск дүүрсэн/);
  assert.equal(f.files.get(f.path),original);
  assert.equal(f.get('record-save').disabled,false);
  f.dom.window.close();
});

test('projection failure reports canonical success, source errors are visible and refresh uses latest file', async () => {
  const f = fixture({projectionError:true,openError:true}); const controller = await f.mount();
  f.value('record-status','introduced'); await act(f,'record-form','submit');
  assert.equal(f.state().records['LC-01'].status,'introduced');
  assert.match(f.get('notice').textContent,/хадгалагд.*каталог|каталог.*хадгалагд/i);
  await act(f,'current-source'); assert.match(f.get('notice').textContent,/Нээж чадсангүй/);
  const latest = core.setActive(f.state(),'C02-01',entries);
  f.external(core.serializeDocument(f.files.get(f.path),latest,entries));
  await controller.refresh();
  assert.match(f.get('current-title').textContent,/Python/);
  controller.dispose();
  assert.equal(f.container.childElementCount,0);
  f.dom.window.close();
});

test('empty catalog stays usable and refresh errors preserve existing file', async () => {
  const f = fixture({entries:[]}); const controller = await f.mount();
  assert.match(f.container.textContent,/Каталогт хичээл алга/);
  assert.equal(f.get('record-form'),null);
  await act(f,'refresh');
  assert.equal(f.writes.length,0);
  controller.dispose(); f.dom.window.close();
});

test('record edits preserve concurrent untouched fields and refuse conflicting changes', async () => {
  const f = fixture(); await f.mount();
  f.value('record-notes','Миний дараагийн ажил');
  let external = core.updateRecord(f.state(),'LC-01',{status:'introduced',help:'Өөр цонхны тусламж'},entries);
  f.external(core.serializeDocument(f.files.get(f.path),external,entries));
  await act(f,'record-form','submit');
  assert.equal(f.state().records['LC-01'].status,'introduced');
  assert.equal(f.state().records['LC-01'].help,'Өөр цонхны тусламж');
  assert.equal(f.state().records['LC-01'].notes,'Миний дараагийн ажил');
  f.value('record-notes','Зэрэг зассан миний текст');
  external = core.updateRecord(f.state(),'LC-01',{notes:'Өөр цонхны шинэ текст'},entries);
  f.external(core.serializeDocument(f.files.get(f.path),external,entries));
  const before = f.files.get(f.path);
  await act(f,'record-form','submit');
  assert.equal(f.files.get(f.path),before);
  assert.match(f.get('notice').textContent,/өөр цонх|шинэчл/i);
  f.dom.window.close();
});

test('an older asynchronous refresh cannot replace a newly committed record', async () => {
  const f = fixture(); const controller = await f.mount();
  const originalRead = f.app.vault.read;
  const oldMarkdown = f.files.get(f.path);
  let release;
  f.app.vault.read = () => new Promise(resolve => { release = resolve; });
  const pending = controller.refresh();
  f.app.vault.read = originalRead;
  f.value('record-status','introduced'); await act(f,'record-form','submit');
  release(oldMarkdown); await pending;
  assert.equal(f.get('record-status').value,'introduced');
  assert.equal(f.projections.get(entries[0].catalogPath).learning_status,'Үзэж байна');
  f.dom.window.close();
});

test('cache repair reads canonical progress and never creates learner evidence', async () => {
  const options = {projectionError:true}; const f = fixture(options); await f.mount();
  f.value('record-status','introduced'); await act(f,'record-form','submit');
  const canonical = f.files.get(f.path);
  options.projectionError = false;
  await act(f,'repair-catalog');
  assert.equal(f.files.get(f.path),canonical);
  assert.equal(f.projections.size,3);
  assert.equal(f.projections.get(entries[0].catalogPath).learning_status,'Үзэж байна');
  assert.equal(f.projections.get(entries[1].catalogPath).learning_status,'Бүртгэлгүй');
  assert.equal(f.projections.get(entries[2].catalogPath).title,'хадгална');
  assert.match(f.get('notice').textContent,/3.*шинэчлэгд/i);
  options.projectionError = true;
  await act(f,'repair-catalog');
  assert.match(f.get('notice').textContent,/шинэчлэгдсэнгүй|чадсангүй|0.*3/);
  const qa = fixture({qa:true}); await qa.mount();
  await act(qa,'repair-catalog'); assert.equal(qa.projections.size,0);
  assert.match(qa.get('notice').textContent,/Туршилтын/);
  f.dom.window.close(); qa.dom.window.close();
});

test('filtering, selecting and saving another form preserve unsaved per-lesson drafts', async () => {
  const f = fixture(); await f.mount();
  f.value('record-notes','Хадгалаагүй дараагийн ажил');
  f.value('task-title','Миний төлөвлөсөн ажил');
  f.value('session-minutes','25'); f.value('session-notes','Үргэлжлүүлж бичиж байна');
  await act(f,'filter-reset');
  assert.equal(f.get('record-notes').value,'Хадгалаагүй дараагийн ажил');
  await act(f,'select-C02-01');
  assert.equal(f.get('record-notes').value,'');
  await act(f,'select-LC-01');
  assert.equal(f.get('record-notes').value,'Хадгалаагүй дараагийн ажил');
  assert.equal(f.get('task-title').value,'Миний төлөвлөсөн ажил');
  assert.equal(f.get('session-minutes').value,'25');
  await act(f,'task-form','submit');
  assert.equal(f.get('task-title').value,'');
  assert.equal(f.get('session-minutes').value,'25');
  assert.equal(f.get('record-notes').value,'Хадгалаагүй дараагийн ажил');
  await act(f,'session-form','submit');
  assert.equal(f.get('session-minutes').value,'');
  assert.equal(f.get('record-notes').value,'Хадгалаагүй дараагийн ажил');
  assert.equal(f.state().records['LC-01'].notes,'');
  f.dom.window.close();
});

test('refresh preserves drafts with their original conflict baseline until explicit clear', async () => {
  const f = fixture(); const controller=await f.mount();
  f.value('record-notes','Миний бичвэр');
  const external=core.updateRecord(f.state(),'LC-01',{notes:'Өөр цонхны бичвэр'},entries);
  f.external(core.serializeDocument(f.files.get(f.path),external,entries));
  await controller.refresh();
  assert.equal(f.get('record-notes').value,'Миний бичвэр');
  await act(f,'record-form','submit');
  assert.equal(f.state().records['LC-01'].notes,'Өөр цонхны бичвэр');
  assert.match(f.get('notice').textContent,/өөр цонх/i);
  await act(f,'record-clear');
  assert.equal(f.get('record-notes').value,'Өөр цонхны бичвэр');
  f.value('record-notes','Шинэчилсэн миний бичвэр');
  await act(f,'record-form','submit');
  assert.equal(f.state().records['LC-01'].notes,'Шинэчилсэн миний бичвэр');
  f.dom.window.close();
});

test('another window committing during cache projection is read after the successful save', async () => {
  const f = fixture(); await f.mount();
  const project=f.app.fileManager.processFrontMatter;
  f.app.fileManager.processFrontMatter=async (...args)=>{
    await project(...args);
    const latest=core.setActive(f.state(),'C02-01',entries);
    f.external(core.serializeDocument(f.files.get(f.path),latest,entries));
  };
  f.value('record-status','introduced'); await act(f,'record-form','submit');
  assert.equal(f.state().records['LC-01'].status,'introduced');
  assert.match(f.get('current-title').textContent,/Python/);
  assert.match(f.get('notice').textContent,/Өөр цонх|өөрчлөлт|Каталог/);
  f.dom.window.close();
});

test('workspace tabs keep browsing separate from today and preserve unsaved work', async () => {
  const f = fixture(); await f.mount();
  assert.equal(f.get('panel-today').hidden,false);
  assert.equal(f.get('panel-catalog').hidden,true);
  await act(f,'tab-catalog');
  assert.equal(f.get('panel-catalog').hidden,false);
  assert.equal(f.get('panel-today').hidden,true);
  await act(f,'select-C02-01');
  assert.equal(f.get('panel-today').hidden,false);
  await act(f,'quick-log');
  assert.equal(f.get('entry-editor').open,true);
  assert.equal(f.get('session-form').hidden,false);
  assert.equal(f.get('record-form').hidden,true);
  f.value('session-minutes','25');
  await act(f,'form-tab-record');
  assert.equal(f.get('record-form').hidden,false);
  await act(f,'tab-progress');
  assert.equal(f.get('panel-progress').hidden,false);
  assert.equal(f.container.querySelectorAll('.cl-heatmap .cl-heat-cell').length,84);
  await act(f,'tab-today'); await act(f,'form-tab-session');
  assert.equal(f.get('session-minutes').value,'25');
  assert.equal(f.writes.length,1);
  f.dom.window.close();
});

test('embedded Tasks uses one scoped renderer and disposes it on mode change, refresh and close', async () => {
  const f=fixture(); const renders=[]; const disposed=[];
  const controller=await f.mount({renderTasks:(host,options)=>{renders.push(options);host.textContent='Жинхэнэ Tasks';return()=>disposed.push(options.mode);}});
  assert.deepEqual(renders,[{progressPath:'PROGRESS.md',mode:'today'}]);
  await act(f,'tab-progress'); await act(f,'tab-today');
  assert.equal(renders.length,1);
  await act(f,'tasks-all');
  assert.equal(renders.at(-1).mode,'all'); assert.deepEqual(disposed,['today']);
  await controller.refresh();
  assert.equal(renders.at(-1).mode,'all'); assert.deepEqual(disposed,['today','all']);
  controller.dispose(); assert.deepEqual(disposed,['today','all','all']);
  f.dom.window.close();
});

test('monitoring widgets show actual recorded activity and course navigation stays read only', async () => {
  let state=core.createState(entries);
  state=core.updateRecord(state,'LC-01',{status:'independent',evidence:'practice/LC.md'},entries);
  state=core.addSession(state,{id:'actual',entryId:'LC-01',date:'2026-11-10',minutes:25},entries);
  const f=fixture({state}); await f.mount();
  assert.equal(f.container.querySelectorAll('.cl-day-tile[data-active="true"]').length,1);
  assert.match(f.container.querySelector('.cl-course-progress').textContent,/1 \/ 1/);
  assert.equal(f.container.querySelectorAll('.cl-heatmap [data-level="1"]').length,1);
  f.container.querySelector('.cl-course-title').click();
  assert.equal(f.get('panel-catalog').hidden,false); assert.equal(f.get('filter-course').value,'LC');
  assert.equal(f.writes.length,0);
  f.get('tab-catalog').dispatchEvent(new f.dom.window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
  assert.equal(f.get('panel-today').hidden,false);
  f.get('tab-today').dispatchEvent(new f.dom.window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
  assert.equal(f.get('panel-progress').hidden,false);
  f.get('tab-progress').dispatchEvent(new f.dom.window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  assert.equal(f.get('panel-today').hidden,false);
  f.get('tab-today').dispatchEvent(new f.dom.window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  await act(f,'quick-task'); assert.equal(f.get('task-form').hidden,false);
  await act(f,'topic-Python'); assert.equal(f.get('filter-topic').value,'Python');
  assert.equal(f.container.querySelectorAll('[data-entry-row]').length,1);
  f.dom.window.close();
});

test('a pending save temporarily locks editable controls and releases them after commit', async () => {
  const f=fixture(); await f.mount();
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  const process=f.app.vault.process;
  f.app.vault.process=async(...args)=>{await gate; return process(...args);};
  f.value('session-minutes','25');
  await act(f,'session-form','submit');
  try {
    assert.equal(f.get('session-minutes').disabled,true);
    assert.equal(f.get('session-clear').disabled,true);
    assert.equal(f.get('record-notes').disabled,true);
  } finally { release(); }
  for(let tick=0;tick<4;tick++) await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.get('session-minutes').disabled,false);
  assert.equal(f.state().sessions[0].minutes,25);
  f.dom.window.close();
});

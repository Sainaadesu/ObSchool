'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const reader = require('../reader-ui.js');

const entries = [
  {id:'A1', title:'Эхний хичээл', course:'A', courseTitle:'Эхний курс', shelf:'01', path:'learning/a1.md', order:1},
  {id:'A2', title:'Дараагийн хичээл', course:'A', courseTitle:'Эхний курс', shelf:'01', path:'learning/a2.md', order:2},
  {id:'A3', title:'Ижил нэр, өөр тавиур', course:'A', courseTitle:'Өөр курс', shelf:'02', path:'full-stack/a3.md', order:3},
];
const blank = () => ({heading:'',note:'',question:'',nextStep:'',saved:false,updatedAt:null});
const core = {
  createState:() => ({schemaVersion:1,activeId:null,preferences:{fontSize:18,width:'comfortable',spacing:'normal'},entries:{}}),
  validateState:s => { if (!s || s.schemaVersion !== 1) throw Error('Бүтэц буруу'); return s; },
  getEntry:(s,id) => ({...blank(),...s.entries[id]}),
  selectEntry:(s,id) => ({...s,activeId:id}),
  updateEntry:(s,id,patch) => ({...s,entries:{...s.entries,[id]:{...blank(),...s.entries[id],...patch}}}),
  updatePreferences:(s,patch) => ({...s,preferences:{...s.preferences,...patch}}),
};

function fixture(options = {}) {
  const dom = new JSDOM('<main></main>', {url:'https://library.invalid'});
  const container = dom.window.document.querySelector('main');
  if (options.containerWidth !== undefined) container.getBoundingClientRect = () => ({width:options.containerWidth});
  if (options.viewportWidth !== undefined) Object.defineProperty(dom.window,'innerWidth',{value:options.viewportWidth});
  const files = new Map(entries.map(e => [e.path, '# ' + e.title + '\n## Ойлголт\nЖишээ\n## Дасгал\nАжил']));
  const scrolled = [], scrolledElements = [], opened = [], openCalls = [], rendered = [], writes = [];
  dom.window.HTMLElement.prototype.scrollIntoView = function () { scrolled.push(this.textContent);scrolledElements.push(this); };
  let state = options.state || core.createState();
  const listeners=new Map();
  const store = { path:'Library/System/fixtures/READING.md', read:async () => {
    if (options.readError) throw Error('Унших алдаа'); return structuredClone(state);
  }, update:async transition => {
    if (options.writeError) throw Error('Хадгалах алдаа');
    if (options.beforeUpdate) await options.beforeUpdate();
    state = transition(state); writes.push(structuredClone(state)); return structuredClone(state);
  }};
  const app = {vault:{getAbstractFileByPath:path => options.missing ? null : ({path}), read:async file => files.get(file.path),
    on:(name,fn) => {listeners.set(name,fn);return{name};},offref:ref => {listeners.delete(ref.name);}},
    workspace:{openLinkText:async (...args) => {opened.push(args[0]);openCalls.push(args);}}};
  const renderMarkdown = options.renderMarkdown || (async (source,target,path) => {
    rendered.push({source,path});
    for (const line of source.split('\n')) {
      const match = /^(#{1,6}) (.+)$/.exec(line);
      const element = dom.window.document.createElement(match?'h'+match[1].length:'p');
      element.textContent = match?match[2]:line; target.appendChild(element);
    }
    return () => {target.replaceChildren();};
  });
  return {dom,container,files,opened,openCalls,rendered,scrolled,scrolledElements,writes,app,store,
    get:id => container.querySelector(`[data-testid="${id}"]`),
    state:() => state,
    external(next,event='modify') {state=next;listeners.get(event)?.({path:store.path});},
    setState(next) {state=next;},
    value(id,value,kind='input') {const el=this.get(id);assert.ok(el,id);el.value=value;el.dispatchEvent(new dom.window.Event(kind,{bubbles:true}));},
    mount:extra => reader.mount({container,app,entries,core,store,renderMarkdown,qa:true,today:'2026-11-11',...extra}),
  };
}
async function flush() {for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve));}
async function act(f,id,kind='click') {const el=f.get(id);assert.ok(el,id);el.dispatchEvent(new f.dom.window.Event(kind,{bubbles:true,cancelable:true}));await flush();}

test('reader opens exact original source without writing and keeps same-course navigation', async () => {
  const f=fixture();const controller=await f.mount({initialId:'A1'});
  assert.equal(f.rendered[0].path,entries[0].path);
  assert.match(f.get('reader-title').textContent,/Эхний/);
  assert.equal(f.writes.length,0);
  assert.equal(f.get('reader-previous').disabled,true);
  await act(f,'reader-source');assert.deepEqual(f.opened,['learning/a1.md']);
  assert.deepEqual(f.openCalls[0],['learning/a1.md','Library/Унших.md',true]);
  await act(f,'reader-next');
  assert.equal(f.state().activeId,'A2');
  assert.equal(f.get('reader-next').disabled,true);
  assert.equal(f.get('reader-previous').disabled,false);
  assert.equal(f.rendered.at(-1).path,'learning/a2.md');
  assert.deepEqual(f.state().entries,{});
  controller.dispose();f.dom.window.close();
});

test('table of contents, explicit saved position and reload restore a meaningful heading', async () => {
  const f=fixture();const controller=await f.mount();
  const headings=[...f.container.querySelectorAll('[data-heading-key]')];
  assert.equal(headings.length,3);
  headings.find(h=>h.textContent==='Дасгал').click();await flush();
  assert.equal(f.scrolled.at(-1),'Дасгал');
  await act(f,'reader-save-position');
  assert.equal(f.state().entries.A1.heading,'Дасгал');
  assert.equal(f.state().entries.A1.updatedAt,'2026-11-11');
  await controller.refresh();
  assert.equal(f.scrolled.at(-1),'Дасгал');
  await act(f,'reader-resume-position');
  assert.equal(f.scrolled.at(-1),'Дасгал');
  controller.dispose();f.dom.window.close();
});

test('reading preferences and saved list persist without clearing a note draft', async () => {
  const f=fixture();await f.mount();
  f.value('reader-note','Миний бичвэр');
  f.value('reader-font-size','22','change');await flush();
  f.value('reader-width','wide','change');await flush();
  f.value('reader-spacing','relaxed','change');await flush();
  await act(f,'reader-saved-toggle');
  assert.deepEqual(f.state().preferences,{fontSize:22,width:'wide',spacing:'relaxed'});
  assert.equal(f.container.dataset.width,'wide');
  assert.equal(f.get('reader-note').value,'Миний бичвэр');
  assert.equal(f.state().entries.A1.saved,true);
  assert.equal(f.state().entries.A1.note,'');
  f.dom.window.close();
});

test('private reflection saves text safely and merges untouched concurrent fields', async () => {
  const f=fixture();await f.mount();
  f.value('reader-note','<img src=x onerror=alert(1)>');
  f.value('reader-next-step','Дасгалыг дахин бодно');
  f.setState(core.updateEntry(f.state(),'A1',{question:'Өөр цонхны асуулт'}));
  await act(f,'reader-notes-form','submit');
  assert.equal(f.state().entries.A1.question,'Өөр цонхны асуулт');
  assert.equal(f.state().entries.A1.note,'<img src=x onerror=alert(1)>');
  assert.match(f.get('reader-next-context').textContent,/дахин бодно/);
  assert.equal(f.container.querySelector('img'),null);
  assert.equal(f.get('reader-question').value,'Өөр цонхны асуулт');
  f.dom.window.close();
});

test('same-field concurrent edits fail closed and leave the local draft visible', async () => {
  const f=fixture();await f.mount();
  f.value('reader-note','Локал ноорог');
  f.setState(core.updateEntry(f.state(),'A1',{note:'Өөр цонхны шинэ утга'}));
  await act(f,'reader-notes-form','submit');
  assert.equal(f.state().entries.A1.note,'Өөр цонхны шинэ утга');
  assert.equal(f.get('reader-note').value,'Локал ноорог');
  assert.match(f.get('reader-notice').textContent,/өөр цонх/);
  assert.equal(f.writes.length,0);
  f.dom.window.close();
});

test('drafts survive refresh and next/previous lesson navigation', async () => {
  const f=fixture();const controller=await f.mount();
  f.value('reader-question','Яагаад ингэж байна?');
  await controller.refresh();
  assert.equal(f.get('reader-question').value,'Яагаад ингэж байна?');
  await act(f,'reader-next');
  assert.equal(f.get('reader-question').value,'');
  f.value('reader-note','Хоёр дахь ноорог');
  await act(f,'reader-previous');
  assert.equal(f.get('reader-question').value,'Яагаад ингэж байна?');
  assert.equal(f.get('reader-note').value,'');
  controller.dispose();f.dom.window.close();
});

test('save locks editable fields until completion and failure preserves the draft', async () => {
  let release;
  const f=fixture({beforeUpdate:()=>new Promise(resolve=>{release=resolve;})});await f.mount();
  f.value('reader-note','Хамгаалах бичвэр');
  f.get('reader-notes-form').dispatchEvent(new f.dom.window.Event('submit',{bubbles:true,cancelable:true}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.get('reader-note').disabled,true);
  assert.equal(f.get('reader-next').disabled,true);
  release();await flush();assert.equal(f.get('reader-note').disabled,false);
  f.dom.window.close();
  const broken=fixture({writeError:true});await broken.mount();broken.value('reader-note','Ноорог');
  await act(broken,'reader-notes-form','submit');
  assert.match(broken.get('reader-notice').textContent,/Хадгалах алдаа/);
  assert.equal(broken.get('reader-note').value,'Ноорог');broken.dom.window.close();
});

test('home/course callbacks and fallback source links report errors safely', async () => {
  const f=fixture();let homes=0;const courses=[];
  await f.mount({openHome:()=>{homes++;},openCourse:entry=>courses.push(entry)});
  await act(f,'reader-home');await act(f,'reader-course');
  assert.equal(homes,1);assert.equal(courses[0].id,'A1');
  f.dom.window.close();
  const fallback=fixture();await fallback.mount();await act(fallback,'reader-home');await act(fallback,'reader-course');
  assert.deepEqual(fallback.opened,['AI Course Library.md','Library/Catalog/A1.md']);fallback.dom.window.close();
});

test('invalid state, missing source and rendering errors never reset data', async () => {
  for (const options of [{readError:true},{missing:true},{state:{schemaVersion:2}},
    {renderMarkdown:async()=>{throw Error('<img src=x>');}}]) {
    const f=fixture(options);const controller=await f.mount();
    assert.match(f.get('reader-notice').textContent,/алдаа|буруу|олдсонгүй|img/);
    assert.equal(f.writes.length,0);assert.equal(f.container.querySelector('img'),null);
    controller.dispose();f.dom.window.close();
  }
});

test('stale asynchronous source rendering cannot replace a newer navigation and disposes late children', async () => {
  let first=true,finish;const releases=[];
  const f=fixture({renderMarkdown:(source,target,path)=>{
    const paint=()=>{const h=target.ownerDocument.createElement('h1');h.textContent=path;target.appendChild(h);return()=>releases.push(path);};
    if(first){first=false;return new Promise(resolve=>{finish=()=>resolve(paint());});}
    return Promise.resolve(paint());
  }});
  const pending=f.mount();await flush();
  await act(f,'reader-next');
  finish();const controller=await pending;await flush();
  assert.match(f.get('reader-title').textContent,/Дараагийн/);
  assert.match(f.container.querySelector('.cl-reader-article').textContent,/a2/);
  assert.ok(releases.includes('learning/a1.md'));
  controller.dispose();assert.ok(releases.includes('learning/a2.md'));f.dom.window.close();
});

test('external changes refresh an idle reader, preserve dirty fields and stop after disposal', async () => {
  const f=fixture();const controller=await f.mount();
  f.value('reader-note','Ноорог');
  f.external(core.updateEntry(f.state(),'A1',{question:'Шинэ асуулт'}));await flush();
  assert.equal(f.get('reader-note').value,'Ноорог');
  assert.equal(f.get('reader-question').value,'Шинэ асуулт');
  controller.dispose();assert.equal(f.container.childElementCount,0);
  f.external(core.selectEntry(f.state(),'A2'));await flush();assert.equal(f.container.childElementCount,0);
  f.dom.window.close();
});

test('a saved selection wins the fallback and explicit study action passes only the lesson ID', async () => {
  const state=core.selectEntry(core.createState(),'A2');
  const f=fixture({state});const studied=[];
  await f.mount({initialId:'A1',onStudy:id=>studied.push(id)});
  assert.match(f.get('reader-title').textContent,/Дараагийн/);
  await act(f,'reader-study');
  assert.deepEqual(studied,['A2']);assert.equal(f.writes.length,0);
  f.dom.window.close();
});

test('missing saved headings and a document without headings provide visible recovery', async () => {
  const state=core.updateEntry(core.createState(),'A1',{heading:'Устсан гарчиг'});
  const f=fixture({state});await f.mount();
  assert.match(f.get('reader-notice').textContent,/гарчиг өөрчлөгдсөн/);
  await act(f,'reader-resume-position');
  assert.match(f.get('reader-notice').textContent,/олдсонгүй/);
  f.dom.window.close();
  const plain=fixture();plain.files.set('learning/a1.md','Энгийн текст');await plain.mount();
  assert.match(plain.get('reader-position').textContent,/гарчиг алга/);
  await act(plain,'reader-save-position');
  assert.match(plain.get('reader-notice').textContent,/хадгалах гарчиг алга/);
  assert.equal(plain.writes.length,0);plain.dom.window.close();
});

test('duplicate headings remain selectable and bookmarks use an explicit choice despite viewport movement', async () => {
  const f=fixture();f.files.set('learning/a1.md','# Нэр\n## Давталт\n## Давталт');await f.mount({today:undefined});
  const controls=[...f.container.querySelectorAll('[data-heading-key]')];
  assert.deepEqual(controls.map(e=>e.dataset.headingKey),['Нэр','Давталт','Давталт · 2']);
  f.value('reader-heading-choice','Давталт · 2','change');
  const headings=[...f.container.querySelectorAll('.cl-reader-article h1,.cl-reader-article h2')];
  headings.forEach((element,index)=>{element.getBoundingClientRect=()=>({top:[20,200,400][index]});});
  await act(f,'reader-save-position');
  assert.equal(f.state().entries.A1.heading,'Давталт · 2');
  assert.match(f.state().entries.A1.updatedAt,/^\d{4}-\d{2}-\d{2}$/);
  f.dom.window.close();
});

test('empty catalog and unsafe sources fail safely without data creation', async () => {
  const empty=fixture();const controller=await empty.mount({entries:[]});
  assert.match(empty.container.textContent,/каталогт алга/);assert.equal(empty.writes.length,0);
  controller.dispose();empty.dom.window.close();
  for(const path of ['PROGRESS.md','learning/../PROGRESS.md','learning\\lesson.md']) {
    const f=fixture();await f.mount({entries:[{...entries[0],path}]});
    assert.match(f.get('reader-notice').textContent,/зам буруу/);
    assert.equal(f.rendered.length,0);assert.equal(f.writes.length,0);f.dom.window.close();
  }
});

test('no-change save avoids writes and callback failures remain plain visible errors', async () => {
  const f=fixture();await f.mount({openHome:async()=>{throw Error('<img src=x>');}});
  await act(f,'reader-notes-form','submit');
  assert.match(f.get('reader-notice').textContent,/шинэ өөрчлөлт алга/);
  await act(f,'reader-home');
  assert.match(f.get('reader-notice').textContent,/img/);assert.equal(f.container.querySelector('img'),null);
  assert.equal(f.writes.length,0);f.dom.window.close();
  const broken=fixture({writeError:true});await broken.mount();await act(broken,'reader-next');
  assert.match(broken.get('reader-title').textContent,/Эхний/);broken.dom.window.close();
});

test('small reading panes fold reading controls and reveal bookmark actions through a labelled disclosure', async () => {
  for(const options of [{containerWidth:390},{containerWidth:0,viewportWidth:390}]) {
    const f=fixture(options);const controller=await f.mount();
    const toc=f.container.querySelector('details.cl-reader-toc');
    assert.ok(toc);
    assert.equal(toc.open,false);
    assert.match(toc.querySelector('summary').textContent,/Агуулга ба үргэлжлүүлэх/);
    assert.equal(f.container.querySelector('details.cl-reader-desk').open,false);
    const bookmark=f.get('reader-bookmark');
    assert.equal(bookmark.tagName,'DETAILS');assert.equal(bookmark.open,false);
    for(const id of ['reader-save-position','reader-resume-position','reader-saved-position']) {
      assert.equal(f.get(id).closest('details'),bookmark,id);
    }
    bookmark.open=true;
    await act(f,'reader-save-position');
    assert.equal(f.state().entries.A1.heading,'Эхний хичээл');
    controller.dispose();f.dom.window.close();
  }
});

test('an already-open reader follows the first creation of private reading state', async () => {
  const f=fixture();const controller=await f.mount();
  assert.match(f.get('reader-title').textContent,/Эхний/);
  f.external(core.selectEntry(f.state(),'A2'),'create');await flush();
  assert.match(f.get('reader-title').textContent,/Дараагийн/);
  controller.dispose();
  f.external(core.selectEntry(f.state(),'A1'),'create');await flush();
  assert.equal(f.container.childElementCount,0);f.dom.window.close();
});

test('desktop disclosure defaults use pane width and preserve the reader choice across refresh and navigation', async () => {
  const f=fixture({containerWidth:1100,viewportWidth:390});const controller=await f.mount();
  assert.equal(f.container.querySelector('details.cl-reader-toc').open,true);
  assert.equal(f.container.querySelector('details.cl-reader-desk').open,true);
  f.container.querySelector('details.cl-reader-toc').open=false;
  f.container.querySelector('details.cl-reader-desk').open=false;
  await controller.refresh();
  assert.equal(f.container.querySelector('details.cl-reader-toc').open,false);
  assert.equal(f.container.querySelector('details.cl-reader-desk').open,false);
  await act(f,'reader-next');
  assert.equal(f.container.querySelector('details.cl-reader-toc').open,false);
  assert.equal(f.container.querySelector('details.cl-reader-desk').open,false);
  controller.dispose();f.dom.window.close();
  const small=fixture({containerWidth:650});await small.mount();
  small.container.querySelector('details.cl-reader-toc').open=true;
  small.container.querySelector('details.cl-reader-desk').open=true;
  await act(small,'reader-next');
  assert.equal(small.container.querySelector('details.cl-reader-toc').open,true);
  assert.equal(small.container.querySelector('details.cl-reader-desk').open,true);
  small.dom.window.close();
});

test('TOC selection stays the bookmark choice after returning to the top controls', async () => {
  const f=fixture();await f.mount();
  f.container.querySelector('[data-heading-key="Дасгал"]').click();await flush();
  assert.equal(f.get('reader-heading-choice').value,'Дасгал');
  const headings=[...f.container.querySelectorAll('.cl-reader-article h1,.cl-reader-article h2')];
  headings.forEach((element,index)=>{element.getBoundingClientRect=()=>({top:[30,600,1100][index]});});
  await act(f,'reader-save-position');
  assert.equal(f.state().entries.A1.heading,'Дасгал');
  assert.equal(f.get('reader-heading-choice').value,'Дасгал');
  f.dom.window.close();
});

test('notes shortcut opens a folded mobile desk and brings its editable note into focus', async () => {
  const f=fixture({containerWidth:390});const controller=await f.mount();
  assert.equal(f.get('reader-desk').open,false);
  await act(f,'reader-open-notes');
  assert.equal(f.get('reader-desk').open,true);
  assert.match(f.scrolled.at(-1),/Миний тэмдэглэл/);
  assert.equal(f.dom.window.document.activeElement,f.get('reader-note'));
  await controller.refresh();
  assert.equal(f.get('reader-desk').open,true);
  controller.dispose();f.dom.window.close();
});

test('preferences and bookmarks start quiet and preserve explicit disclosure choices', async () => {
  for(const containerWidth of [390,1100]) {
    const f=fixture({containerWidth});const controller=await f.mount();
    const preferences=f.get('reader-preferences'),bookmark=f.get('reader-bookmark');
    assert.equal(preferences.tagName,'DETAILS');assert.equal(preferences.open,false);
    assert.equal(bookmark.open,false);
    assert.equal(preferences.querySelector('summary').textContent,'Унших тохиргоо');
    assert.equal(bookmark.querySelector('summary').textContent,'Үргэлжлүүлэх хэсэг');
    assert.equal(f.get('reader-font-size').closest('details'),preferences);
    assert.equal(f.get('reader-width').closest('details'),preferences);
    assert.equal(f.get('reader-spacing').closest('details'),preferences);
    preferences.open=true;bookmark.open=true;
    await controller.refresh();
    assert.equal(f.get('reader-preferences').open,true);
    assert.equal(f.get('reader-bookmark').open,true);
    await act(f,'reader-next');
    assert.equal(f.get('reader-preferences').open,true);
    assert.equal(f.get('reader-bookmark').open,true);
    controller.dispose();f.dom.window.close();
  }
});

test('an exact duplicate source title is hidden but its TOC and saved heading scroll to the interface title', async () => {
  const f=fixture();const controller=await f.mount();
  const sourceTitle=f.container.querySelector('.cl-reader-article h1');
  assert.equal(sourceTitle.hidden,true);
  assert.equal(f.container.querySelectorAll('h1:not([hidden])').length,1);
  f.container.querySelector('[data-heading-key="Эхний хичээл"]').click();await flush();
  assert.equal(f.scrolledElements.at(-1),f.get('reader-title'));
  await act(f,'reader-save-position');await controller.refresh();
  assert.equal(f.state().entries.A1.heading,'Эхний хичээл');
  assert.equal(f.scrolledElements.at(-1),f.get('reader-title'));
  controller.dispose();f.dom.window.close();
});

test('different source H1 headings remain visible and only normalized exact titles are suppressed', async () => {
  const other=fixture();other.files.set('learning/a1.md','# Өөр гарчиг\n## Агуулга');await other.mount();
  assert.equal(other.container.querySelector('.cl-reader-article h1').hidden,false);
  assert.equal(other.container.querySelectorAll('h1:not([hidden])').length,2);other.dom.window.close();
  const exact=fixture();exact.files.set('learning/a1.md','#   Эхний   хичээл  \n# Дараах тусдаа гарчиг');await exact.mount();
  const titles=[...exact.container.querySelectorAll('.cl-reader-article h1')];
  assert.equal(titles[0].hidden,true);assert.equal(titles[1].hidden,false);
  assert.equal(exact.container.querySelectorAll('[data-heading-key]').length,2);
  exact.dom.window.close();
});

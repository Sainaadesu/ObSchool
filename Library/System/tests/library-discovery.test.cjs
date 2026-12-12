'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const discovery = require('../library-discovery.js');
const overviews = require('../course-overviews.json');
const entries = require('../catalog.json').entries;
const vaultRoot = path.resolve(__dirname, '../../..');

function state(activeId = null, records = {}) {
  return { schemaVersion:1, activeId,
    preferences:{fontSize:18,width:'comfortable',spacing:'normal'}, entries:records };
}
function record(patch = {}) {
  return {heading:'',note:'',question:'',nextStep:'',saved:false,updatedAt:null,...patch};
}
function setup(extra = {}) {
  const dom = new JSDOM('<main></main>');
  const events = [];
  const opts = {container:dom.window.document.querySelector('main'),entries,overviews,state:state(),
    onOpenReader:id=>events.push(['reader',id]),onOpenCourse:key=>events.push(['course',key]),
    onOpenSource:target=>events.push(['source',target]),...extra};
  return {dom,opts,events,get:id=>opts.container.querySelector(`[data-testid="${id}"]`),
    close:()=>dom.window.close()};
}
const flush = () => new Promise(resolve=>setTimeout(resolve,0));

test('overview registry covers every existing shelf/course once and cites real source files', () => {
  const actualKeys = [...new Set(entries.map(e=>`${e.shelf}:${e.course}`))].sort();
  assert.equal(overviews.schemaVersion,1);
  assert.deepEqual(overviews.courses.map(c=>c.key).sort(),actualKeys);
  for (const course of overviews.courses) {
    assert.equal(course.key,`${course.shelf}:${course.course}`);
    for (const field of ['title','audience','prerequisite','route']) assert.ok(course[field]?.trim(),`${course.key}: ${field}`);
    assert.ok(course.outcomes.length>=1 && course.outcomes.length<=3);
    assert.ok(course.sourceRefs.length>=1);
    const entrance=fs.readFileSync(path.join(vaultRoot,`Library/Courses/${course.shelf}-${course.course}.md`),'utf8');
    assert.ok(entrance.includes(`courseKey:${JSON.stringify(course.key)}`),`${course.key}: exact course entrance`);
    assert.match(entrance,/kind: course-entrance/);
    for (const ref of course.sourceRefs) assert.ok(fs.existsSync(path.join(vaultRoot,ref.split('#')[0])),ref);
    if (['03','04'].includes(course.shelf)) assert.match(course.route,/лавлах/i);
  }
});

test('first visit gives three clear starting choices without inventing reading activity', async () => {
  const t=setup();
  const controller=discovery.renderWelcome(t.opts);
  assert.match(t.opts.container.textContent,/Эндээс эхлэх/);
  assert.equal(t.get('welcome-resume'),null);
  assert.equal(t.opts.container.querySelectorAll('[data-start-course]').length,3);
  t.get('welcome-course-01-C00').click(); await flush();
  assert.deepEqual(t.events,[['course','01:C00']]);
  controller.dispose(); assert.equal(t.opts.container.childElementCount,0); t.close();
});

test('welcome resumes the selected reading entry and genuine saved next step', async () => {
  const t=setup({state:state('LC-01',{'LC-01':record({heading:'Мэдэгдэл',nextStep:'Эсрэг жишээ гаргах'})})});
  discovery.renderWelcome(t.opts);
  assert.match(t.opts.container.textContent,/Эсрэг жишээ гаргах/);
  assert.match(t.opts.container.textContent,/Мэдэгдэл/);
  t.get('welcome-resume').click(); await flush();
  assert.deepEqual(t.events,[['reader','LC-01']]); t.close();
});

test('course overview shows source-grounded introduction and ordered reading route', async () => {
  const t=setup();
  const controller=discovery.renderCourses(t.opts);
  const expectedCourseCount = new Set(entries.map(e=>`${e.shelf}:${e.course}`)).size;
  assert.equal(t.opts.container.querySelectorAll('[data-course-key]').length,expectedCourseCount);
  assert.equal(controller.showCourse('01:C02'),true);
  assert.match(t.get('course-detail').textContent,/Хэнд зориулсан/);
  assert.match(t.get('course-detail').textContent,/Өмнө мэдэх зүйл/);
  const ids=[...t.opts.container.querySelectorAll('[data-reading-entry]')].map(e=>e.dataset.readingEntry);
  assert.deepEqual(ids,['C02-01','C02-02','C02-03']);
  t.get('course-read-C02-02').click(); await flush();
  assert.deepEqual(t.events,[['reader','C02-02']]);
  t.get('course-source-0').click(); await flush();
  assert.equal(t.events[1][0],'source');
  t.get('course-back').click(); await flush();
  assert.equal(t.opts.container.querySelectorAll('[data-course-key]').length,expectedCourseCount);
  controller.dispose();t.close();
});

test('course selection keeps shelf identity, notifies routing and supports initial selection', async () => {
  const t=setup({initialCourseKey:'05:LS'});
  const controller=discovery.renderCourses(t.opts);
  assert.match(t.get('course-detail').textContent,/суралцах/i);
  t.get('course-back').click(); await flush();
  t.get('course-04-CLOUD-00').click(); await flush();
  assert.deepEqual(t.events,[['course',null],['course','04:CLOUD-00']]);
  assert.equal(t.opts.container.querySelectorAll('[data-reading-entry]').length,3);
  assert.equal(controller.showCourse('missing'),false);
  assert.match(t.opts.container.querySelector('[role=alert]').textContent,/Курс олдсонгүй/);t.close();
});

test('empty personal desk explains exactly what can be saved', () => {
  const t=setup();discovery.renderDesk(t.opts);
  assert.match(t.opts.container.textContent,/хадгалсан хичээл алга/i);
  assert.match(t.opts.container.textContent,/тэмдэглэл.*алга/i);
  assert.equal(t.opts.container.querySelectorAll('[data-desk-entry]').length,0);t.close();
});

test('desk shows saved lessons separately from notes, question and next step without fabricating progress', async () => {
  const st=state('LC-01',{
    'LC-01':record({saved:true,heading:'Яагаад?',note:'Миний ойлголт',question:'Юуг үндэслэл гэдэг вэ?',nextStep:'Нэг шинэ мэдэгдэл задлах',updatedAt:'2026-11-11'}),
    'LS-01':record({question:'Сэргээх гэдэг юу вэ?',updatedAt:'2026-11-10'})});
  const before=JSON.stringify(st),t=setup({state:st});discovery.renderDesk(t.opts);
  assert.equal(t.opts.container.querySelectorAll('[data-saved-entry]').length,1);
  assert.equal(t.opts.container.querySelectorAll('[data-note-entry]').length,2);
  for(const text of ['Миний ойлголт','Юуг үндэслэл гэдэг вэ?','Нэг шинэ мэдэгдэл задлах','Яагаад?']) assert.ok(t.opts.container.textContent.includes(text));
  t.get('desk-saved-LC-01').click();await flush();
  t.get('desk-course-05-LC').click();await flush();
  assert.deepEqual(t.events,[['reader','LC-01'],['course','05:LC']]);
  assert.equal(JSON.stringify(st),before);t.close();
});

test('personal text and catalogue strings are displayed as text rather than executable HTML', () => {
  const t=setup({state:state('LC-01',{'LC-01':record({note:'<img src=x onerror=alert(1)>',question:'<script>alert(2)</script>',saved:true})})});
  discovery.renderDesk(t.opts);
  assert.equal(t.opts.container.querySelector('img,script'),null);
  assert.ok(t.opts.container.textContent.includes('<img'));t.close();
});

test('callback rejection is visible and disposed controls cannot start navigation', async () => {
  const t=setup({onOpenCourse:async()=>{throw Error('Нээж чадсангүй');}});
  const controller=discovery.renderWelcome(t.opts);
  const control=t.get('welcome-course-01-C00');control.click();await flush();
  assert.match(t.opts.container.querySelector('[role=alert]').textContent,/Нээж чадсангүй/);
  controller.dispose();control.click();await flush();
  assert.equal(t.opts.container.childElementCount,0);t.close();
});

test('invalid registry, reading state and unsafe source paths fail closed visibly', () => {
  for (const extra of [
    {overviews:{schemaVersion:9,courses:[]}},
    {overviews:{schemaVersion:1,courses:[{...overviews.courses[0],sourceRefs:['javascript:alert(1)']}] }},
    {state:state('unknown')},
    {state:state(null,{'unknown':record({saved:true})})},
  ]) {
    const t=setup(extra);const controller=discovery.renderWelcome(t.opts);
    assert.ok(t.opts.container.querySelector('[role=alert]'));
    assert.equal(t.opts.container.querySelector('button'),null);controller.dispose();t.close();
  }
});

test('empty catalogue/course registry gives a safe empty library view', () => {
  const t=setup({entries:[],overviews:{schemaVersion:1,courses:[]}});
  const controller=discovery.renderCourses(t.opts);
  assert.match(t.opts.container.textContent,/Курс хараахан нэмээгүй/);
  controller.dispose();t.close();
});

test('duplicate and mismatched course keys are rejected before creating navigation', () => {
  for (const courses of [
    [...overviews.courses,overviews.courses[0]],
    [{...overviews.courses[0],key:'wrong'},...overviews.courses.slice(1)],
    overviews.courses.slice(1),
  ]) {
    const t=setup({overviews:{schemaVersion:1,courses}});
    discovery.renderCourses(t.opts);
    assert.ok(t.opts.container.querySelector('[role=alert]'));
    assert.equal(t.opts.container.querySelector('button'),null);t.close();
  }
});

test('reading core validation/getter is used when injected and absent callbacks remain harmless', async () => {
  const calls=[];
  const core={validateState:(value,catalog)=>calls.push(['validate',value,catalog]),
    getEntry:(value,id)=>{calls.push(['get',id]);return value.entries[id]||record();}};
  const t=setup({core,state:state('LC-01'),onOpenReader:undefined,onOpenCourse:undefined});
  discovery.renderWelcome(t.opts);
  assert.equal(calls[0][0],'validate');
  assert.ok(calls.some(call=>call[0]==='get'&&call[1]==='LC-01'));
  t.get('welcome-resume').click();await flush();
  assert.equal(t.opts.container.querySelector('[role=alert]'),null);t.close();
});

test('source links retain native vault-relative targets without a custom source opener', () => {
  const t=setup({onOpenSource:undefined});
  discovery.renderCourses({...t.opts,initialCourseKey:'01:C02'});
  const link=t.get('course-source-0');
  assert.equal(link.dataset.href,'ROADMAP.md');
  assert.equal(link.getAttribute('href'),'ROADMAP.md');
  assert.ok(link.classList.contains('internal-link'));t.close();
});

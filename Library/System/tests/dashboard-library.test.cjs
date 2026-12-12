'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const { createLibrary, coursePath } = require('../dashboard-library.js');

const entries = [{ id:'C00-01', path:'learning/lessons/C00/C00-01.md', course:'C00', shelf:'01', title:'Эхлэх' }];
function setup(options = {}) {
  const calls = [];
  let state = { activeId:null };
  const store = { path:'Library/Personal/READING.md', read:async()=>{ if(options.readError) throw Error('Бүтэц буруу'); return state; },
    update:async change=>{ state=change(state); calls.push('reading-write'); return state; } };
  const core = { validateState:()=>{}, selectEntry:(s,id)=>{ if(!entries.some(e=>e.id===id)) throw Error('ID буруу'); return {...s,activeId:id}; } };
  const discovery = Object.fromEntries(['renderWelcome','renderCourses','renderDesk'].map(name=>[name, opts=>{ calls.push({name,...opts}); return {dispose(){calls.push('dispose')}}; }]));
  const app = { workspace:{openLinkText:async(...args)=>{if(options.openError) throw Error('Нээсэнгүй');calls.push(args);}} };
  return {calls,store,core,app,discovery,overviews:{schemaVersion:1,courses:[]},get state(){return state}};
}
test('reading entry navigation writes only convenience state then opens the fixed reader note',async()=>{
  const f=setup();const library=createLibrary({...f,entries});
  await library.refresh(); await library.openReader('C00-01');
  assert.equal(f.state.activeId,'C00-01');
  assert.deepEqual(f.calls,['reading-write',['Library/Унших.md','',true]]);
  await assert.rejects(library.openReader('../../bad'),/ID/);
  assert.equal(f.calls.length,2);
});
test('discovery receives latest reading state, course callbacks and safe native source navigation',async()=>{
  const f=setup();const library=createLibrary({...f,entries});
  await library.refresh();
  const dom=new JSDOM('<main></main>');const container=dom.window.document.querySelector('main');
  const onOpenCourse=()=>{};
  const view=library.renderCourses(container,onOpenCourse,'01:C00');
  const call=f.calls[0];assert.equal(call.name,'renderCourses');assert.equal(call.initialCourseKey,'01:C00');
  assert.equal(call.onOpenCourse,onOpenCourse);assert.equal(call.state.activeId,null);
  await call.onOpenSource('learning/lessons/C00/SESSIONS.md#c00-01');
  await assert.rejects(call.onOpenSource('../secret'),/зам/);
  assert.deepEqual(f.calls[1],['learning/lessons/C00/SESSIONS.md#c00-01','',true]);
  library.renderWelcome(container,onOpenCourse);library.renderDesk(container,onOpenCourse);view.dispose();
  assert.ok(f.calls.some(c=>c.name==='renderWelcome'));assert.ok(f.calls.some(c=>c.name==='renderDesk'));
  dom.window.close();
});
test('an existing reader tab is revealed without replacing a dashboard with unsaved drafts',async()=>{
  const f=setup(); const leaf={view:{file:{path:'Library/Унших.md'}}};
  f.app.workspace.getLeavesOfType=type=>{assert.equal(type,'markdown');return[leaf];};
  f.app.workspace.revealLeaf=async target=>{assert.equal(target,leaf);f.calls.push('reveal');};
  const library=createLibrary({...f,entries}); await library.openReader('C00-01');
  assert.deepEqual(f.calls,['reading-write','reveal']);
});
test('duplicate note tabs reuse the last matching view so a newly loaded library is preferred',async()=>{
  const f=setup();const old={view:{file:{path:'Library/Унших.md'}}};const latest={view:{file:{path:'Library/Унших.md'}}};
  f.app.workspace.getLeavesOfType=()=>[old,latest];let revealed;
  f.app.workspace.revealLeaf=async leaf=>{revealed=leaf;};
  const library=createLibrary({...f,entries});await library.openReader('C00-01');assert.equal(revealed,latest);
});
test('each course has an exact bookmarkable entrance path and unsafe components are rejected',()=>{
  assert.equal(coursePath(entries[0]),'Library/Courses/01-C00.md');
  for(const entry of [{shelf:'../',course:'C00'},{shelf:'01',course:'../x'},{shelf:'01',course:''}])assert.throws(()=>coursePath(entry),/Курс/);
});
test('reading read/open failures remain visible to the caller without resetting any file',async()=>{
  const f=setup({readError:true});const library=createLibrary({...f,entries});
  await assert.rejects(library.refresh(),/Бүтэц/);assert.equal(f.calls.length,0);
  const g=setup({openError:true});const other=createLibrary({...g,entries,qa:true});
  await assert.rejects(other.openReader('C00-01'),/Нээсэнгүй/);
  assert.equal(g.state.activeId,'C00-01');assert.deepEqual(g.calls,['reading-write']);
});

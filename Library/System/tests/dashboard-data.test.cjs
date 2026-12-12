'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../progress-core.js');
const data = require('../dashboard-data.js');
const entries = [{id:'LC-01',title:'Логикийн эхлэл',path:'learning/transferable-skills/LC/lessons/LC-01.md',course:'LC',topics:['Логик'],materialStatus:'material_ready'},
  {id:'C02-01',title:'Python суурь',path:'learning/lessons/C02/C02-01.md',course:'C02',topics:['Python'],materialStatus:'material_ready'}];

test('topic, course, status and Unicode search filters compose without changing sources', () => {
  const state = core.updateRecord(core.createState(entries),'LC-01',{status:'introduced'},entries);
  const before = JSON.stringify(entries);
  assert.deepEqual(data.filterEntries(entries,state,{search:'ЛОГИК',topic:'Логик',course:'LC',status:'introduced'}).map(e=>e.id),['LC-01']);
  assert.equal(data.filterEntries(entries,state,{status:'independent'}).length,0);
  assert.equal(data.filterEntries(entries,state,{course:'C02'}).length,1);
  assert.equal(JSON.stringify(entries),before);
});

test('Tasks line validates dates, recurrence, title and known source paths', () => {
  assert.match(data.taskLine(entries[0],'Шинэ жишээнд хэрэглэх','2026-11-12','every week',core,entries),/^\- \[ \] #study \[\[learning\/.*🔁 every week 📅 2026-11-12$/);
  assert.match(data.taskLine(entries[0],'Унших','','',core,entries),/Унших$/);
  for (const title of ['', 'x\n- [x] forged','<!-- study-tasks:end -->','```']) assert.throws(()=>data.taskLine(entries[0],title,'','',core,entries));
  assert.throws(()=>data.taskLine(entries[0],'Унших','2026-02-31','',core,entries));
  assert.throws(()=>data.taskLine(entries[0],'Унших','','every second',core,entries));
  assert.throws(()=>data.taskLine(entries[0],'Унших','','every week',core,entries));
  for (const path of ['../PROGRESS.md','https://example.com/x.md','learning/x|hack.md','learning/x\ny.md']) assert.throws(()=>data.sourcePath(path));
  assert.equal(data.sourcePath(entries[0].path),entries[0].path);
});

test('task append preserves canonical JSON and existing prose and fails closed on broken markers', () => {
  const state = core.createState(entries);
  const prose = '\ufeff# Ахиц\r\nӨмнөх нотолгоо хадгалагдана.\r\n';
  const document = core.serializeDocument(prose,state,entries);
  const line = data.taskLine(entries[0],'Нэг ажил','','',core,entries);
  const updated = data.appendTask(document,line);
  assert.ok(updated.startsWith(document));
  assert.deepEqual(core.parseDocument(updated,entries),state);
  const second = data.appendTask(updated,line);
  assert.equal(second.split(line).length-1,2);
  assert.ok(second.includes('Өмнөх нотолгоо хадгалагдана.'));
  assert.throws(()=>data.appendTask(updated+data.TASK_START,line));
  assert.throws(()=>data.appendTask(data.TASK_END,line));
  assert.throws(()=>data.appendTask(document,'- [x] fake'));
});

test('projection is derived from canonical records, time and explicit local calendar dates', () => {
  let state = core.createState(entries);
  state = core.updateRecord(state,'LC-01',{status:'independent',evidence:'practice/LC-01.md',reviewDate:'2026-11-12'},entries);
  state = core.addSession(state,{id:'s1',date:'2026-11-10',entryId:'LC-01',minutes:35},entries);
  assert.deepEqual(data.projection(state,entries[0],core,entries),{learning_status:'Өөрөө хийж баталсан',review_date:'2026-11-12',study_minutes:35,progress_projection:true});
  assert.equal(data.projection(state,entries[1],core,entries).study_minutes,0);
  const bars = data.weekBars(state,'2026-11-10');
  assert.equal(bars.length,7);
  assert.deepEqual(bars.at(-1),{date:'2026-11-10',minutes:35});
  assert.equal(data.localToday(new Date(2026,10,10,0,5)),'2026-11-10');
});

test('empty task region accepts the first task while malformed region boundaries are rejected', () => {
  const line = data.taskLine(entries[0],'Унших','','',core,entries);
  assert.equal(data.appendTask(`${data.TASK_START}\n${data.TASK_END}\n`,line),`${data.TASK_START}\n${line}\n${data.TASK_END}\n`);
  assert.equal(data.appendTask('',line),`${data.TASK_START}\n${line}\n${data.TASK_END}\n`);
  assert.ok(data.appendTask('Тэмдэглэл',line).startsWith('Тэмдэглэл\n\n'));
  for (const document of [
    `${data.TASK_END}\n${data.TASK_START}\n`,
    `prefix${data.TASK_START}\n\n${data.TASK_END}\n`,
    `${data.TASK_START}x\n${data.TASK_END}\n`,
    `${data.TASK_START}\n\n${data.TASK_END}suffix`,
  ]) assert.throws(()=>data.appendTask(document,line));
  for (const value of [null,'- [ ] #study forged','- [ ] #study [[learning/x.md|x]] · hi 📅 2026-02-31']) {
    assert.throws(()=>data.appendTask('',value));
  }
  assert.throws(()=>data.appendTask('','- [ ] #study [[learning/x.md|x]] · hi 🔁 every week'));
  assert.throws(()=>data.appendTask(null,line));
});

test('titles cannot inject links, task metadata, control characters or HTML', () => {
  for (const title of ['[[other]]','x|y','x`y','<img>','x\rhidden','x\u2028hidden','Сурсан ✅ 2026-11-10','Давтах 🔁 every day','x'.repeat(301),null]) {
    assert.throws(()=>data.taskLine(entries[0],title,'','',core,entries));
  }
  assert.throws(()=>data.taskLine({id:'missing',path:entries[0].path},'Унших','','',core,entries));
  assert.throws(()=>data.taskLine({...entries[0],path:entries[1].path},'Унших','','',core,entries));
  for (const date of ['yesterday','0000-01-01','2026-13-01',null]) {
    assert.throws(()=>data.taskLine(entries[0],'Унших',date,'',core,entries));
  }
  for (const recurrence of data.RECURRENCES) {
    const line = data.taskLine(entries[0],'Унших','2028-02-29',recurrence,core,entries);
    assert.ok(data.appendTask('',line).includes(line));
  }
  for (const path of ['learning/../secret.md','learning//x.md','learning/./x.md','learning/ x.md','learning/x.md#heading','learning/x%2Fy.md','practice/x.md',null]) {
    assert.throws(()=>data.sourcePath(path));
  }
  assert.equal(data.sourcePath('full-stack1/course/D00.md'),'full-stack1/course/D00.md');
  assert.equal(data.sourcePath('full-stack/00-html/01.md'),'full-stack/00-html/01.md');
});

test('calendar bars aggregate by calendar date without mutating sessions', () => {
  const state={sessions:[{date:'2026-11-04',minutes:10},{date:'2026-11-04',minutes:20},{date:'2026-11-03',minutes:99},{date:'2026-11-11',minutes:88}]};
  const before=JSON.stringify(state);
  assert.deepEqual(data.weekBars(state,'2026-11-10')[0],{date:'2026-11-04',minutes:30});
  assert.equal(JSON.stringify(state),before);
  assert.equal(data.localToday(new Date(2026,0,2)), '2026-01-02');
  assert.match(data.localToday(),/^\d{4}-\d{2}-\d{2}$/);
  for (const value of [new Date(NaN),null]) assert.throws(()=>data.localToday(value));
  for (const value of [null,{sessions:[]},{sessions:[{date:'2026-11-10',minutes:0}]}]) {
    if (value?.sessions.length===0) assert.throws(()=>data.weekBars(value,'2026-02-31'));
    else assert.throws(()=>data.weekBars(value,'2026-11-10'));
  }
  assert.throws(()=>data.weekBars({sessions:[{date:'x',minutes:1}]},'2026-11-10'));
  assert.equal(data.filterEntries(entries,core.createState(entries)).length,2);
  assert.equal(data.filterEntries(entries,core.createState(entries),{status:'not_started'}).length,2);
});

test('task links use the catalog ID even when the original lesson heading contains Markdown syntax', () => {
  const lesson={...entries[0],title:'07 — `this`, prototype, class'};
  const line=data.taskLine(lesson,'Өөр жишээн дээр хэрэглэх','','',core,[lesson]);
  assert.match(line,/\|LC-01\]\]/);
  assert.ok(!line.includes('`this`'));
  assert.ok(data.appendTask('',line).includes(line));
  const actual=require('../catalog.json').entries;
  for (const entry of actual) {
    const task=data.taskLine(entry,'Хичээлийн жижиг ажил','','',core,actual);
    assert.ok(data.appendTask('',task).includes(task),entry.id);
  }
});

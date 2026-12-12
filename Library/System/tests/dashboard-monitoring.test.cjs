'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../progress-core.js');
const { buildOverview } = require('../dashboard-monitoring.js');

const entries = [
  { id:'LC-01', title:'Мэдэгдэл', course:'LC', courseTitle:'Логик' },
  { id:'LC-02', title:'Үндэслэл', course:'LC', courseTitle:'Логик' },
  { id:'C02-01', title:'Python', course:'C02', courseTitle:'Програмчлал' },
  { id:'C02-02', title:'Файл', course:'C02', courseTitle:'Програмчлал' },
  { id:'FL-01', title:'Төсөв', course:'FL' },
];

function session(state, id, date, minutes, entryId = 'LC-01') {
  return core.addSession(state, { id, date, minutes, entryId }, entries);
}

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

test('an empty learner record yields an aligned calendar without invented activity', () => {
  const state = core.createState(entries);
  const view = buildOverview(state, entries, '2026-11-11', core);
  assert.equal(view.todayMinutes, 0);
  assert.equal(view.weekMinutes, 0);
  assert.equal(view.activeDaysThisWeek, 0);
  assert.equal(view.totalStudyDays, 0);
  assert.equal(view.streak, 0);
  assert.equal(view.heatmap.length, 84);
  assert.equal(view.heatmap[0].date, '2026-08-24');
  assert.equal(view.heatmap.at(-1).date, '2026-11-15');
  assert.equal(view.heatmap.filter(day => day.future).length, 4);
  assert.ok(view.heatmap.every(day => day.minutes === 0 && day.sessions === 0 && day.level === 0));
  assert.deepEqual(view.heatmap[0], { date:'2026-08-24', minutes:0, sessions:0, level:0, weekday:0, weekIndex:0, future:false });
  assert.equal(view.heatmap.at(-1).weekday, 6);
  assert.equal(view.heatmap.at(-1).weekIndex, 11);
  assert.deepEqual(view.courses.map(course => course.id), ['LC']);
  assert.equal(view.activeCourse.total, 2);
  assert.equal(view.activeCourse.started, 0);
  assert.equal(view.activeCourse.mastered, 0);
  assert.deepEqual(view.recentSessions, []);
});

test('recorded minutes aggregate by real day and future dates stay out of monitoring', () => {
  let state = core.createState(entries);
  state = session(state, 's1', '2026-11-09', 20);
  state = session(state, 's2', '2026-11-09', 30);
  state = session(state, 's3', '2026-11-11', 60, 'LC-02');
  state = session(state, 's4', '2026-11-10', 40, 'C02-01');
  state = session(state, 's5', '2026-11-01', 120, 'C02-01');
  state = session(state, 's6', '2026-11-12', 500, 'LC-02');
  const view = buildOverview(state, entries, '2026-11-11', core);
  assert.equal(view.todayMinutes, 60);
  assert.equal(view.weekMinutes, 150);
  assert.equal(view.totalMinutes, 270);
  assert.equal(view.activeDaysThisWeek, 3);
  assert.equal(view.totalStudyDays, 4);
  assert.equal(view.streak, 3);
  assert.deepEqual(view.heatmap.find(day => day.date === '2026-11-09'), {
    date:'2026-11-09', minutes:50, sessions:2, level:2, weekday:0, weekIndex:11, future:false,
  });
  assert.equal(view.heatmap.find(day => day.date === '2026-11-11').level, 3);
  assert.equal(view.heatmap.find(day => day.date === '2026-11-01').level, 4);
  assert.equal(view.heatmap.find(day => day.date === '2026-11-12').minutes, 0);
  assert.equal(view.activeCourse.minutes, 110);
  assert.equal(view.activeCourse.started, 0);
  assert.equal(view.activeCourse.mastered, 0);
  assert.deepEqual(view.courses.map(course => course.id), ['LC', 'C02']);
  assert.equal(view.courses[1].minutes, 160);
  assert.equal(view.recentSessions.some(item => item.id === 's6'), false);
});

test('course progress uses explicit learning states and keeps the active course first', () => {
  let state = core.createState(entries);
  state = core.updateRecord(state, 'LC-01', { status:'assisted' }, entries);
  state = core.updateRecord(state, 'LC-02', { status:'independent', evidence:'practice/LC-02.md' }, entries);
  state = core.updateRecord(state, 'C02-01', { status:'retained', evidence:'practice/retest.md' }, entries);
  state = core.updateRecord(state, 'C02-02', { status:'needs_review' }, entries);
  state = core.updateRecord(state, 'FL-01', { status:'introduced' }, entries);
  state = core.setActive(state, 'C02-02', entries);
  const view = buildOverview(state, entries, '2026-11-11', core);
  assert.equal(view.activeCourse.id, 'C02');
  assert.equal(view.activeCourse.title, 'Програмчлал');
  assert.equal(view.activeCourse.total, 2);
  assert.equal(view.activeCourse.started, 2);
  assert.equal(view.activeCourse.mastered, 1);
  assert.equal(view.activeCourse.minutes, 0);
  assert.deepEqual(view.activeCourse.entries.map(item => [item.entry.id, item.status, item.minutes]), [
    ['C02-01', 'retained', 0], ['C02-02', 'needs_review', 0],
  ]);
  assert.deepEqual(view.courses.map(course => course.id), ['C02', 'LC', 'FL']);
  assert.equal(view.courses[1].started, 2);
  assert.equal(view.courses[1].mastered, 1);
  assert.equal(view.courses[2].title, 'FL');
  assert.equal(view.totalStudyDays, 0);
});

test('recent sessions show newest same-day records first and return at most eight', () => {
  let state = core.createState(entries);
  for (let index = 0; index < 10; index++) state = session(state, `s${index}`, '2026-11-10', index + 1);
  state = session(state, 'today', '2026-11-11', 15, 'C02-01');
  const view = buildOverview(state, entries, '2026-11-11', core);
  assert.deepEqual(view.recentSessions.map(item => item.id), ['today','s9','s8','s7','s6','s5','s4','s3']);
  assert.equal(view.recentSessions[0].entry, entries[2]);
  assert.equal(view.recentSessions[1].notes, '');
  assert.notEqual(view.recentSessions[0], state.sessions.at(-1));
});

test('calendar calculations cross leap days and year boundaries without timezone conversion', () => {
  let state = core.createState(entries);
  for (const [index,date] of ['2028-02-28','2028-02-29','2028-03-01'].entries()) {
    state = session(state, `leap${index}`, date, 10);
  }
  const leap = buildOverview(state, entries, '2028-03-01', core);
  assert.equal(leap.streak, 3);
  assert.equal(leap.weekMinutes, 30);
  assert.equal(leap.heatmap.find(day => day.date === '2028-02-29').minutes, 10);
  state = core.createState(entries);
  state = session(state, 'year1', '2026-12-31', 10);
  state = session(state, 'year2', '2027-01-01', 15);
  const year = buildOverview(state, entries, '2027-01-01', core);
  assert.equal(year.heatmap[0].date, '2026-10-12');
  assert.equal(year.heatmap.at(-1).date, '2027-01-03');
  assert.equal(year.streak, 2);
  assert.equal(year.weekMinutes, 25);
  assert.equal(year.activeDaysThisWeek, 2);
});

test('streak may end yesterday, while gaps and future-only sessions yield zero', () => {
  let state = core.createState(entries);
  state = session(state, 'yesterday', '2026-11-10', 29);
  state = session(state, 'before', '2026-11-09', 1);
  assert.equal(buildOverview(state, entries, '2026-11-11', core).streak, 2);
  assert.equal(buildOverview(state, entries, '2026-11-11', core).heatmap.find(day => day.date === '2026-11-10').level, 1);
  assert.equal(buildOverview(state, entries, '2026-11-12', core).streak, 0);
  state = session(core.createState(entries), 'future', '2026-11-12', 30, 'FL-01');
  const future = buildOverview(state, entries, '2026-11-11', core);
  assert.equal(future.totalStudyDays, 0);
  assert.equal(future.streak, 0);
  assert.deepEqual(future.courses.map(course => course.id), ['LC']);
});

test('frozen inputs remain unchanged, empty catalogs and no active selection remain usable', () => {
  let state = session(core.createState(entries), 's1', '2026-11-11', 30);
  const frozenEntries = freeze(JSON.parse(JSON.stringify(entries)));
  state = freeze(state);
  const before = JSON.stringify({ state, entries:frozenEntries });
  assert.doesNotThrow(() => buildOverview(state, frozenEntries, '2026-11-11', core));
  assert.equal(JSON.stringify({ state, entries:frozenEntries }), before);
  const empty = buildOverview(core.createState([]), [], '2026-11-11', core);
  assert.equal(empty.activeCourse, null);
  assert.deepEqual(empty.courses, []);
  assert.equal(empty.heatmap.length, 84);
  const noActive = buildOverview({ ...core.createState(entries), activeId:null }, entries, '2026-11-11', core);
  assert.equal(noActive.activeCourse, null);
  assert.deepEqual(noActive.courses, []);
});

test('invalid canonical state, catalog references and calendar dates fail through core validation', () => {
  const state = core.createState(entries);
  assert.throws(() => buildOverview({ ...state, schemaVersion:2 }, entries, '2026-11-11', core));
  assert.throws(() => buildOverview(state, [...entries, entries[0]], '2026-11-11', core));
  for (const today of ['2026-02-29','2026-13-01','2026-11-31','today',null]) {
    assert.throws(() => buildOverview(state, entries, today, core));
  }
});

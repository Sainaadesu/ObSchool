'use strict';

// Cross-check the approved plan against real source, navigation, and catalog data.
// These are preparation contracts, not tests of learner mastery or every fact.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const vault = path.resolve(__dirname, '../../..');
const base = path.join(vault, 'learning/extended-curriculum');
const inventory = JSON.parse(fs.readFileSync(path.join(base, 'course-index.json'), 'utf8'));
const entries = require('../catalog.json').entries;
const overviews = require('../course-overviews.json').courses;
const read = relative => fs.readFileSync(path.join(vault, relative), 'utf8');

function planned(course) {
  const plan = fs.readFileSync(path.join(base, 'courses', course.code, 'PLAN.md'), 'utf8');
  const pattern = new RegExp(`^\\|\\s*(${course.code}-\\d+)\\s*\\|`, 'gm');
  return Array.from(plan.matchAll(pattern), match => match[1]);
}

test('every extended plan unit has exactly one real source and dashboard/Bases entry', () => {
  const ids = inventory.courses.flatMap(planned);
  assert.equal(ids.length, inventory.plannedUnits);
  assert.equal(new Set(ids).size, ids.length);
  const actual = entries.filter(entry => entry.shelf === '06');
  assert.deepEqual(actual.map(entry => entry.id).toSorted(), ids.toSorted());
  for (const entry of actual) {
    const source = read(entry.path);
    const heading = /^# (.+)$/m.exec(source)?.[1];
    assert.equal(heading, entry.title, `${entry.id}: source title`);
    assert.ok(heading.startsWith(`${entry.id} · `), entry.id);
    const card = read(entry.catalogPath).replace(/\r\n/g, '\n');
    assert.match(card, /^kind: course-entry$/m);
    assert.ok(card.includes(`entry_id: ${entry.id}\n`), `${entry.id}: frontmatter ID`);
    assert.ok(card.includes(`source_path: ${entry.path}\n`), `${entry.id}: source path`);
    assert.ok(card.includes(`material_status: ${entry.materialStatus}\n`), `${entry.id}: material state`);
    assert.ok(card.includes(`[[${entry.path.slice(0, -3)}|`), `${entry.id}: clickable source`);
    for (const key of ['sessions', 'checkpoint', 'materialEvidence']) {
      assert.ok(fs.existsSync(path.join(vault, entry[key].split('#')[0])), `${entry.id}: ${key}`);
    }
  }
});

test('each extended course has a real overview, entrance, support package and matching manifest', () => {
  for (const course of inventory.courses) {
    const key = `06:${course.code}`;
    const overview = overviews.find(item => item.key === key);
    assert.ok(overview, `${key}: overview`);
    assert.ok(overview.prerequisite.trim());
    assert.ok(overview.outcomes.length >= 1 && overview.outcomes.length <= 3);
    const entrance = read(`Library/Courses/06-${course.code}.md`);
    assert.ok(entrance.includes(`courseKey:${JSON.stringify(key)}`), `${key}: route identity`);
    const folder = path.join(base, 'courses', course.code);
    for (const file of ['README.md', 'SESSIONS.md', 'CHECKPOINT.md', 'BUILD_STATUS.md', 'SOURCES.md']) {
      assert.ok(fs.statSync(path.join(folder, file)).size > 0, `${key}: ${file}`);
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(folder, 'lesson-manifest.json'), 'utf8'));
    const lessons = manifest.entries || manifest.lessons;
    assert.deepEqual(lessons.map(item => item.id).toSorted(), planned(course).toSorted(), key);
    for (const lesson of lessons) {
      assert.ok(lesson.sources?.length > 0, `${lesson.id}: source record`);
      assert.ok(lesson.sources.every(source => /^https?:\/\//.test(source.url)), lesson.id);
    }
  }
});

test('extended reading states still parse canonical learner data without manufacturing records', () => {
  const progress = require('../progress-core.js');
  const reading = require('../reading-core.js');
  const progressText = read('PROGRESS.md');
  const before = progress.parseDocument(progressText, entries);
  const roundTrip = progress.parseDocument(progress.serializeDocument(progressText, before, entries), entries);
  assert.deepEqual(roundTrip, before);
  const readingText = read('Library/Personal/READING.md');
  const readingState = reading.parseDocument(readingText, entries);
  assert.deepEqual(reading.parseDocument(readingText, entries), readingState);
});

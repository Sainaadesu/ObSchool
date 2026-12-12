'use strict';

// Pure state transitions. The Obsidian adapter alone reads/writes PROGRESS.md.
const START_MARKER = '<!-- course-dashboard-state:start -->';
const END_MARKER = '<!-- course-dashboard-state:end -->';
const STATUSES = Object.freeze(['not_started', 'introduced', 'assisted', 'independent', 'retained', 'needs_review']);
const RECORD_KEYS = Object.freeze(['status', 'lastStudied', 'reviewDate', 'evidence', 'help', 'notes']);
const SESSION_KEYS = Object.freeze(['id', 'date', 'entryId', 'minutes', 'notes', 'help', 'evidence']);
const STATE_KEYS = Object.freeze(['schemaVersion', 'activeId', 'records', 'sessions']);
const UNSAFE_IDS = Object.freeze(['__proto__', 'prototype', 'constructor']);
const DAY_MS = 86400000;
const MAX_TEXT_LENGTH = 4000;

function fail(message) {
  throw new Error(message);
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function checkKeys(value, allowed, required = []) {
  if (!isPlainObject(value)) fail('Бүртгэлийн бүтэц буруу байна.');
  const keys = Reflect.ownKeys(value);
  if (keys.some((key) => !allowed.includes(key) || !Object.getOwnPropertyDescriptor(value, key).enumerable)) {
    fail('Танихгүй эсвэл далд талбар байна.');
  }
  if (required.some((key) => !Object.hasOwn(value, key))) fail('Заавал бөглөх талбар дутуу байна.');
}

function checkId(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_./-]{0,199}$/.test(value) || UNSAFE_IDS.includes(value)) {
    fail('Бүртгэлийн ID буруу байна.');
  }
}

function catalogIds(entries) {
  if (!Array.isArray(entries)) fail('Хичээлийн каталог буруу байна.');
  const ids = Array.from(entries).map((entry) => {
    if (!isPlainObject(entry) || !Object.hasOwn(entry, 'id')) fail('Каталогт ID дутуу байна.');
    checkId(entry.id);
    return entry.id;
  });
  const known = new Set(ids);
  if (known.size !== ids.length) fail('Каталогт давхардсан ID байна.');
  return known;
}

function checkKnownId(id, known) {
  checkId(id);
  if (known && !known.has(id)) fail('Энэ хичээл каталогт байхгүй байна.');
}

function checkDate(value, nullable = false) {
  if (nullable && value === null) return;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail('Огноог YYYY-MM-DD хэлбэрээр оруулна.');
  const [year, month, day] = value.split('-').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > days[month - 1]) fail('Календарийн огноо буруу байна.');
}

function checkText(value) {
  if (typeof value !== 'string' || value.length > MAX_TEXT_LENGTH) fail('Тайлбар текст 4000 тэмдэгтээс ихгүй байна.');
}

function defaultRecord() {
  return { status: 'not_started', lastStudied: null, reviewDate: null, evidence: '', help: '', notes: '' };
}

function checkRecord(record) {
  checkKeys(record, RECORD_KEYS, RECORD_KEYS);
  if (!STATUSES.includes(record.status)) fail('Хичээлийн төлөв буруу байна.');
  checkDate(record.lastStudied, true);
  checkDate(record.reviewDate, true);
  for (const key of ['evidence', 'help', 'notes']) checkText(record[key]);
  if (['independent', 'retained'].includes(record.status) && !record.evidence.trim()) {
    fail('Өөрөө хийж баталсан ажилд нотолгооны файл эсвэл тайлбарын лавлагаа оруулна.');
  }
}

function checkSession(session, known) {
  checkKeys(session, SESSION_KEYS, SESSION_KEYS);
  checkId(session.id);
  checkKnownId(session.entryId, known);
  checkDate(session.date);
  if (!Number.isInteger(session.minutes) || session.minutes < 1 || session.minutes > 600) {
    fail('Суралцсан хугацаа 1–600 бүхэл минут байна.');
  }
  for (const key of ['notes', 'help', 'evidence']) checkText(session[key]);
}

function checkRecords(records, known) {
  if (!isPlainObject(records)) fail('Хичээлийн бүртгэлийн бүтэц буруу байна.');
  for (const id of Reflect.ownKeys(records)) {
    checkKnownId(id, known);
    if (!Object.getOwnPropertyDescriptor(records, id).enumerable) fail('Далд хичээлийн бүртгэл байна. Хадгалаагүй.');
    checkRecord(records[id]);
  }
}

/** Validate without changing the supplied state. Pass entries to check all references. */
function validateState(state, entries) {
  const known = entries === undefined ? null : catalogIds(entries);
  checkKeys(state, STATE_KEYS, STATE_KEYS);
  if (state.schemaVersion !== 1) fail('Ахицын бүртгэлийн хувилбар танигдсангүй. Файлыг дарж хадгалаагүй.');
  if (state.activeId !== null) checkKnownId(state.activeId, known);
  checkRecords(state.records, known);
  if (!Array.isArray(state.sessions)) fail('Суултын бүртгэл жагсаалт байх ёстой.');
  for (const session of state.sessions) checkSession(session, known);
  if (new Set(state.sessions.map((session) => session.id)).size !== state.sessions.length) {
    fail('Давхардсан суултын ID байна.');
  }
  return state;
}

function createState(entries) {
  catalogIds(entries);
  const first = entries.find((entry) => entry.id === 'LC-01' || entry.unitId === 'LC-01'
    || (typeof entry.path === 'string' && /(?:^|\/)LC-01\.md$/.test(entry.path))) || entries[0];
  return { schemaVersion: 1, activeId: first ? first.id : null, records: {}, sessions: [] };
}

function findRegion(markdown) {
  if (typeof markdown !== 'string') fail('Ахицын файл текст байх ёстой.');
  const starts = markdown.split(START_MARKER).length - 1;
  const ends = markdown.split(END_MARKER).length - 1;
  if (!starts && !ends) return null;
  if (starts !== 1 || ends !== 1) fail('Ахицын тусгай хэсэг дутуу эсвэл давхардсан байна. Хадгалаагүй.');
  const start = markdown.indexOf(START_MARKER);
  const end = markdown.indexOf(END_MARKER);
  const finish = end + END_MARKER.length;
  if (end <= start || (start > 0 && markdown[start - 1] !== '\n')) fail('Ахицын тусгай хэсгийн хил буруу байна.');
  const after = markdown.slice(finish);
  if (after && !after.startsWith('\n') && !after.startsWith('\r\n')) fail('Ахицын төгсгөлийн хил тусдаа мөрөнд байна.');
  return { start, end, finish };
}

function readRegion(markdown, region, entries) {
  const content = markdown.slice(region.start + START_MARKER.length, region.end);
  const match = /^\r?\n```json\r?\n([\s\S]*?)\r?\n```\r?\n$/.exec(content);
  if (!match) fail('Ахицын тусгай хэсгийн JSON блок танигдсангүй. Хадгалаагүй.');
  let state;
  try {
    state = JSON.parse(match[1]);
  } catch {
    fail('Ахицын JSON уншигдсангүй. Эх өгөгдлийг дарж хадгалаагүй.');
  }
  return validateState(state, entries);
}

/** Missing region is a fresh empty view, never inferred learning from old prose. */
function parseDocument(markdown, entries) {
  catalogIds(entries);
  const region = findRegion(markdown);
  return region ? readRegion(markdown, region, entries) : createState(entries);
}

/** Replace just our fenced region. Preserve every existing character outside it. */
function serializeDocument(markdown, state, entries) {
  validateState(state, entries);
  const region = findRegion(markdown);
  if (region) readRegion(markdown, region, entries);
  const newline = markdown.includes('\r\n') ? '\r\n' : '\n';
  // JSON escapes preserve user text while preventing reserved marker injection.
  const json = JSON.stringify(state, null, 2).replace(/</g, '\\u003c').replace(/\n/g, newline);
  const block = [START_MARKER, '```json', json, '```', END_MARKER].join(newline);
  if (region) return markdown.slice(0, region.start) + block + markdown.slice(region.finish);
  const separator = !markdown ? '' : markdown.endsWith('\n') ? newline : newline + newline;
  return markdown + separator + block + newline;
}

function getRecord(state, id, entries) {
  validateState(state, entries);
  checkKnownId(id, catalogIds(entries));
  return { ...defaultRecord(), ...(Object.hasOwn(state.records, id) ? state.records[id] : {}) };
}

function updateRecord(state, id, patch, entries) {
  const previous = getRecord(state, id, entries);
  checkKeys(patch, RECORD_KEYS);
  const nextRecord = { ...previous, ...patch };
  checkRecord(nextRecord);
  return { ...state, records: { ...state.records, [id]: nextRecord } };
}

function setActive(state, id, entries) {
  validateState(state, entries);
  checkKnownId(id, catalogIds(entries));
  return { ...state, activeId: id };
}

function addSession(state, input, entries) {
  validateState(state, entries);
  checkKeys(input, SESSION_KEYS, ['id', 'entryId', 'date', 'minutes']);
  const session = { notes: '', help: '', evidence: '', ...input };
  checkSession(session, catalogIds(entries));
  if (state.sessions.some((item) => item.id === session.id)) fail('Энэ суултын ID аль хэдийн бүртгэгдсэн байна.');
  const previous = getRecord(state, session.entryId, entries);
  const lastStudied = !previous.lastStudied || session.date > previous.lastStudied ? session.date : previous.lastStudied;
  return {
    ...state,
    records: { ...state.records, [session.entryId]: { ...previous, lastStudied } },
    sessions: [...state.sessions, session],
  };
}

function dueRecords(state, entries, todayISO) {
  validateState(state, entries);
  checkDate(todayISO);
  return entries.map((entry) => ({ entry, record: { ...defaultRecord(), ...state.records[entry.id] } }))
    .filter(({ record }) => record.reviewDate !== null && record.reviewDate <= todayISO)
    .sort((left, right) => left.record.reviewDate.localeCompare(right.record.reviewDate));
}

function summarize(state, entries, todayISO) {
  validateState(state, entries);
  checkDate(todayISO);
  const statuses = entries.map((entry) => state.records[entry.id]?.status || 'not_started');
  const statusCounts = Object.fromEntries(STATUSES.map((status) => [status, statuses.filter((value) => value === status).length]));
  const today = Date.parse(`${todayISO}T00:00:00Z`);
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY_MS;
  const weekSessions = state.sessions.filter((session) => {
    const date = Date.parse(`${session.date}T00:00:00Z`);
    return date >= monday && date < monday + 7 * DAY_MS;
  });
  return {
    totalCount: entries.length,
    statusCounts,
    masteredCount: statusCounts.independent + statusCounts.retained,
    materialReadyCount: entries.filter((entry) => entry.materialStatus === 'material_ready').length,
    totalMinutes: state.sessions.reduce((sum, session) => sum + session.minutes, 0),
    weekMinutes: weekSessions.reduce((sum, session) => sum + session.minutes, 0),
    dueCount: dueRecords(state, entries, todayISO).length,
  };
}

module.exports = {
  START_MARKER, END_MARKER, STATUSES,
  createState, parseDocument, serializeDocument, validateState, getRecord,
  updateRecord, addSession, setActive, summarize, dueRecords,
};

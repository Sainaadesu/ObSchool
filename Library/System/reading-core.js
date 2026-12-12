'use strict';

// Reading location and personal notes are conveniences, never evidence of mastery.
const START_MARKER = '<!-- course-library-reading:start -->';
const END_MARKER = '<!-- course-library-reading:end -->';
const STATE_KEYS = Object.freeze(['schemaVersion','activeId','preferences','entries']);
const PREFERENCE_KEYS = Object.freeze(['fontSize','width','spacing']);
const ENTRY_KEYS = Object.freeze(['heading','note','question','nextStep','saved','updatedAt']);
const UNSAFE_IDS = Object.freeze(['__proto__','prototype','constructor']);
const DEFAULT_PREFERENCES = Object.freeze({fontSize:18,width:'comfortable',spacing:'relaxed'});

function fail(message) { throw new Error(message); }

function plainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function checkKeys(value, allowed, required = []) {
  if (!plainObject(value)) fail('Унших бүртгэлийн бүтэц буруу байна.');
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value,key);
    if (!allowed.includes(key) || !descriptor.enumerable || !Object.hasOwn(descriptor,'value')) {
      fail('Танихгүй эсвэл далд талбар байна. Хадгалаагүй.');
    }
  }
  if (required.some(key => !Object.hasOwn(value,key))) fail('Унших бүртгэлийн талбар дутуу байна.');
}

function checkId(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9:_./-]{0,199}$/.test(id) || UNSAFE_IDS.includes(id)) {
    fail('Хичээлийн ID буруу байна.');
  }
}

function catalogIds(entries) {
  if (!Array.isArray(entries)) fail('Хичээлийн каталог жагсаалт байна.');
  const ids = Array.from(entries).map(entry => {
    if (!plainObject(entry) || !Object.hasOwn(entry,'id')) fail('Каталогийн ID дутуу байна.');
    const descriptor = Object.getOwnPropertyDescriptor(entry,'id');
    if (!descriptor.enumerable || !Object.hasOwn(descriptor,'value')) fail('Каталогийн ID талбар буруу байна.');
    checkId(entry.id);
    return entry.id;
  });
  const known = new Set(ids);
  if (known.size !== ids.length) fail('Каталогийн ID давхардсан байна.');
  return known;
}

function knownId(id, known) {
  checkId(id);
  if (!known.has(id)) fail('Энэ хичээл каталогт байхгүй байна.');
}

function checkDate(value) {
  if (value === null) return;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail('Огноо YYYY-MM-DD хэлбэртэй байна.');
  const [year,month,day] = value.split('-').map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31,leap ? 29 : 28,31,30,31,30,31,31,30,31,30,31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > days[month - 1]) fail('Календарийн огноо буруу байна.');
}

function defaultEntry() {
  return {heading:'',note:'',question:'',nextStep:'',saved:false,updatedAt:null};
}

function checkEntry(entry) {
  checkKeys(entry,ENTRY_KEYS,ENTRY_KEYS);
  for (const key of ['heading','note','question','nextStep']) {
    const limit = key === 'heading' ? 300 : 6000;
    if (typeof entry[key] !== 'string' || entry[key].length > limit) fail(`Унших тэмдэглэл ${limit} тэмдэгтээс ихгүй байна.`);
  }
  if (typeof entry.saved !== 'boolean') fail('Хадгалсан номын төлөв буруу байна.');
  checkDate(entry.updatedAt);
}

function checkPreferences(preferences) {
  checkKeys(preferences,PREFERENCE_KEYS,PREFERENCE_KEYS);
  if (![18,20,22].includes(preferences.fontSize)
      || !['comfortable','wide'].includes(preferences.width)
      || !['normal','relaxed'].includes(preferences.spacing)) fail('Унших харагдацын сонголт буруу байна.');
}

function validateState(state, entries) {
  const known = catalogIds(entries);
  checkKeys(state,STATE_KEYS,STATE_KEYS);
  if (state.schemaVersion !== 1) fail('Унших бүртгэлийн хувилбар танигдсангүй. Хадгалаагүй.');
  if (state.activeId !== null) knownId(state.activeId,known);
  checkPreferences(state.preferences);
  if (!plainObject(state.entries)) fail('Хувийн тэмдэглэлийн бүтэц буруу байна.');
  for (const id of Reflect.ownKeys(state.entries)) {
    knownId(id,known);
    const descriptor = Object.getOwnPropertyDescriptor(state.entries,id);
    if (!descriptor.enumerable || !Object.hasOwn(descriptor,'value')) fail('Хувийн тэмдэглэлийн далд талбар байна.');
    checkEntry(descriptor.value);
  }
  return state;
}

function createState(entries) {
  catalogIds(entries);
  return {schemaVersion:1,activeId:null,preferences:{...DEFAULT_PREFERENCES},entries:{}};
}

function findRegion(markdown) {
  if (typeof markdown !== 'string') fail('Унших бүртгэлийн файл текст байна.');
  const starts = markdown.split(START_MARKER).length - 1;
  const ends = markdown.split(END_MARKER).length - 1;
  const reserved = markdown.split('<!-- course-library-reading:').length - 1;
  if (!starts && !ends && !reserved) return null;
  if (starts !== 1 || ends !== 1 || reserved !== 2) fail('Унших бүртгэлийн тусгай хэсэг дутуу эсвэл давхардсан байна.');
  const start = markdown.indexOf(START_MARKER);
  const end = markdown.indexOf(END_MARKER);
  const finish = end + END_MARKER.length;
  if (end <= start || (start > 0 && markdown[start - 1] !== '\n')) fail('Унших бүртгэлийн хэсгийн хил буруу байна.');
  const after = markdown.slice(finish);
  if (after && !after.startsWith('\n') && !after.startsWith('\r\n')) fail('Унших бүртгэлийн төгсгөлийн хил тусдаа мөрөнд байна.');
  return {start,end,finish};
}

function readRegion(markdown, region, entries) {
  const content = markdown.slice(region.start + START_MARKER.length,region.end);
  const match = /^\r?\n```json\r?\n([\s\S]*?)\r?\n```\r?\n$/.exec(content);
  if (!match) fail('Унших бүртгэлийн JSON блок танигдсангүй.');
  let state;
  try { state = JSON.parse(match[1]); }
  catch { fail('Унших бүртгэлийн JSON уншигдсангүй. Эхийг дарж хадгалаагүй.'); }
  return validateState(state,entries);
}

function parseDocument(markdown, entries) {
  catalogIds(entries);
  const region = findRegion(markdown);
  return region ? readRegion(markdown,region,entries) : createState(entries);
}

function serializeDocument(markdown, state, entries) {
  validateState(state,entries);
  const region = findRegion(markdown);
  if (region) readRegion(markdown,region,entries);
  const newline = markdown.includes('\r\n') ? '\r\n' : '\n';
  const json = JSON.stringify(state,null,2).replace(/</g,'\\u003c').replace(/\n/g,newline);
  const block = [START_MARKER,'```json',json,'```',END_MARKER].join(newline);
  if (region) return markdown.slice(0,region.start) + block + markdown.slice(region.finish);
  const separator = !markdown ? '' : markdown.endsWith('\n') ? newline : newline + newline;
  return markdown + separator + block + newline;
}

function getEntry(state, id, entries) {
  validateState(state,entries);
  knownId(id,catalogIds(entries));
  return {...defaultEntry(),...(Object.hasOwn(state.entries,id) ? state.entries[id] : {})};
}

function selectEntry(state, id, entries) {
  validateState(state,entries);
  knownId(id,catalogIds(entries));
  return {...state,activeId:id};
}

function updateEntry(state, id, patch, entries) {
  const previous = getEntry(state,id,entries);
  checkKeys(patch,ENTRY_KEYS);
  const next = {...previous,...patch};
  checkEntry(next);
  return {...state,entries:{...state.entries,[id]:next}};
}

function updatePreferences(state, patch, entries) {
  validateState(state,entries);
  checkKeys(patch,PREFERENCE_KEYS);
  const preferences = {...state.preferences,...patch};
  checkPreferences(preferences);
  return {...state,preferences};
}

module.exports = {START_MARKER,END_MARKER,createState,validateState,parseDocument,serializeDocument,
  getEntry,selectEntry,updateEntry,updatePreferences};

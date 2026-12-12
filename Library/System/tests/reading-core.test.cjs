'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../reading-core.js');

const entries = Object.freeze([{ id:'C02-01' }, { id:'LC-01' }]);
const START = '<!-- course-library-reading:start -->';
const END = '<!-- course-library-reading:end -->';
const doc = state => `${START}\n\`\`\`json\n${JSON.stringify(state)}\n\`\`\`\n${END}`;
const freeze = value => {
  if (value && typeof value === 'object') {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
};
const blank = () => ({ heading:'', note:'', question:'', nextStep:'', saved:false, updatedAt:null });

test('reading state starts empty with comfortable preferences and no learner evidence', () => {
  const state = core.createState(entries);
  assert.deepEqual(state, {schemaVersion:1, activeId:null,
    preferences:{fontSize:18,width:'comfortable',spacing:'relaxed'}, entries:{}});
  assert.deepEqual(core.getEntry(state,'C02-01',entries),blank());
  assert.deepEqual(core.createState([]).entries,{});
  assert.equal(Object.hasOwn(state,'records'),false);
  assert.equal(Object.hasOwn(state,'sessions'),false);
});

test('catalog rejects duplicates, sparse rows, hostile IDs and inherited IDs', () => {
  for (const input of [null,{},[null],new Array(1),[{id:''}],[{id:'__proto__'}],
    [{id:'constructor'}],[{id:'prototype'}],[{id:'a'},{id:'a'}],[Object.create({id:'a'})]]) {
    assert.throws(()=>core.createState(input));
  }
});

test('selection, note editing and preferences are immutable and independently scoped', () => {
  const initial = freeze(core.createState(entries));
  const selected = core.selectEntry(initial,'C02-01',entries);
  const noted = core.updateEntry(freeze(selected),'C02-01',{
    heading:'Function',note:'Өөрийн үгээр тайлбарлав.',question:'return яагаад?',
    nextStep:'Дараагийн жишээг уншина.',saved:true,updatedAt:'2026-11-11'},entries);
  const next = core.updateEntry(freeze(noted),'LC-01',{note:'Өөр ном.'},entries);
  const preferred = core.updatePreferences(freeze(next),{fontSize:22,width:'wide',spacing:'normal'},entries);
  assert.equal(initial.activeId,null);
  assert.deepEqual(initial.entries,{});
  assert.equal(preferred.activeId,'C02-01');
  assert.equal(preferred.entries['C02-01'].note,'Өөрийн үгээр тайлбарлав.');
  assert.equal(preferred.entries['LC-01'].note,'Өөр ном.');
  assert.deepEqual(preferred.preferences,{fontSize:22,width:'wide',spacing:'normal'});
  const returned = core.getEntry(preferred,'LC-01',entries);
  returned.note = 'outside';
  assert.equal(preferred.entries['LC-01'].note,'Өөр ном.');
  assert.deepEqual(initial.preferences,{fontSize:18,width:'comfortable',spacing:'relaxed'});
});

test('text, date, shape and preference boundaries reject malformed data', () => {
  const state = core.createState(entries);
  for (const patch of [null,[],{heading:'a'.repeat(301)},{note:'a'.repeat(6001)},
    {question:null},{saved:1},{updatedAt:'2026-02-29'},{updatedAt:'2026-04-31'},
    {updatedAt:'2026-13-01'},{updatedAt:'0000-01-01'},{updatedAt:'2026-1-1'},
    {status:'independent'},{minutes:35},JSON.parse('{"__proto__":{}}'),
    Object.assign(Object.create({hidden:true}),{note:'x'}),
    {[Symbol('hidden')]:true},Object.defineProperty({},'note',{value:'hidden'})]) {
    assert.throws(()=>core.updateEntry(state,'C02-01',patch,entries));
  }
  assert.equal(core.updateEntry(state,'C02-01',{updatedAt:'2028-02-29'},entries).entries['C02-01'].updatedAt,'2028-02-29');
  for (const patch of [null,[],{fontSize:19},{fontSize:'18'},{width:'narrow'},{spacing:'huge'},
    {unknown:true},{fontSize:18,[Symbol('x')]:true}]) {
    assert.throws(()=>core.updatePreferences(state,patch,entries));
  }
  for (const fn of [()=>core.selectEntry(state,'missing',entries),
    ()=>core.getEntry(state,'missing',entries),()=>core.updateEntry(state,'missing',{},entries)]) {
    assert.throws(fn);
  }
});

test('persisted state requires full known shapes and rejects hidden accessors', () => {
  const state = core.createState(entries);
  const bad = [null,[],{}, {...state,schemaVersion:2},{...state,extra:true},
    {...state,activeId:'missing'},{...state,preferences:{}}, {...state,entries:[]},
    {...state,entries:{missing:blank()}},{...state,entries:{'LC-01':{note:'partial'}}},
    {...state,entries:JSON.parse('{"constructor":{}}')},
    {...state,entries:Object.defineProperty({},'LC-01',{value:blank()})}];
  for(const value of bad) assert.throws(()=>core.validateState(value,entries));
  const getter = Object.defineProperty({},'note',{enumerable:true,get(){throw Error('getter ran');}});
  assert.throws(()=>core.updateEntry(state,'C02-01',getter,entries),/талбар|бүтэц|accessor/i);
  assert.equal(core.validateState(state,entries),state);
});

test('missing region stays read-only until serialization and preserves BOM/newlines', () => {
  const legacy = '\uFEFF# Миний унших орчин\r\n\r\nӨмнөх тэмдэглэл.\r\n';
  const state = core.parseDocument(legacy,entries);
  const saved = core.serializeDocument(legacy,state,entries);
  assert.ok(saved.startsWith(legacy));
  assert.ok(saved.includes(`${START}\r\n\`\`\`json\r\n`));
  assert.deepEqual(core.parseDocument(saved,entries),state);
  assert.equal(core.serializeDocument(saved,state,entries),saved);
  const empty = core.serializeDocument('',state,entries);
  assert.ok(empty.startsWith(START));
  assert.deepEqual(core.parseDocument('',entries),state);
  const noFinalNewline = core.serializeDocument('# Тэмдэглэл',state,entries);
  assert.ok(noFinalNewline.startsWith('# Тэмдэглэл\n\n'));
});

test('replacement protects exact prefix and suffix and reserved marker text round-trips', () => {
  const state = core.createState(entries);
  const initial = `\uFEFF# Миний ширээ\r\n${doc(state)}\r\n## Өмнөх үг\nХадгална.\n`;
  const note = `${START}\n${END}\n</script>\nLiteral \\u003c`;
  const next = core.updateEntry(state,'LC-01',{note},entries);
  const saved = core.serializeDocument(initial,next,entries);
  assert.equal(saved.slice(0,saved.indexOf(START)),initial.slice(0,initial.indexOf(START)));
  assert.equal(saved.slice(saved.indexOf(END)+END.length),initial.slice(initial.indexOf(END)+END.length));
  assert.equal(saved.split(START).length-1,1);
  assert.equal(saved.split(END).length-1,1);
  assert.ok(!saved.includes('</script>'));
  assert.deepEqual(core.parseDocument(saved,entries),next);
});

test('corrupt, duplicated, misplaced and partial markers fail closed for reads and writes', () => {
  const state = core.createState(entries);
  const malformed = [null,[],START,END,`${END}\n${START}`,`${doc(state)}\n${doc(state)}`,
    `prefix${doc(state)}`,`${doc(state)}suffix`,`${START}\nwrong\n${END}`,
    `${START}\n\`\`\`json\n{bad}\n\`\`\`\n${END}`,doc({...state,schemaVersion:99}),
    '<!-- course-library-reading:start', `${doc(state)}\n<!-- course-library-reading:broken -->`];
  for(const markdown of malformed) {
    assert.throws(()=>core.parseDocument(markdown,entries));
    assert.throws(()=>core.serializeDocument(markdown,state,entries));
  }
});

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../reading-core.js');
const {createStore,PRODUCTION_PATH,QA_PATH} = require('../reading-store.js');
const entries = [{id:'C02-01'},{id:'LC-01'}];
const documentFor = state => core.serializeDocument('# Хувийн тэмдэглэл\n',state,entries);

function vaultMock(initial = {}, options = {}) {
  const contents = new Map(Object.entries(initial));
  const folders = new Set(options.folders || ['Library','Library/System','Library/System/fixtures']);
  const calls = [];
  let queue = Promise.resolve();
  const file = path => contents.has(path) ? {path} : folders.has(path) ? {path,children:[]} : null;
  const app = {vault:{
    getAbstractFileByPath:file,
    read:async item => {calls.push(['read',item.path]);return contents.get(item.path);},
    createFolder:async path => {
      calls.push(['mkdir',path]);
      if(options.folderRace && !folders.has(path)) {folders.add(path);throw Error('raced folder');}
      if(folders.has(path)) throw Error('already exists');
      folders.add(path);
    },
    create:async(path,text)=>{
      calls.push(['create',path]);
      if(options.createRace && !contents.has(path)) {
        contents.set(path,documentFor(core.updateEntry(core.createState(entries),'LC-01',{note:'concurrent'},entries)));
        throw Error('raced file');
      }
      if(contents.has(path)) throw Error('already exists');
      if(options.createError) throw Error('disk denied');
      contents.set(path,text);return file(path);
    },
    process:async(item,transition)=>{
      calls.push(['process',item.path]);
      const current = queue.then(async()=>{
        if(options.beforeProcess) await options.beforeProcess(contents,item.path);
        contents.set(item.path,transition(contents.get(item.path)));
      });
      queue = current.catch(()=>{});
      return current;
    }
  }};
  return {app,contents,folders,calls};
}

test('reading an absent file returns empty state without creating files or learner evidence', async()=>{
  const mock = vaultMock({'PROGRESS.md':'canonical untouched'});
  const store = createStore({app:mock.app,entries,core});
  assert.equal(store.path,'Library/Personal/READING.md');
  assert.equal(PRODUCTION_PATH,store.path);
  assert.deepEqual(await store.read(),core.createState(entries));
  assert.deepEqual(mock.calls,[]);
  assert.equal(mock.contents.get('PROGRESS.md'),'canonical untouched');
});

test('production updates create only exact private folder/file and use newest atomic content', async()=>{
  const mock = vaultMock({'PROGRESS.md':'canonical untouched'});
  const store = createStore({app:mock.app,entries,core});
  const selected = await store.update(state=>core.selectEntry(state,'C02-01',entries));
  assert.equal(selected.activeId,'C02-01');
  assert.ok(mock.calls.some(call=>call[0]==='mkdir' && call[1]==='Library/Personal'));
  assert.ok(mock.calls.some(call=>call[0]==='process' && call[1]===PRODUCTION_PATH));
  assert.ok(mock.calls.every(call=>call[1]!=='PROGRESS.md'));
  const next = await store.update(state=>core.updateEntry(state,'C02-01',{note:'Монгол үг'},entries));
  assert.equal(next.entries['C02-01'].note,'Монгол үг');
  assert.equal(mock.contents.get('PROGRESS.md'),'canonical untouched');
});

test('QA option is strictly boolean and always writes only the dedicated QA fixture', async()=>{
  const mock = vaultMock({[PRODUCTION_PATH]:documentFor(core.createState(entries))});
  const before = mock.contents.get(PRODUCTION_PATH);
  const store = createStore({app:mock.app,entries,core,qa:true});
  assert.equal(store.path,QA_PATH);
  const state = await store.update(value=>core.updateEntry(value,'LC-01',{saved:true},entries));
  assert.equal(state.entries['LC-01'].saved,true);
  assert.equal(mock.contents.get(PRODUCTION_PATH),before);
  assert.ok(mock.calls.every(call=>call[1]!==PRODUCTION_PATH));
  for(const options of [{qa:'true'},{path:'PROGRESS.md'},{qa:1},{progressPath:'PROGRESS.md'}]) {
    assert.throws(()=>createStore({app:mock.app,entries,core,...options}));
  }
});

test('parallel updates and multiple stores merge using the newest vault.process document', async()=>{
  const mock = vaultMock({[PRODUCTION_PATH]:documentFor(core.createState(entries))});
  const first = createStore({app:mock.app,entries,core});
  const second = createStore({app:mock.app,entries,core});
  await Promise.all([
    first.update(state=>core.updateEntry(state,'C02-01',{note:'first'},entries)),
    second.update(state=>core.updateEntry(state,'LC-01',{question:'second'},entries)),
    first.update(state=>core.updatePreferences(state,{fontSize:20},entries))
  ]);
  const final = await second.read();
  assert.equal(final.entries['C02-01'].note,'first');
  assert.equal(final.entries['LC-01'].question,'second');
  assert.equal(final.preferences.fontSize,20);
});

test('file and folder creation races preserve concurrent notes instead of overwriting them', async()=>{
  const mock = vaultMock({}, {createRace:true,folderRace:true,folders:[]});
  const store = createStore({app:mock.app,entries,core});
  const state = await store.update(value=>core.selectEntry(value,'C02-01',entries));
  assert.equal(state.entries['LC-01'].note,'concurrent');
  assert.equal(state.activeId,'C02-01');
  assert.ok(mock.folders.has('Library/Personal'));
});

test('external updates immediately before process are retained and serialized surroundings stay exact', async()=>{
  const state = core.createState(entries);
  const prefix = '\uFEFF# Хувийн ширээ\r\n';
  const suffix = '\r\n## Хадгалсан үг\r\nҮлдээнэ.\n';
  const initial = prefix + documentFor(state).split('\n').slice(1).join('\n').trimEnd() + suffix;
  let injected = false;
  const mock = vaultMock({[PRODUCTION_PATH]:initial},{beforeProcess:async(contents,path)=>{
    if(injected) return;
    injected = true;
    const current = contents.get(path);
    const previous = core.parseDocument(current,entries);
    contents.set(path,core.serializeDocument(current,core.updateEntry(previous,'LC-01',{note:'external'},entries),entries));
  }});
  const store = createStore({app:mock.app,entries,core});
  const next = await store.update(value=>core.selectEntry(value,'C02-01',entries));
  assert.equal(next.entries['LC-01'].note,'external');
  const saved = mock.contents.get(PRODUCTION_PATH);
  assert.ok(saved.startsWith(prefix));
  assert.ok(saved.endsWith(suffix));
});

test('malformed content, async transitions, invalid output and storage errors fail without resets', async()=>{
  const broken = '<!-- course-library-reading:start -->\ncorrupt';
  const mock = vaultMock({[PRODUCTION_PATH]:broken});
  const store = createStore({app:mock.app,entries,core});
  await assert.rejects(()=>store.read());
  await assert.rejects(()=>store.update(value=>core.selectEntry(value,'C02-01',entries)));
  assert.equal(mock.contents.get(PRODUCTION_PATH),broken);
  const valid = documentFor(core.createState(entries));
  mock.contents.set(PRODUCTION_PATH,valid);
  await assert.rejects(()=>store.update(async state=>state));
  await assert.rejects(()=>store.update(()=>({schemaVersion:99})));
  await assert.rejects(()=>store.update(null));
  assert.equal(mock.contents.get(PRODUCTION_PATH),valid);
  const failure = vaultMock({}, {createError:true});
  await assert.rejects(()=>createStore({app:failure.app,entries,core}).update(value=>value),/disk denied/);
});

test('file/folder collisions and missing API dependencies are rejected before writes', async()=>{
  const wrongFile = vaultMock({}, {folders:[PRODUCTION_PATH]});
  const store = createStore({app:wrongFile.app,entries,core});
  await assert.rejects(()=>store.read());
  await assert.rejects(()=>store.update(value=>value));
  const wrongFolder = vaultMock({'Library/Personal':'not a folder'});
  await assert.rejects(()=>createStore({app:wrongFolder.app,entries,core}).update(value=>value));
  for(const options of [null,{}, {app:{},entries,core},{app:wrongFile.app,entries,core:{}},
    {app:wrongFile.app,entries:[{id:'x'},{id:'x'}],core}]) {
    assert.throws(()=>createStore(options));
  }
});

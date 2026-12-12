'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const embed = require('../dashboard-embed.js');

function fixture(render = async () => {}) {
  const dom = new JSDOM('<main><p id="keep">Өөр хэсэг</p></main>');
  const container = dom.window.document.querySelector('main');
  const children = new Set();
  const calls = [];
  let loads = 0;
  let unloads = 0;
  class Component {
    callbacks = [];
    register(callback) { this.callbacks.push(callback); }
    load() { loads++; }
    unload() { unloads++; for (const callback of this.callbacks) callback(); }
  }
  const parent = {
    addChild(child) { children.add(child); child.load(); return child; },
    removeChild(child) { assert.ok(children.delete(child)); child.unload(); return child; },
  };
  const app = { name:'actual app is injected' };
  const MarkdownRenderer = { render(...args) { calls.push(args); return render(...args); } };
  const renderTasks = embed.createTaskRenderer({ app, Component, MarkdownRenderer, parent });
  return { dom, container, children, calls, app, parent, renderTasks,
    counts:() => ({ loads, unloads }),
  };
}

async function flush() { await new Promise(resolve => setImmediate(resolve)); }

test('today and all queries are fixed to the canonical file and keep real Tasks controls', () => {
  const today = embed.buildTasksQuery({progressPath:'PROGRESS.md',mode:'today'});
  assert.match(today, /^```tasks\nnot done\npath regex matches \/\^PROGRESS\\\.md\$\//);
  assert.ok(today.includes('\nhas due date\ndue before tomorrow\n'));
  assert.ok(today.endsWith('\n```'));
  const all = embed.buildTasksQuery({progressPath:'PROGRESS.md',mode:'all'});
  assert.ok(all.includes('\nnot done\n'));
  assert.ok(!all.includes('has due date'));
  assert.ok(!all.includes('due before tomorrow'));
  for (const command of ['hide backlink','hide task count','hide edit button','hide postpone button','hide toolbar']) {
    assert.ok(today.includes(`\n${command}\n`));
  }
  assert.ok(!today.includes('hide checkbox'));
});

test('QA queries use an escaped, exact fixture path and reject alternate scopes and modes', () => {
  const text = embed.buildTasksQuery({progressPath:'Library/System/fixtures/PROGRESS.md',mode:'all'});
  assert.ok(text.includes('path regex matches /^Library\\/System\\/fixtures\\/PROGRESS\\.md$/'));
  for (const progressPath of ['../PROGRESS.md','PROGRESS.md\npath includes everything','Library/Catalog/LC-01.md','https://x.invalid']) {
    assert.throws(() => embed.buildTasksQuery({progressPath,mode:'today'}));
  }
  assert.throws(() => embed.buildTasksQuery({progressPath:'PROGRESS.md',mode:'tomorrow'}));
  assert.throws(() => embed.buildTasksQuery({progressPath:'PROGRESS.md'}));
  assert.throws(() => embed.buildTasksQuery());
});

test('the current MarkdownRenderer API receives app, query, host, source path and a loaded child', async () => {
  const f = fixture(async (app,markdown,host) => { host.append('Native Tasks output'); });
  const dispose = f.renderTasks(f.container,{progressPath:'PROGRESS.md',mode:'today'});
  assert.equal(typeof dispose,'function');
  assert.equal(f.calls.length,1);
  const [app,markdown,host,sourcePath,component] = f.calls[0];
  assert.equal(app,f.app);
  assert.equal(markdown,embed.buildTasksQuery({progressPath:'PROGRESS.md',mode:'today'}));
  assert.equal(host.parentElement.parentElement,f.container);
  assert.equal(host.className,'cl-tasks-query');
  assert.equal(host.parentElement.className,'cl-tasks-embed');
  assert.equal(sourcePath,'PROGRESS.md');
  assert.ok(f.children.has(component));
  assert.deepEqual(f.counts(),{loads:1,unloads:0});
  await flush();
  assert.match(f.container.textContent,/Native Tasks output/);
  dispose(); dispose();
  assert.equal(f.children.size,0);
  assert.deepEqual(f.counts(),{loads:1,unloads:1});
  assert.equal(f.container.textContent,'Өөр хэсэг');
  f.dom.window.close();
});

test('parent unloading releases the embedded host and a late renderer cannot reattach it', async () => {
  let finish;
  const f = fixture((app,markdown,host) => new Promise(resolve => {
    finish = () => { host.append('Late output'); resolve(); };
  }));
  const dispose = f.renderTasks(f.container,{progressPath:'Library/System/fixtures/PROGRESS.md',mode:'all'});
  const child = [...f.children][0];
  f.parent.removeChild(child);
  finish(); await flush();
  dispose();
  assert.equal(f.children.size,0);
  assert.equal(f.container.querySelector('.cl-tasks-embed'),null);
  assert.equal(f.container.textContent,'Өөр хэсэг');
  assert.equal(f.calls[0][3],'Library/System/fixtures/PROGRESS.md');
  f.dom.window.close();
});

test('asynchronous and synchronous failures are visible plain text without HTML execution', async () => {
  for (const render of [
    async () => { throw new Error('<img src=x onerror=alert(1)>'); },
    () => { throw 'Plain renderer error'; },
  ]) {
    const f = fixture(render);
    const dispose = f.renderTasks(f.container,{progressPath:'PROGRESS.md',mode:'today'});
    await flush();
    const alert = f.container.querySelector('[role="alert"]');
    assert.ok(alert);
    assert.match(alert.textContent,/Ажлуудыг харуулж чадсангүй/);
    assert.equal(alert.querySelector('img'),null);
    dispose();
    assert.equal(f.children.size,0);
    f.dom.window.close();
  }
});

test('disposed renderers suppress later failures and invalid inputs allocate no child', async () => {
  let reject;
  const f = fixture(() => new Promise((resolve,onReject) => { reject = onReject; }));
  assert.throws(() => f.renderTasks(f.container,{progressPath:'elsewhere.md',mode:'today'}));
  assert.equal(f.children.size,0);
  assert.throws(() => f.renderTasks(null,{progressPath:'PROGRESS.md',mode:'today'}));
  const dispose = f.renderTasks(f.container,{progressPath:'PROGRESS.md',mode:'today'});
  dispose(); reject(new Error('Late failure')); await flush();
  assert.equal(f.container.querySelector('[role="alert"]'),null);
  assert.equal(f.container.textContent,'Өөр хэсэг');
  f.dom.window.close();
  for (const dependency of [{}, {app:{},Component:class{},MarkdownRenderer:{},parent:{}}]) {
    assert.throws(() => embed.createTaskRenderer(dependency));
  }
});

test('the Mongolian hint waits for rendering and follows native task-list DOM updates', async () => {
  let finish;
  const f = fixture(() => new Promise(resolve => { finish = resolve; }));
  const dispose = f.renderTasks(f.container,{progressPath:'PROGRESS.md',mode:'today'});
  const hint = f.container.querySelector('.cl-task-hint');
  assert.equal(hint.textContent,'Ажлуудыг ачаалж байна…');
  assert.equal(hint.hidden,false);
  finish(); await flush();
  assert.equal(hint.textContent,'Өнөөдрийн хугацаатай ажил алга.');
  const query = f.calls[0][2];
  const list = f.dom.window.document.createElement('ul');
  list.className = 'plugin-tasks-query-result';
  const task = f.dom.window.document.createElement('li');
  task.className = 'task-list-item';
  task.textContent = 'Plugin-ийн бодит мөр';
  list.appendChild(task); query.appendChild(list); await flush();
  assert.equal(hint.hidden,true);
  task.remove(); await flush();
  assert.equal(hint.hidden,false);
  assert.equal(hint.textContent,'Өнөөдрийн хугацаатай ажил алга.');
  dispose(); f.dom.window.close();
  const all = fixture();
  const release = all.renderTasks(all.container,{progressPath:'PROGRESS.md',mode:'all'});
  await flush();
  assert.equal(all.container.querySelector('.cl-task-hint').textContent,'Хийх ажил хараахан нэмээгүй байна.');
  release(); all.dom.window.close();
});

test('a native plugin alert suppresses the empty hint until its error is removed', async () => {
  const f = fixture(async (app,markdown,query) => {
    const alert = query.ownerDocument.createElement('p');
    alert.setAttribute('role','alert');
    alert.textContent = 'Plugin query error';
    query.appendChild(alert);
  });
  const dispose = f.renderTasks(f.container,{progressPath:'PROGRESS.md',mode:'today'});
  await flush();
  const hint = f.container.querySelector('.cl-task-hint');
  assert.equal(hint.hidden,true);
  assert.match(f.container.querySelector('[role="alert"]').textContent,/Plugin query error/);
  f.container.querySelector('[role="alert"]').remove(); await flush();
  assert.equal(hint.hidden,false);
  assert.match(hint.textContent,/хугацаатай ажил алга/);
  dispose(); f.dom.window.close();
});

test('the observer disconnects when its component unloads and late resolution starts no observer', async () => {
  const f = fixture();
  const NativeObserver = f.dom.window.MutationObserver;
  let observers = 0, disconnects = 0;
  f.dom.window.MutationObserver = class extends NativeObserver {
    constructor(callback) { super(callback); observers++; }
    disconnect() { disconnects++; return super.disconnect(); }
  };
  const dispose = f.renderTasks(f.container,{progressPath:'PROGRESS.md',mode:'all'});
  await flush();
  assert.equal(observers,1);
  f.parent.removeChild([...f.children][0]);
  assert.equal(disconnects,1);
  dispose();
  assert.equal(disconnects,1);
  f.dom.window.close();
  let finish;
  const late = fixture(() => new Promise(resolve => { finish = resolve; }));
  late.dom.window.MutationObserver = class { constructor() { throw new Error('Disposed render created an observer'); } };
  const release = late.renderTasks(late.container,{progressPath:'PROGRESS.md',mode:'today'});
  release(); finish(); await flush();
  assert.equal(late.container.textContent,'Өөр хэсэг');
  late.dom.window.close();
});

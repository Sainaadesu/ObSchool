'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const bridge = require('../reader-render.js');

function fixture(render = async (_app, source, host) => { host.textContent = source; }) {
  const dom = new JSDOM('<main><p>Хадгална</p></main>');
  const target = dom.window.document.querySelector('main');
  const children = new Set(), calls = [];
  class Component {
    callbacks = [];
    register(fn) { this.callbacks.push(fn); }
    unload() { this.callbacks.forEach(fn => fn()); }
  }
  const parent = { addChild(child) { children.add(child); }, removeChild(child) { children.delete(child); child.unload(); } };
  const app = {};
  const renderMarkdown = bridge.createRenderer({ app, Component, parent,
    MarkdownRenderer:{ render(...args) { calls.push(args); return render(...args); } } });
  return { dom, target, children, parent, calls, app, renderMarkdown };
}

test('reader renderer keeps native Markdown context and component ownership', async () => {
  const f = fixture();
  const release = await f.renderMarkdown('# Унших', f.target, 'learning/lessons/C02/C02-01.md');
  assert.equal(f.calls[0][0], f.app);
  assert.equal(f.calls[0][1], '# Унших');
  assert.equal(f.calls[0][3], 'learning/lessons/C02/C02-01.md');
  assert.ok(f.children.has(f.calls[0][4]));
  assert.match(f.target.textContent, /Унших/);
  release(); release();
  assert.equal(f.target.textContent, 'Хадгална');
  assert.equal(f.children.size, 0);
  f.dom.window.close();
});

test('pending reader render can be disposed and late output stays detached', async () => {
  let finish;
  const f = fixture((_app, _source, host) => new Promise(resolve => {
    finish = () => { host.append('Хоцорсон'); resolve(); };
  }));
  const pending = f.renderMarkdown('source', f.target, 'full-stack1/course/example.md');
  pending.dispose();
  assert.equal(f.children.size, 0);
  finish(); const release = await pending; release();
  assert.equal(f.target.textContent, 'Хадгална');
  f.dom.window.close();
});

test('native parent unload and renderer failure release only their own host', async () => {
  const f = fixture();
  const release = await f.renderMarkdown('content', f.target, 'full-stack/01-html/readme.md');
  f.parent.removeChild([...f.children][0]); release();
  assert.equal(f.target.textContent, 'Хадгална');
  f.dom.window.close();
  for (const render of [async () => { throw new Error('Native failure'); }, () => { throw new Error('Sync failure'); }]) {
    const broken = fixture(render);
    await assert.rejects(broken.renderMarkdown('content', broken.target, 'learning/lesson.md'), /failure/);
    assert.equal(broken.children.size, 0);
    assert.equal(broken.target.textContent, 'Хадгална');
    broken.dom.window.close();
  }
});

test('invalid paths and missing native dependencies fail before allocating a component', () => {
  const f = fixture();
  for (const path of ['../PROGRESS.md', 'PROGRESS.md', '/learning/a.md', 'learning/../a.md', 'learning/a.md#x', 'learning\\a.md']) {
    assert.throws(() => f.renderMarkdown('content', f.target, path));
  }
  assert.throws(() => f.renderMarkdown({}, f.target, 'learning/a.md'));
  assert.throws(() => f.renderMarkdown('text', null, 'learning/a.md'));
  assert.equal(f.children.size, 0);
  assert.throws(() => bridge.createRenderer({}));
  assert.throws(() => bridge.createDataviewRenderer({}));
  f.dom.window.close();
});

test('Dataview bridge uses its public renderValue and installed Component base', async () => {
  const f = fixture();
  class Component { register() {} unload() {} }
  class Plugin extends Component {}
  class DataviewPlugin extends Plugin {}
  const values = [];
  const dv = { app:{plugins:{plugins:{dataview:new DataviewPlugin()}}}, component:f.parent,
    api:{renderValue:async (...args) => { values.push(args); args[1].append('Native document'); }} };
  const render = bridge.createDataviewRenderer(dv);
  const release = await render('# Original', f.target, 'learning/a.md');
  assert.equal(values[0][0], '# Original');
  assert.equal(values[0][3], 'learning/a.md');
  assert.ok(values[0][2] instanceof Component);
  release();
  f.dom.window.close();
});

test('rendered lesson checkboxes stay read-only, including asynchronously inserted tasks', async () => {
  const f = fixture(async (_app,_source,host) => {
    const input=host.ownerDocument.createElement('input');input.type='checkbox';host.appendChild(input);
  });
  const release=await f.renderMarkdown('- [ ] Жишээ',f.target,'learning/lesson.md');
  assert.equal(f.target.querySelector('input').disabled,true);
  const late=f.dom.window.document.createElement('input');late.type='checkbox';
  f.target.querySelector('.cl-reader-markdown').appendChild(late);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(late.disabled,true);
  let changes=0;f.target.addEventListener('change',()=>changes++);
  late.dispatchEvent(new f.dom.window.Event('change',{bubbles:true,cancelable:true}));
  assert.equal(changes,0);
  release();f.dom.window.close();
});

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const source = fs.readFileSync(path.join(__dirname, '../dashboard/view.js'), 'utf8');
const execute = new (Object.getPrototypeOf(async function(){}).constructor)('app','dv','input','document',source);
test('Dataview loader uses only the fixed local modules and exact canonical/QA paths', async () => {
  for (const qa of [false,true]) {
    const dom = new JSDOM('<main></main>');
    const calls = [], registrations = [];
    const app = { vault: { adapter: { read: async file => {
      calls.push(file);
      if (file.endsWith('catalog.json')) return JSON.stringify({schemaVersion:1,entries:[]});
      if (file.endsWith('dashboard-ui.js')) return 'module.exports={mount:async o=>{o.container.dataset.path=o.progressPath;return{dispose:()=>{o.container.dataset.disposed="yes"}}}}';
      if (file.endsWith('dashboard-embed.js')) return 'module.exports={createDataviewTaskRenderer:()=>()=>{}}';
      if (file.endsWith('reading-store.js')) return 'module.exports={createStore:()=>({})}';
      if (file.endsWith('dashboard-library.js')) return 'module.exports={createLibrary:()=>({}),renderCatalog:()=>{}}';
      if (file.endsWith('course-overviews.json')) return JSON.stringify({schemaVersion:1,courses:[]});
      return 'module.exports={}';
    } } } };
    const container = dom.window.document.querySelector('main');
    await execute(app,{container,component:{register:fn=>registrations.push(fn)}},{qa,path:'../../unsafe'},dom.window.document);
    assert.deepEqual(calls.sort(),['catalog.json','course-overviews.json','dashboard-data.js','dashboard-ui.js','progress-core.js','dashboard-monitoring.js','dashboard-widgets.js','dashboard-embed.js','reading-core.js','reading-store.js','library-discovery.js','dashboard-library.js'].map(x=>'Library/System/'+x).sort());
    assert.equal(container.dataset.path,qa?'Library/System/fixtures/PROGRESS.md':'PROGRESS.md');
    registrations[0]();assert.equal(container.dataset.disposed,'yes');
    dom.window.close();
  }
});
test('loader errors produce safe visible text, without interpreting injected HTML or writing data', async () => {
  const dom = new JSDOM('<main></main>');
  const container=dom.window.document.querySelector('main');
  const app={vault:{adapter:{read:async()=>{throw Error('<img src=x onerror=alert(1)>')}}}};
  await execute(app,{container},{},dom.window.document);
  assert.equal(container.querySelectorAll('img').length,0);
  assert.match(container.querySelector('[role=alert]').textContent,/<img/);
  dom.window.close();
});

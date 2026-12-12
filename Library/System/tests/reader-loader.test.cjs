'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const {JSDOM}=require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const source=fs.readFileSync(path.join(__dirname,'../reader/view.js'),'utf8');
const execute=new (Object.getPrototypeOf(async function(){}).constructor)('app','dv','input','document',source);
test('reader loader confines QA writing and supplies native reading, course and explicit study actions',async()=>{
  for(const qa of [false,true]){
    const dom=new JSDOM('<main></main>');const calls=[];let options;
    const app={vault:{getAbstractFileByPath:path=>({path}),read:async()=>'',process:async(file,fn)=>{calls.push(file.path);fn('old');},adapter:{read:async file=>{
      if(file.endsWith('catalog.json'))return JSON.stringify({schemaVersion:1,entries:[{id:'C00-01'}]});
      if(file.endsWith('reading-store.js'))return 'module.exports={createStore:o=>({qa:o.qa})}';
      if(file.endsWith('reader-render.js'))return 'module.exports={createDataviewRenderer:()=>()=>{}}';
      if(file.endsWith('progress-core.js'))return 'module.exports={parseDocument:()=>({activeId:"C00-01"}),setActive:s=>s,serializeDocument:()=>"new"}';
      if(file.endsWith('dashboard-library.js'))return 'module.exports={openNote:(app,path)=>app.workspace.openLinkText(path,"",true),coursePath:entry=>`Library/Courses/${entry.shelf}-${entry.course}.md`}';
      if(file.endsWith('reader-ui.js'))return 'module.exports={mount:async o=>{globalThis.readerLoaderOptions=o;return{dispose(){}}}}';
      return 'module.exports={}';
    }}},workspace:{openLinkText:async(...args)=>calls.push(args)}};
    const dv={container:dom.window.document.querySelector('main'),component:{register(){}}};
    await execute(app,dv,{qa,path:'../../bad'},dom.window.document);options=globalThis.readerLoaderOptions;
    assert.equal(options.store.qa,qa);assert.equal(options.initialId,'C00-01');
    await options.openHome();await options.openCourse({shelf:'01',course:'C00'});await options.onStudy('C00-01');
    assert.equal(calls.filter(c=>typeof c==='string')[0],qa?'Library/System/fixtures/PROGRESS.md':'PROGRESS.md');
    assert.ok(calls.some(c=>Array.isArray(c)&&c[0]==='Library/Courses/01-C00.md'&&c[2]===true));
    assert.ok(calls.some(c=>Array.isArray(c)&&c[0]==='AI Course Library.md'&&c[2]===true));
    dom.window.close();delete globalThis.readerLoaderOptions;
  }
});
test('a broken reader loader exposes plain text and allocates no learner records',async()=>{
  const dom=new JSDOM('<main></main>');const dv={container:dom.window.document.querySelector('main')};
  await execute({vault:{adapter:{read:async()=>{throw Error('<img src=x>');}}}},dv,{},dom.window.document);
  assert.equal(dv.container.querySelector('img'),null);assert.match(dv.container.textContent,/<img src=x>/);
  dom.window.close();
});

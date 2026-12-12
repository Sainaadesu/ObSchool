'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const {JSDOM}=require('../../../learning/examples/bridge_demo/frontend/node_modules/jsdom');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
for(const name of ['dashboard','reader','discover'])test(`${name} view cancels before its asynchronous initialization finishes`,async()=>{
  const dom=new JSDOM('<main></main>');const registrations=[];let release;
  const gate=new Promise(resolve=>{release=resolve;});
  const app={vault:{adapter:{read:async()=>{await gate;throw Error('Хожим ирсэн алдаа');}}}};
  const dv={container:dom.window.document.querySelector('main'),component:{register:fn=>registrations.push(fn)}};
  const code=fs.readFileSync(path.join(__dirname,`../${name}/view.js`),'utf8');
  const pending=new AsyncFunction('app','dv','input','document',code)(app,dv,{},dom.window.document);
  assert.equal(registrations.length,1,'Cancellation must be registered before the first await');
  registrations[0]();release();await pending;
  assert.equal(dv.container.childNodes.length,0,'A closed view must not append a late error');dom.window.close();
});

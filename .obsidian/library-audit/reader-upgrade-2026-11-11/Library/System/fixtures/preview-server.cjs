'use strict';
// Read-only visual harness. Writes by the UI stay in browser memory, never disk.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
function script(name) {
  return `window[${JSON.stringify(name)}]=(()=>{const module={exports:{}};${read(`Library/System/${name}.js`)};return module.exports;})();`;
}
const html = () => `<!doctype html><html lang="mn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dashboard visual QA</title><style>
body{--text-normal:#e1ddd5;--text-muted:#a6a297;--text-accent:#c6a76d;--background-primary:#242320;--background-secondary:#2d2b27;--background-modifier-border:#444039;--interactive-accent:#b89960;--text-on-accent:#16140f;--text-error:#f08d83;background:var(--background-primary);color:var(--text-normal);font:17px 'Segoe UI',sans-serif;margin:0}main{max-width:1280px;padding:24px 32px;margin:auto}a{color:var(--text-accent)}button{background:#35322c;color:var(--text-normal);border:1px solid #4b463c;border-radius:5px;padding:7px 12px}h1{font-size:30px}small{color:var(--text-muted)}
${read('.obsidian/snippets/course-library.css')}</style><main class="library-dashboard"><div id="dashboard"></div></main><script>
${['progress-core', 'dashboard-data', 'dashboard-monitoring', 'dashboard-widgets', 'dashboard-ui'].map(script).join('\n')}
const entries=${JSON.stringify(JSON.parse(read('Library/System/catalog.json')).entries).replace(/</g,'\\u003c')};
let content=${JSON.stringify(read('Library/System/fixtures/PROGRESS.md')).replace(/</g,'\\u003c')};
const file={path:'Library/System/fixtures/PROGRESS.md'};
window.qaFiles={read:()=>content};
const app={vault:{getAbstractFileByPath:p=>p===file.path?file:null,read:async()=>content,process:async(f,fn)=>{content=fn(content)}},workspace:{openLinkText:async p=>{window.lastLink=p}}};
window.dashboardReady=window['dashboard-ui'].mount({container:document.querySelector('#dashboard'),app,entries,core:window['progress-core'],data:window['dashboard-data'],monitoring:window['dashboard-monitoring'],widgets:window['dashboard-widgets'],renderTasks:(host,{mode})=>{const hint=document.createElement('p');hint.className='cl-task-hint';hint.textContent=mode==='today'?'Өнөөдрийн хугацаатай ажил алга.':'Хийх ажил хараахан нэмээгүй байна.';host.appendChild(hint);return()=>hint.remove();},progressPath:file.path,qa:true});
</script></html>`;
http.createServer((req,res)=>{if(req.url!=='/'){res.writeHead(404);res.end();return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html());}).listen(8897,'127.0.0.1',()=>process.stdout.write('Dashboard QA: http://127.0.0.1:8897\n'));

'use strict';
// Local visual harness: every mutation stays in browser memory. No disk write API.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'../../..');
const read = relative => fs.readFileSync(path.join(root,relative),'utf8');
const modules = ['progress-core','dashboard-data','dashboard-monitoring','dashboard-widgets','dashboard-ui',
  'reading-core','reading-store','library-discovery','dashboard-library','reader-ui'];
const json = value => JSON.stringify(value).replace(/</g,'\\u003c');

async function browserMain(payload) {
  const code = Object.fromEntries(Object.entries(payload.modules).map(([name,source]) => {
    const module = {exports:{}};
    new Function('module','exports',source)(module,module.exports);
    window[name] = module.exports;
    return [name,module.exports];
  }));
  const entries = payload.entries, overviews = payload.overviews;
  const progressPath = 'Library/System/fixtures/PROGRESS.md';
  const readingPath = 'Library/System/fixtures/READING.md';
  const memory = new Map([[progressPath,code['progress-core'].serializeDocument('# Preview only\n',code['progress-core'].createState(entries),entries)]]);
  const folders = new Set(['Library','Library/System','Library/System/fixtures']);
  const sources = new Map(entries.map(entry => [entry.path,entry.id]));
  const listeners = new Map(), writes = [], mounted = new Set();
  const panes = Object.fromEntries(['home','reader','courses'].map(key => [key,document.getElementById('preview-'+key)]));
  let home, reader, courses, processQueue = Promise.resolve();
  const virtualPaths = {'AI Course Library.md':'home','Library/Унших.md':'reader',
    'Library/System/Reader QA.md':'reader','Library/Курсууд.md':'courses'};
  const assertions = () => {
    const progress = code['progress-core'].parseDocument(memory.get(progressPath),entries);
    const reading = code['reading-core'].parseDocument(memory.get(readingPath) || '',entries);
    const record = reading.activeId ? code['reading-core'].getEntry(reading,reading.activeId,entries) : {};
    Object.assign(document.getElementById('qa-state').dataset,{records:String(Object.keys(progress.records).length),sessions:String(progress.sessions.length),
      mastered:String(code['progress-core'].summarize(progress,entries,code['dashboard-data'].localToday()).masteredCount),
      activeId:reading.activeId || '',heading:record.heading || '',hasNote:String(!!record.note),saved:String(!!record.saved)});
  };
  const emit = (type,file) => queueMicrotask(() => {
    assertions();for (const handler of listeners.get(type) || []) handler(file);
  });
  const fileAt = target => memory.has(target) || sources.has(target) ? {path:target}
    : folders.has(target) ? {path:target,children:[]} : null;
  const writable = target => {
    if (![progressPath,readingPath].includes(target)) throw Error('Preview writes are limited to memory fixtures.');
  };
  const app = {vault:{
    getAbstractFileByPath:fileAt,
    read:async file => {
      if (memory.has(file.path)) return memory.get(file.path);
      const id = sources.get(file.path);
      if (!id) throw Error('Preview source is outside the known lesson catalogue.');
      const response = await fetch('/source?id='+encodeURIComponent(id));
      if (!response.ok) throw Error('Preview source could not be read.');
      return response.text();
    },
    createFolder:async target => {
      if (!['Library','Library/System','Library/System/fixtures'].includes(target) || folders.has(target)) throw Error('Preview folder already exists or is outside scope.');
      folders.add(target);return {path:target,children:[]};
    },
    create:async(target,text) => {
      writable(target);if(memory.has(target)) throw Error('Preview file exists.');
      memory.set(target,text);writes.push({kind:'create',path:target});emit('create',{path:target});return {path:target};
    },
    process:async(file,change) => {
      writable(file.path);
      const operation = processQueue.then(() => {
        memory.set(file.path,change(memory.get(file.path)));writes.push({kind:'process',path:file.path});emit('modify',file);
      });
      processQueue = operation.catch(()=>{});return operation;
    },
    on:(type,handler) => {const set=listeners.get(type) || new Set();set.add(handler);listeners.set(type,set);return {type,handler};},
    offref:ref => listeners.get(ref.type)?.delete(ref.handler),
  },workspace:{
    getLeavesOfType:() => Object.entries(virtualPaths).filter(([,key])=>mounted.has(key))
      .map(([note,key])=>({view:{file:{path:note}},previewKey:key})),
    revealLeaf:leaf => activate(leaf.previewKey),
    openLinkText:async target => {
      window.lastLink = target;
      const key = virtualPaths[target];if (key) return activate(key);
      document.getElementById('qa-last-link').textContent='Эхийн холбоос: '+target;
    },
  }};
  const store = code['reading-store'].createStore({app,entries,core:code['reading-core'],qa:true});
  const library = code['dashboard-library'].createLibrary({app,entries,core:code['reading-core'],store,
    discovery:code['library-discovery'],overviews,qa:true});

  // Deliberately limited Markdown preview, not the native Obsidian renderer.
  function inline(parent,text) {
    const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\[\[[^\]]+\]\])/g;
    let offset = 0;
    for(const match of text.matchAll(pattern)) {
      parent.append(document.createTextNode(text.slice(offset,match.index)));
      const token=match[0];let item;
      if(token.startsWith('`')) {item=document.createElement('code');item.textContent=token.slice(1,-1);}
      else if(token.startsWith('**')) {item=document.createElement('strong');item.textContent=token.slice(2,-2);}
      else {
        item=document.createElement('a');item.href='#';
        const wiki=token.startsWith('[['), parts=wiki ? token.slice(2,-2).split('|') : /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token).slice(1);
        const target=wiki ? parts[0] : parts[1];item.textContent=wiki ? parts[1] || parts[0] : parts[0];
        item.addEventListener('click',event=>{event.preventDefault();app.workspace.openLinkText(target);});
      }
      parent.append(item);offset=match.index+token.length;
    }
    parent.append(document.createTextNode(text.slice(offset)));
  }
  function renderMarkdown(source,target) {
    const host=document.createElement('div');host.className='cl-reader-markdown';target.append(host);
    let paragraph=[], fence=null, codeLines=[], list=null, table=null;
    const flush=()=>{if(paragraph.length){const p=document.createElement('p');inline(p,paragraph.join(' '));host.append(p);paragraph=[];}};
    for(const line of source.split(/\r?\n/)) {
      if(line.startsWith('```')) {
        flush();list=null;table=null;
        if(fence!==null){const pre=document.createElement('pre'),codeNode=document.createElement('code');codeNode.textContent=codeLines.join('\n');pre.append(codeNode);host.append(pre);fence=null;codeLines=[];}
        else fence=line.slice(3);
        continue;
      }
      if(fence!==null){codeLines.push(line);continue;}
      const heading=/^(#{1,6})\s+(.+)$/.exec(line);
      if(heading){flush();list=null;table=null;const h=document.createElement('h'+heading[1].length);inline(h,heading[2]);host.append(h);continue;}
      if(!line.trim()){flush();list=null;table=null;continue;}
      if(/^\|.+\|\s*$/.test(line)){
        flush();list=null;if(/^\|[\s:|\-]+\|\s*$/.test(line))continue;
        if(!table){table=document.createElement('table');host.append(table);}
        const row=document.createElement('tr');for(const value of line.trim().slice(1,-1).split('|')){const cell=document.createElement('td');inline(cell,value.trim());row.append(cell);}table.append(row);continue;
      }
      const bullet=/^\s*(?:[-*]|\d+\.)\s+(.+)$/.exec(line);
      if(bullet){flush();table=null;if(!list){list=document.createElement('ul');host.append(list);}const li=document.createElement('li');
        const checkbox=/^\[([ xX])\]\s*(.*)$/.exec(bullet[1]);
        if(checkbox){const input=document.createElement('input');input.type='checkbox';input.disabled=true;input.checked=checkbox[1]!==' ';li.append(input);inline(li,checkbox[2]);}
        else inline(li,bullet[1]);list.append(li);continue;
      }
      list=null;table=null;
      if(line.startsWith('>')){flush();const quote=document.createElement('blockquote');inline(quote,line.replace(/^>\s?/,''));host.append(quote);continue;}
      paragraph.push(line);
    }
    flush();return ()=>host.remove();
  }

  async function activate(key,courseKey) {
    for(const [name,pane] of Object.entries(panes))pane.hidden=name!==key;
    document.getElementById('qa-state').dataset.pane=key;
    window.scrollTo(0,0);
    if(key==='reader') {
      if(!reader) {
        reader=await code['reader-ui'].mount({container:document.getElementById('reader'),app,entries,
          core:code['reading-core'],store,qa:true,renderMarkdown,
          initialId:code['progress-core'].parseDocument(memory.get(progressPath),entries).activeId,
          openHome:()=>activate('home'),openCourse:entry=>activate('courses',entry.shelf+':'+entry.course),
          onStudy:async id=>{
            await app.vault.process({path:progressPath},current=>code['progress-core'].serializeDocument(current,
              code['progress-core'].setActive(code['progress-core'].parseDocument(current,entries),id,entries),entries));
            return activate('home');
          }});
      } else await reader.refresh();
    }
    if(key==='home' && home) await home.refresh();
    if(key==='courses') {
      courses?.dispose();
      courses=code['library-discovery'].renderCourses({container:document.getElementById('courses'),entries,overviews,
        state:await store.read(),core:code['reading-core'],initialCourseKey:courseKey,
        onOpenReader:id=>library.openReader(id),onOpenSource:path=>app.workspace.openLinkText(path)});
    }
    mounted.add(key);
    assertions();
  }
  window.qaFiles={read:()=>memory.get(progressPath),reading:()=>memory.get(readingPath),writes,inspect:()=>({
    progress:code['progress-core'].parseDocument(memory.get(progressPath),entries),reading:code['reading-core'].parseDocument(memory.get(readingPath)||'',entries)})};
  window.dashboardReady=code['dashboard-ui'].mount({container:document.getElementById('dashboard'),app,entries,
    core:code['progress-core'],data:code['dashboard-data'],monitoring:code['dashboard-monitoring'],widgets:code['dashboard-widgets'],
    library,catalogRenderer:code['dashboard-library'].renderCatalog,progressPath,qa:true,
    renderTasks:(host,{mode})=>{const hint=document.createElement('p');hint.className='cl-task-hint';hint.textContent=mode==='today'?'Өнөөдрийн хугацаатай ажил алга.':'Хийх ажил хараахан нэмээгүй байна.';host.append(hint);return()=>hint.remove();}});
  home=await window.dashboardReady;mounted.add('home');assertions();
  const measure=()=>requestAnimationFrame(()=>{
    document.getElementById('qa-state').dataset.overflow=String(document.documentElement.scrollWidth>window.innerWidth);
  });
  document.addEventListener('click',measure);document.addEventListener('change',measure);
  window.addEventListener('resize',measure);measure();
}

function html() {
  const payload={modules:Object.fromEntries(modules.map(name=>[name,read(`Library/System/${name}.js`)])),
    entries:JSON.parse(read('Library/System/catalog.json')).entries,overviews:JSON.parse(read('Library/System/course-overviews.json'))};
  return `<!doctype html><html lang="mn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Course library visual QA</title><style>
body{--text-normal:#e1ddd5;--text-muted:#a6a297;--text-accent:#9ab9a8;--background-primary:#242a26;--background-secondary:#2d342e;--background-modifier-border:#444e46;--background-modifier-hover:#354038;--interactive-accent:#9ab9a8;--text-on-accent:#18201b;--text-error:#f08d83;--input-radius:5px;background:var(--background-primary);color:var(--text-normal);font:17px 'Segoe UI',sans-serif;margin:0}main{max-width:1280px;padding:24px 32px;margin:auto}main[hidden]{display:none!important}a{color:var(--text-accent)}button,select{background:#353c35;color:var(--text-normal);border:1px solid #4b584c;border-radius:5px;padding:7px 12px}textarea,input{background:var(--background-primary);color:var(--text-normal);border:1px solid var(--background-modifier-border);border-radius:5px}h1{font-size:30px}small{color:var(--text-muted)}.preview-label{max-width:1280px;margin:12px auto 0;padding:0 32px;color:var(--text-muted);font-size:12px}.cl-reader-markdown code{background:var(--background-secondary);padding:2px 4px}.cl-reader-markdown pre{background:var(--background-secondary);padding:14px}.cl-reader-markdown blockquote{margin-left:0;padding-left:14px;border-left:2px solid var(--background-modifier-border)}.cl-reader-markdown td{padding:7px;border-bottom:1px solid var(--background-modifier-border)}
${read('.obsidian/snippets/course-library.css')}
@media(max-width:650px){main{padding:18px 16px}.preview-label{padding:0 16px}}
</style><div class="preview-label">Браузерын туршилт · бүртгэл зөвхөн санах ойд · Markdown-ийн хялбаршуулсан харагдац</div><output id="qa-state" data-testid="qa-state" hidden></output><div id="qa-last-link" class="preview-label"></div><main id="preview-home" class="library-dashboard"><div id="dashboard"></div></main><main id="preview-reader" hidden><div id="reader"></div></main><main id="preview-courses" class="library-dashboard" hidden><div id="courses"></div></main><script>(${browserMain.toString()})(${json(payload)}).catch(error=>{const p=document.createElement('p');p.setAttribute('role','alert');p.textContent=error.message;document.body.append(p);});</script></html>`;
}

function sourceFor(id) {
  const entries=JSON.parse(read('Library/System/catalog.json')).entries;
  const entry=entries.find(item=>item.id===id);
  if(!entry || !/^(?:learning\/|full-stack\/|full-stack1\/course\/).+\.md$/.test(entry.path)) return null;
  if(/[\\:\[\]|<>`#?%\u0000-\u001f\u007f]/u.test(entry.path)
    || entry.path.split('/').some(part=>!part || part==='.' || part==='..' || part.trim()!==part)) return null;
  const target=path.resolve(root,entry.path);
  if(!target.startsWith(root+path.sep)) return null;
  return fs.readFileSync(target,'utf8');
}

http.createServer((request,response)=>{
  try {
    const url=new URL(request.url,'http://127.0.0.1:8897');
    if(request.method!=='GET'){response.writeHead(405);response.end();return;}
    response.setHeader('Cache-Control','no-store');response.setHeader('X-Content-Type-Options','nosniff');
    if(url.pathname==='/' && !url.search){response.setHeader('Content-Type','text/html; charset=utf-8');response.end(html());return;}
    if(url.pathname==='/source' && [...url.searchParams.keys()].every(key=>key==='id') && url.searchParams.getAll('id').length===1){
      const source=sourceFor(url.searchParams.get('id'));
      if(source!==null){response.setHeader('Content-Type','text/plain; charset=utf-8');response.end(source);return;}
    }
    response.writeHead(404);response.end();
  } catch {response.writeHead(500);response.end('Visual preview could not be generated.');}
}).listen(8897,'127.0.0.1',()=>process.stdout.write('Course library visual QA: http://127.0.0.1:8897\n'));

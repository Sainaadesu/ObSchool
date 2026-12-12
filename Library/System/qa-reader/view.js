// Isolated native reader regression. Review before opting into this exact run ID.
const RUN_ID = 'reader-upgrade-2026-11-11-3';
const QA_NOTE = 'Library/System/Reader QA.md';
const READING_FIXTURE = 'Library/System/fixtures/READING.md';
const PROGRESS_FIXTURE = 'Library/System/fixtures/PROGRESS.md';
const PERSONAL_READING = 'Library/Personal/READING.md';
const REPORT = '.obsidian/library-audit/reader-native-runtime.json';
const RUN_LOCK = Symbol.for('course-library.reader-qa-running');
const DASHBOARD_LOCK = Symbol.for('course-library.native-qa-running');
const viewWindow = dv.container.ownerDocument.defaultView;
let closed = false, activeContext;
dv.component?.register?.(() => {
  closed = true;
  if (activeContext) {activeContext.cancelled=true;for(const controller of activeContext.controllers)controller?.dispose?.();}
});
const NOTE_TEXT = 'QA_READER_NOTE_20261111 <img src=x onerror=alert(1)>';
const QUESTION_TEXT = 'QA_READER_QUESTION_20261111 — return хаана буцдаг вэ?';
const NEXT_TEXT = 'QA_READER_NEXT_20261111 — шинэ оролтоор жишээг тайлбарлах';
const MODULES = ['reading-core','reading-store','reader-ui','reader-render','progress-core',
  'dashboard-data','dashboard-monitoring','dashboard-widgets','dashboard-embed','dashboard-ui',
  'library-discovery','dashboard-library'];

function message(text) {
  const element = dv.container.ownerDocument.createElement('p');
  element.setAttribute('role','status'); element.textContent = text;
  dv.container.appendChild(element);
}

async function loadModule(name) {
  const source = await app.vault.adapter.read(`Library/System/${name}.js`);
  const module = {exports:{}};
  new Function('module','exports',`${source}\n//# sourceURL=course-library-qa/${name}.js`)(module,module.exports);
  return module.exports;
}

function exactFile(path) {
  const file = app.vault.getAbstractFileByPath(path);
  if (!file || file.path !== path || Array.isArray(file.children)) throw Error(`QA файл олдсонгүй: ${path}`);
  return file;
}

async function optionalSnapshot(path) {
  const exists = await app.vault.adapter.exists(path);
  return {exists,text:exists ? await app.vault.adapter.read(path) : null};
}

async function initialize() {
  if (input?.runId !== RUN_ID || dv.current()?.file?.path !== QA_NOTE) {
    message('Reader QA-ийн run ID эсвэл хуудас тохирохгүй байна.'); return;
  }
  if (await app.vault.adapter.exists(REPORT)) {
    const previous = JSON.parse(await app.vault.adapter.read(REPORT));
    if (previous.runId === RUN_ID && previous.status === 'passed') {
      message(`Reader QA өмнө нь амжилттай дууссан. ${previous.finishedAt}`); return;
    }
  }
  const loaded = await Promise.all(MODULES.map(loadModule));
  const modules = Object.fromEntries(MODULES.map((name,index) => [name,loaded[index]]));
  const catalog = JSON.parse(await app.vault.adapter.read('Library/System/catalog.json'));
  const overviews = JSON.parse(await app.vault.adapter.read('Library/System/course-overviews.json'));
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) throw Error('QA каталог танигдсангүй.');
  const entries = catalog.entries;
  const readingFile = exactFile(READING_FIXTURE), progressFile = exactFile(PROGRESS_FIXTURE);
  const originalReading = await app.vault.read(readingFile);
  const originalProgress = await app.vault.read(progressFile);
  const initial = modules['reading-core'].parseDocument(originalReading,entries);
  if (initial.activeId !== null || Object.keys(initial.entries).length) {
    throw Error('READING QA fixture хоосон эхлэх ёстой. Одоогийн тэмдэглэлийг эхлээд хамгаалж шалгана уу.');
  }
  modules['progress-core'].parseDocument(originalProgress,entries);
  const rootFile = exactFile('PROGRESS.md');
  const originalRoot = await app.vault.read(rootFile);
  const originalPersonal = await optionalSnapshot(PERSONAL_READING);
  const sources = new Map();
  await Promise.all([...new Set(entries.map(entry=>entry.path))].map(async path => {
    modules['dashboard-data'].sourcePath(path);
    sources.set(path,await app.vault.adapter.read(path));
  }));
  if (closed) return;
  const context = {modules,entries,overviews,readingFile,progressFile,rootFile,originalReading,
    originalProgress,originalRoot,originalPersonal,sources,controllers:[],cancelled:false};
  activeContext = context;
  // Yield until native note rendering has attached this external view.
  viewWindow.setTimeout(() => {if(context.cancelled){delete viewWindow[RUN_LOCK];return;}return run(context).catch(error => {
    if (!context.cancelled) message(`Reader QA тайлан хадгалагдсангүй: ${error.message}`);
  }).finally(() => {delete viewWindow[RUN_LOCK];});},150);
  return true;
}

function host(name, className = '') {
  const element = dv.container.ownerDocument.createElement('section');
  element.dataset.qaHost = name; element.className = className;
  dv.container.appendChild(element); return element;
}

function helpers(context, report) {
  const get = (root,id) => {
    const element = root.querySelector(`[data-testid="${id}"]`);
    if (!element) throw Error(`Reader QA control missing: ${id}`);
    return element;
  };
  const waitFor = async (condition,name,timeout=25000) => {
    const deadline = Date.now()+timeout;
    while (Date.now()<deadline) {
      if (context.cancelled) throw Error('QA хуудсыг дуусахаас өмнө хаасан.');
      if (await condition()) return;
      await new Promise(resolve=>viewWindow.setTimeout(resolve,120));
    }
    throw Error(`Timed out: ${name}`);
  };
  const check = (name,condition,detail={}) => {
    report.checks.push({name,passed:!!condition,elapsedMs:Date.now()-Date.parse(report.startedAt),...detail});
    if (!condition) throw Error(`Assertion failed: ${name}`);
  };
  const value = (root,id,next) => {
    const element = get(root,id); element.value = next;
    element.dispatchEvent(new viewWindow.Event('input',{bubbles:true}));
    element.dispatchEvent(new viewWindow.Event('change',{bubbles:true}));
  };
  const idle = async root => waitFor(()=>root.getAttribute('aria-busy')!=='true','reader/dashboard idle');
  return {get,waitFor,check,value,idle};
}

async function checkDiscovery(context, report, h, store) {
  const {entries,overviews,modules} = context;
  const core = modules['reading-core'], discovery = modules['library-discovery'];
  const surface = host('discovery','library-dashboard');
  let selected;
  const options = {container:surface,entries,overviews,state:await store.read(),core,
    onOpenCourse:key=>{selected=key;},onOpenReader:id=>{selected=id;}};
  let controller = discovery.renderWelcome(options); context.controllers.push(controller);
  h.check('newcomer entrance offers grounded starting routes',
    surface.textContent.includes('Эндээс эхлэх') && surface.querySelectorAll('[data-start-course]').length===3);
  h.get(surface,'welcome-course-01-C00').click();
  await h.waitFor(()=>selected==='01:C00','newcomer course callback');
  controller.dispose();
  controller = discovery.renderCourses(options); context.controllers.push(controller);
  const expected = new Set(entries.map(entry=>`${entry.shelf}:${entry.course}`)).size;
  h.check('native course entrance exposes every catalogue course',
    surface.querySelectorAll('[data-course-key]').length===expected,{courseCount:expected});
  const courseTargets = [...new Map(entries.map(entry=>[`${entry.shelf}:${entry.course}`,entry])).values()];
  const mismatched = [];
  for (const entry of courseTargets) {
    const key = `${entry.shelf}:${entry.course}`;
    const path = modules['dashboard-library'].coursePath(entry);
    const text = await app.vault.adapter.read(path);
    if (path!==`Library/Courses/${entry.shelf}-${entry.course}.md`
      || !text.includes(`course_key: "${key}"`) || !text.includes(`courseKey:"${key}"`)) mismatched.push(key);
  }
  h.check('every course breadcrumb target preserves its exact shelf and course',
    mismatched.length===0,{coursePagesChecked:courseTargets.length,mismatched});
  h.get(surface,'course-01-C02').click();
  await h.waitFor(()=>surface.querySelector('[data-testid="course-detail"]'),'course detail');
  const route = [...surface.querySelectorAll('[data-reading-entry]')].map(element=>element.dataset.readingEntry);
  h.check('course introduction includes audience prerequisites and ordered route',
    surface.textContent.includes('Хэнд зориулсан') && surface.textContent.includes('Өмнө мэдэх зүйл')
    && JSON.stringify(route)===JSON.stringify(['C02-01','C02-02','C02-03']));
  h.get(surface,'course-read-C02-01').click();
  await h.waitFor(()=>selected==='C02-01','course reader callback');
  h.check('course reader action identifies the original lesson',selected==='C02-01');
  controller.dispose(); surface.remove();
}

async function mountReader(context, surface, store, captures) {
  const native = context.modules['reader-render'].createDataviewRenderer(dv);
  const renderMarkdown = (source,target,path) => {
    captures.sourcePaths.push(path);
    return native(source,target,path);
  };
  const controller = await context.modules['reader-ui'].mount({container:surface,app,
    entries:context.entries,core:context.modules['reading-core'],store,renderMarkdown,qa:true,
    onStudy:id=>{captures.study.push(id);},openHome:()=>{captures.home++;},
    openCourse:entry=>{captures.courses.push(`${entry.shelf}:${entry.course}`);}});
  context.controllers.push(controller); return controller;
}

async function preferenceChecks(context, h, surface, store) {
  h.get(surface,'reader-preferences').open = true;
  h.check('reading settings are reachable through their disclosure',h.get(surface,'reader-preferences').open);
  for (const [id,value,key] of [['reader-font-size','20','fontSize'],['reader-width','wide','width'],['reader-spacing','normal','spacing']]) {
    h.value(surface,id,value);
    await h.waitFor(async()=>String((await store.read()).preferences[key])===value,`persist ${key}`);
    await h.idle(surface);
  }
  h.check('reader preferences persist via native vault process',
    surface.dataset.fontSize==='20' && surface.dataset.width==='wide' && surface.dataset.spacing==='normal');
}

async function headingChecks(context, h, surface, store) {
  h.get(surface,'reader-toc').open = true;
  h.get(surface,'reader-bookmark').open = true;
  h.check('bookmark controls are reachable through their disclosure',h.get(surface,'reader-bookmark').open);
  const controls = [...surface.querySelectorAll('[data-heading-key]')];
  const heading = controls.find(control=>control.textContent.includes('Function:')) || controls[2];
  h.check('native headings build a navigable contents list',controls.length>3 && !!heading);
  const expected = heading.dataset.headingKey;
  heading.click();
  await h.waitFor(()=>h.get(surface,'reader-position').textContent.includes(expected),'heading navigation');
  h.check('contents navigation selects the explicit bookmark heading',h.get(surface,'reader-heading-choice').value===expected);
  h.get(surface,'reader-save-position').click();
  await h.waitFor(async()=>!!(await store.read()).entries['C02-01']?.heading,'heading bookmark persisted');
  await h.idle(surface);
  const saved = (await store.read()).entries['C02-01'].heading;
  h.check('explicit heading bookmark records the selected reading section',saved===expected,{heading:saved});
  h.get(surface,'reader-resume-position').click();
  await h.waitFor(()=>h.get(surface,'reader-position').textContent.includes(saved),'resume heading');
  h.check('saved heading can be resumed',!h.get(surface,'reader-resume-position').disabled);
  return saved;
}

async function noteChecks(context, h, surface, store) {
  h.get(surface,'reader-desk').open = false;
  h.get(surface,'reader-open-notes').click();
  await h.waitFor(()=>h.get(surface,'reader-desk').open,'notes shortcut disclosure');
  h.check('notes shortcut opens the private writing area',h.get(surface,'reader-desk').open);
  h.value(surface,'reader-note',NOTE_TEXT);
  h.value(surface,'reader-question',QUESTION_TEXT);
  h.value(surface,'reader-next-step',NEXT_TEXT);
  h.get(surface,'reader-notes-form').dispatchEvent(new viewWindow.Event('submit',{bubbles:true,cancelable:true}));
  await h.waitFor(async()=>(await store.read()).entries['C02-01']?.nextStep===NEXT_TEXT,'private notes persisted');
  await h.idle(surface);
  const record = (await store.read()).entries['C02-01'];
  h.check('note question and next step persist as private text',
    record.note===NOTE_TEXT && record.question===QUESTION_TEXT && record.nextStep===NEXT_TEXT
    && !surface.querySelector('img[src="x"]'));
  h.get(surface,'reader-saved-toggle').click();
  await h.waitFor(async()=>(await store.read()).entries['C02-01'].saved===true,'saved reading list');
  await h.idle(surface);
  h.check('save for later is persisted separately from learner mastery',
    h.get(surface,'reader-saved-toggle').getAttribute('aria-pressed')==='true');
}

async function navigateReader(h, surface, store, action, id) {
  h.get(surface,action).click();
  await h.waitFor(async()=>(await store.read()).activeId===id && h.get(surface,'reader-title').textContent.startsWith(id),`reader navigation ${id}`);
  await h.waitFor(()=>surface.querySelectorAll('[data-heading-key]').length>0,'new lesson headings');
  await h.idle(surface);
}

async function boundaryChecks(context, h, surface, store) {
  h.check('first lesson has a bounded previous action',h.get(surface,'reader-previous').disabled);
  await navigateReader(h,surface,store,'reader-next','C02-02');
  await navigateReader(h,surface,store,'reader-next','C02-03');
  h.check('next action stays within its course and stops at the final lesson',
    h.get(surface,'reader-next').disabled && (await store.read()).activeId==='C02-03');
  h.get(surface,'reader-next').click();
  await new Promise(resolve=>viewWindow.setTimeout(resolve,150));
  h.check('disabled final action cannot cross to another course',(await store.read()).activeId==='C02-03');
  await navigateReader(h,surface,store,'reader-previous','C02-02');
  await navigateReader(h,surface,store,'reader-previous','C02-01');
}

async function checkReader(context, report, h, store) {
  const core = context.modules['reading-core'];
  await store.update(state=>core.selectEntry(state,'C02-01',context.entries));
  const surface = host('reader','library-reader');
  const captures = {sourcePaths:[],study:[],home:0,courses:[]};
  let controller = await mountReader(context,surface,store,captures);
  await h.waitFor(()=>surface.querySelectorAll('[data-heading-key]').length>3,'native markdown headings');
  h.check('actual lesson uses native code rendering and relative source link context',
    !!surface.querySelector('.cl-reader-article pre code')
    && [...surface.querySelectorAll('.cl-reader-article a')].some(link=>(link.dataset.href || link.getAttribute('href') || '').includes('SESSIONS'))
    && captures.sourcePaths.includes('learning/lessons/C02/C02-01.md'));
  await preferenceChecks(context,h,surface,store);
  const heading = await headingChecks(context,h,surface,store);
  await noteChecks(context,h,surface,store);
  await boundaryChecks(context,h,surface,store);
  controller.dispose();
  controller = await mountReader(context,surface,store,captures);
  await h.waitFor(()=>surface.querySelectorAll('[data-heading-key]').length>3,'remounted contents');
  h.check('disposing and remounting resumes persisted heading and notes',
    h.get(surface,'reader-position').textContent.includes(heading)
    && h.get(surface,'reader-note').value===NOTE_TEXT && surface.dataset.fontSize==='20');
  h.get(surface,'reader-course').click();
  await h.waitFor(()=>captures.courses.length===1,'course breadcrumb callback');
  h.check('reader breadcrumb delegates the current course rather than a generic entrance',captures.courses[0]==='01:C02');
  h.get(surface,'reader-study').click();
  await h.waitFor(()=>captures.study.length===1,'study callback');
  h.check('study action delegates its selected lesson without adding evidence',captures.study[0]==='C02-01');
  controller.dispose(); surface.remove();
}

async function checkReadOnlyRenderer(context, h) {
  const surface = host('readonly-source');
  const render = context.modules['reader-render'].createDataviewRenderer(dv);
  const sourcePath = 'learning/lessons/C02/C02-01.md';
  const before = await app.vault.adapter.read(sourcePath);
  const dispose = await render('# QA checkbox protection\n\n- [ ] QA_READ_ONLY_SOURCE\n\n```python\nprint(1)\n```\n',surface,sourcePath);
  context.controllers.push({dispose});
  await h.waitFor(()=>surface.querySelector('input[type="checkbox"]'),'native sample checkbox');
  const checkbox = surface.querySelector('input[type="checkbox"]');
  h.check('native source example checkbox is disabled before interaction',checkbox.disabled===true);
  checkbox.click();
  await new Promise(resolve=>viewWindow.setTimeout(resolve,150));
  h.check('read-only source checkbox cannot alter the source lesson',
    !checkbox.checked && await app.vault.adapter.read(sourcePath)===before);
  dispose(); surface.remove();
}

async function checkDashboard(context, h, store) {
  const m = context.modules, surface = host('dashboard','library-dashboard');
  const capturedNavigation = [];
  const qaApp = {vault:app.vault,fileManager:app.fileManager,
    workspace:{openLinkText:async(...args)=>{capturedNavigation.push(args);}}};
  const library = m['dashboard-library'].createLibrary({app:qaApp,entries:context.entries,
    core:m['reading-core'],store,discovery:m['library-discovery'],overviews:context.overviews,qa:true});
  const controller = await m['dashboard-ui'].mount({container:surface,app:qaApp,entries:context.entries,
    core:m['progress-core'],data:m['dashboard-data'],monitoring:m['dashboard-monitoring'],widgets:m['dashboard-widgets'],
    renderTasks:m['dashboard-embed'].createDataviewTaskRenderer(dv),library,catalogRenderer:m['dashboard-library'].renderCatalog,
    progressPath:PROGRESS_FIXTURE,qa:true});
  context.controllers.push(controller);
  h.check('main dashboard exposes four usable sections',
    ['today','catalog','desk','progress'].every(name=>!!surface.querySelector(`[data-testid="tab-${name}"]`)));
  h.check('welcome surfaces the private next step and remaining question',
    surface.querySelector('.cl-welcome').textContent.includes(NEXT_TEXT)
    && surface.querySelector('.cl-welcome').textContent.includes(QUESTION_TEXT));
  h.get(surface,'tab-desk').click();
  await h.waitFor(()=>!h.get(surface,'panel-desk').hidden,'personal desk tab');
  h.check('personal desk shows saved lessons and safe personal text',
    !!surface.querySelector('[data-saved-entry="C02-01"]')
    && h.get(surface,'panel-desk').textContent.includes(NOTE_TEXT)
    && !h.get(surface,'panel-desk').querySelector('img[src="x"]'));
  h.get(surface,'tab-catalog').click();
  await h.waitFor(()=>!h.get(surface,'panel-catalog').hidden,'catalogue tab');
  h.get(surface,'catalog-mode-courses').click();
  await h.waitFor(()=>!h.get(surface,'catalog-courses').hidden,'course mode');
  h.check('courses are reachable inside the lesson catalogue',
    surface.querySelectorAll('[data-course-key]').length===context.overviews.courses.length);
  h.get(surface,'tab-today').click();
  await h.waitFor(()=>!h.get(surface,'panel-today').hidden,'today tab');
  h.get(surface,'welcome-resume').click();
  await h.waitFor(()=>capturedNavigation.length>0,'resume callback navigation');
  h.check('dashboard resume opens only the isolated QA reader note',
    capturedNavigation.at(-1)[0]===QA_NOTE && (await store.read()).activeId==='C02-01');
  h.check('reading flow leaves existing progress records sessions and tasks byte-identical',
    await app.vault.read(context.progressFile)===context.originalProgress);
  controller.dispose(); surface.remove();
}

async function restoreAndVerify(context, report) {
  for (const controller of context.controllers) {
    try {controller?.dispose?.();} catch (error) {report.disposeError=String(error.message || error);}
  }
  try {
    const reading = exactFile(READING_FIXTURE), progress = exactFile(PROGRESS_FIXTURE);
    await app.vault.modify(reading,context.originalReading);
    await app.vault.modify(progress,context.originalProgress);
    report.fixtureRestored = await app.vault.read(reading)===context.originalReading
      && await app.vault.read(progress)===context.originalProgress;
  } catch (error) {report.fixtureRestored=false;report.restoreError=String(error.message || error);}
  try {
    report.rootProgressUnchanged = await app.vault.read(exactFile('PROGRESS.md'))===context.originalRoot;
    const personal = await optionalSnapshot(PERSONAL_READING);
    report.personalReadingUnchanged = personal.exists===context.originalPersonal.exists && personal.text===context.originalPersonal.text;
    const changed = [];
    await Promise.all([...context.sources].map(async([path,text])=>{
      if (await app.vault.adapter.read(path)!==text) changed.push(path);
    }));
    report.sourceUnchanged = changed.length===0;
    report.sourceFilesChecked = context.sources.size;
    report.changedSources = changed;
  } catch (error) {report.preservationError=String(error.message || error);}
  if (!report.fixtureRestored || !report.rootProgressUnchanged || !report.personalReadingUnchanged || !report.sourceUnchanged) report.status='failed';
}

async function run(context) {
  const report = {runId:RUN_ID,status:'running',startedAt:new Date().toISOString(),checks:[],
    scope:'Native Markdown renderer, actual Obsidian vault.process and real DOM actions; fixture reading state only. Study/source-navigation callbacks captured; no learner mastery or minutes created.',
    plugins:Object.fromEntries(['dataview','obsidian-tasks-plugin'].map(id=>[id,app.plugins.plugins[id]?.manifest?.version || null]))};
  const h = helpers(context,report);
  const store = context.modules['reading-store'].createStore({app,entries:context.entries,core:context.modules['reading-core'],qa:true});
  try {
    await app.vault.adapter.write(REPORT,JSON.stringify(report,null,2)+'\n');
    await h.waitFor(()=>dv.container.isConnected,'QA view attached');
    await checkDiscovery(context,report,h,store);
    await checkReader(context,report,h,store);
    await checkReadOnlyRenderer(context,h);
    await checkDashboard(context,h,store);
    report.status='passed';
  } catch (error) {
    report.status='failed'; report.error=String(error.message || error).slice(0,1800);
    report.visibleErrors=[...dv.container.querySelectorAll('[role="alert"]')].map(element=>element.textContent.slice(0,500));
  } finally {
    await restoreAndVerify(context,report);
    report.finishedAt=new Date().toISOString();
    report.durationMs=Date.parse(report.finishedAt)-Date.parse(report.startedAt);
    await app.vault.adapter.write(REPORT,JSON.stringify(report,null,2)+'\n');
    if (!context.cancelled) message(report.status==='passed'
      ? `Reader QA амжилттай: ${report.checks.length} шалгалт. Хоёр fixture сэргээгдсэн; эх хичээл, жинхэнэ бүртгэл өөрчлөгдөөгүй.`
      : `Reader QA алдаа: ${report.error || report.restoreError || report.preservationError || 'Хадгалалтын шалгалт амжилтгүй.'}`);
  }
}

if (viewWindow[RUN_LOCK] || viewWindow[DASHBOARD_LOCK]) message('Өөр native QA ажиллаж байна. Дууссаны дараа нээнэ үү.');
else {
  viewWindow[RUN_LOCK]=true;
  try {if (!await initialize()) delete viewWindow[RUN_LOCK];}
  catch (error) {delete viewWindow[RUN_LOCK];message(`Reader QA эхэлсэнгүй: ${error.message || error}`);}
}

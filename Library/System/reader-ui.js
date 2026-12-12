'use strict';

const REFLECTION_FIELDS = Object.freeze(['note', 'question', 'nextStep']);
const READING_PATH = 'Library/Personal/READING.md';
const QA_PATH = 'Library/System/fixtures/READING.md';

function node(ctx, parent, tag, className, text, testId) {
  const element = ctx.document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  if (testId) element.dataset.testid = testId;
  parent.appendChild(element);
  return element;
}

function notify(ctx, text, error = false) {
  if (ctx.disposed) return;
  ctx.notice.textContent = text;
  ctx.notice.classList.toggle('cl-error', error);
  ctx.notice.setAttribute('role', error ? 'alert' : 'status');
}

function action(ctx, parent, text, id, callback, disabled = false) {
  const control = node(ctx, parent, 'button', 'cl-reader-button', text, id);
  control.type = 'button'; control.disabled = disabled;
  control.dataset.intrinsicDisabled = String(disabled);
  control.addEventListener('click', event => {
    event.preventDefault();
    if (ctx.busy || ctx.disposed || control.disabled) return;
    Promise.resolve().then(callback).catch(error => notify(ctx, String(error.message || error), true));
  });
  return control;
}

function busy(ctx, value) {
  ctx.busy = value;
  ctx.container.setAttribute('aria-busy', String(value));
  for (const control of ctx.container.querySelectorAll('button,select,textarea')) {
    if (!control.closest('.cl-reader-article')) control.disabled = value || control.dataset.intrinsicDisabled === 'true';
  }
}

function localDate(ctx) {
  if (ctx.today) return ctx.today;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}

function captureDraft(ctx) {
  if (!ctx.entry || !ctx.fields) return;
  const values = Object.fromEntries(REFLECTION_FIELDS.map(key => [key, ctx.fields[key].value]));
  if (REFLECTION_FIELDS.some(key => values[key] !== ctx.baseline[key])) {
    ctx.drafts.set(ctx.entry.id, {values, baseline:{...ctx.baseline}});
  } else ctx.drafts.delete(ctx.entry.id);
}

function captureDisclosures(ctx) {
  for (const details of ctx.body.querySelectorAll('details[data-reading-disclosure]')) {
    ctx.disclosures[details.dataset.readingDisclosure] = details.open;
  }
}

function disclosure(ctx, parent, className, key, label, quiet = false) {
  const details = node(ctx,parent,'details',className,undefined,'reader-'+key);
  details.dataset.readingDisclosure = key;
  const paneWidth = ctx.container.getBoundingClientRect().width || ctx.document.defaultView.innerWidth;
  details.open = Object.hasOwn(ctx.disclosures,key) ? ctx.disclosures[key] : !quiet && paneWidth > 900;
  node(ctx,details,'summary','',label);
  details.addEventListener('toggle',() => {
    if (!ctx.disposed && details.isConnected) ctx.disclosures[key] = details.open;
  });
  return details;
}

function preferences(ctx) {
  for (const [key, value] of Object.entries(ctx.state.preferences)) ctx.container.dataset[key] = String(value);
  ctx.container.style.setProperty('--reader-font-size', `${ctx.state.preferences.fontSize}px`);
  for (const [key, control] of Object.entries(ctx.preferenceControls || {})) control.value = String(ctx.state.preferences[key]);
}

function updateContext(ctx) {
  if (!ctx.entry) return;
  const record = ctx.core.getEntry(ctx.state, ctx.entry.id, ctx.entries);
  ctx.savedToggle.textContent = record.saved ? 'Унших жагсаалтаас хасах' : 'Дараа уншихаар хадгалах';
  ctx.savedToggle.setAttribute('aria-pressed', String(record.saved));
  if (ctx.savedPosition) ctx.savedPosition.textContent = record.heading ? `Хадгалсан хэсэг: ${record.heading}` : 'Үргэлжлүүлэх хэсэг хадгалаагүй.';
  if (ctx.resume) {
    ctx.resume.dataset.intrinsicDisabled = String(!record.heading);
    ctx.resume.disabled = ctx.busy || !record.heading;
  }
  ctx.nextContext.textContent = record.nextStep ? `Дараа: ${record.nextStep}` : 'Дараа юунаас эхлэхээ тэмдэглэж болно.';
}

async function save(ctx, transition, message, after) {
  if (ctx.busy || ctx.disposed) return false;
  ctx.readVersion++;
  busy(ctx, true);
  try {
    const state = await ctx.store.update(transition);
    if (ctx.disposed) return false;
    ctx.core.validateState(state, ctx.entries); ctx.state = state;
    preferences(ctx); updateContext(ctx); after?.();
    notify(ctx, message); return true;
  } catch (error) {
    notify(ctx, String(error.message || error), true); return false;
  } finally { busy(ctx, false); }
}

function entryPatch(ctx, patch, message) {
  const id = ctx.entry.id;
  return save(ctx, state => ctx.core.updateEntry(state, id, {...patch,updatedAt:localDate(ctx)}, ctx.entries), message);
}

function selectControl(ctx, parent, label, id, key, choices) {
  const wrap = node(ctx, parent, 'label', 'cl-reader-control');
  node(ctx, wrap, 'span', '', label);
  const control = node(ctx, wrap, 'select', '', undefined, id);
  for (const [value, text] of choices) {
    const option = node(ctx, control, 'option', '', text); option.value = value;
  }
  control.value = String(ctx.state.preferences[key]);
  control.addEventListener('change', () => {
    const value = key === 'fontSize' ? Number(control.value) : control.value;
    save(ctx, state => ctx.core.updatePreferences(state, {[key]:value}, ctx.entries), 'Унших тохиргоо хадгалагдлаа.');
  });
  ctx.preferenceControls[key] = control;
}

async function openPath(ctx, path) {
  return ctx.app.workspace.openLinkText(path, 'Library/Унших.md', true);
}

function renderHeader(ctx, parent, entry) {
  const header = node(ctx, parent, 'header', 'cl-reader-header');
  const breadcrumb = node(ctx, header, 'nav', 'cl-reader-breadcrumb');
  breadcrumb.setAttribute('aria-label', 'Номын сан доторх байрлал');
  action(ctx,breadcrumb,'Номын сан','reader-home',() => ctx.openHome ? ctx.openHome() : openPath(ctx,'AI Course Library.md'));
  node(ctx,breadcrumb,'span','','/');
  action(ctx,breadcrumb,entry.courseTitle || entry.course,'reader-course',() => ctx.openCourse ? ctx.openCourse(entry) : openPath(ctx,entry.catalogPath || `Library/Catalog/${entry.id}.md`));
  node(ctx,header,'p','cl-reader-eyebrow','Унших');
  ctx.headerTitle = node(ctx,header,'h1','',entry.title,'reader-title');
  const route = ctx.entries.filter(item => item.course === entry.course && item.shelf === entry.shelf)
    .sort((left,right) => (left.order || 0) - (right.order || 0));
  const index = route.findIndex(item => item.id === entry.id);
  const nav = node(ctx,header,'div','cl-reader-route');
  action(ctx,nav,'← Өмнөх','reader-previous',() => navigate(ctx,route[index-1].id),index <= 0);
  node(ctx,nav,'span','',`${index+1} / ${route.length}`);
  action(ctx,nav,'Дараах →','reader-next',() => navigate(ctx,route[index+1].id),index === route.length-1);
  action(ctx,nav,'Эх файлыг нээх','reader-source',() => openPath(ctx,entry.path));
  if (ctx.onStudy) action(ctx,nav,'Ахиц, цаг бүртгэх','reader-study',() => ctx.onStudy(entry.id));
}

function renderToolbar(ctx, parent) {
  const toolbar = node(ctx,parent,'div','cl-reader-toolbar');
  ctx.preferenceControls = {};
  const settings = disclosure(ctx,toolbar,'cl-reader-preferences','preferences','Унших тохиргоо',true);
  const fields = node(ctx,settings,'div','cl-reader-preference-fields');
  selectControl(ctx,fields,'Үсэг','reader-font-size','fontSize',[[18,'18'],[20,'20'],[22,'22']]);
  selectControl(ctx,fields,'Мөрийн өргөн','reader-width','width',[['comfortable','Тухтай'],['wide','Өргөн']]);
  selectControl(ctx,fields,'Мөр хооронд','reader-spacing','spacing',[['normal','Ердийн'],['relaxed','Сийрэг']]);
  ctx.savedToggle = action(ctx,toolbar,'Дараа уншихаар хадгалах','reader-saved-toggle',() => {
    const id = ctx.entry.id;
    return save(ctx,state => ctx.core.updateEntry(state,id,{saved:!ctx.core.getEntry(state,id,ctx.entries).saved,updatedAt:localDate(ctx)},ctx.entries),'Унших жагсаалт шинэчлэгдлээ.');
  });
  action(ctx,toolbar,'Тэмдэглэл','reader-open-notes',() => {
    ctx.desk.open = true; ctx.disclosures.desk = true;
    ctx.desk.scrollIntoView?.({block:'start',behavior:'auto'});
    ctx.fields.note.focus({preventScroll:true});
  });
  action(ctx,toolbar,'Шинэчлэх','reader-refresh',() => refresh(ctx));
}

function field(ctx, parent, label, id, key, value) {
  const wrap = node(ctx,parent,'label','cl-reader-field');
  node(ctx,wrap,'span','',label);
  const input = node(ctx,wrap,'textarea','',undefined,id);
  input.rows = key === 'note' ? 5 : 3; input.maxLength = 6000; input.value = value;
  input.addEventListener('input',() => captureDraft(ctx));
  ctx.fields[key] = input;
}

async function saveNotes(ctx) {
  captureDraft(ctx);
  const draft = ctx.drafts.get(ctx.entry.id);
  if (!draft) { notify(ctx,'Хадгалах шинэ өөрчлөлт алга.'); return; }
  const id = ctx.entry.id;
  const patch = Object.fromEntries(REFLECTION_FIELDS.filter(key => draft.values[key] !== draft.baseline[key])
    .map(key => [key,draft.values[key]]));
  await save(ctx,state => {
    const current = ctx.core.getEntry(state,id,ctx.entries);
    if (Object.keys(patch).some(key => current[key] !== draft.baseline[key] && current[key] !== patch[key])) {
      throw new Error('Энэ тэмдэглэл өөр цонхонд өөрчлөгдсөн. Нооргоо хамгаалаад шинэ утгатай тулгана уу.');
    }
    return ctx.core.updateEntry(state,id,{...patch,updatedAt:localDate(ctx)},ctx.entries);
  },'Тэмдэглэл хадгалагдлаа.',() => {
    ctx.drafts.delete(id); ctx.baseline = ctx.core.getEntry(ctx.state,id,ctx.entries);
    for (const key of REFLECTION_FIELDS) ctx.fields[key].value = ctx.baseline[key];
  });
}

function renderDesk(ctx, parent) {
  const record = ctx.core.getEntry(ctx.state,ctx.entry.id,ctx.entries);
  const draft = ctx.drafts.get(ctx.entry.id);
  const changed = draft ? REFLECTION_FIELDS.filter(key => draft.values[key] !== draft.baseline[key]) : [];
  ctx.baseline = {...record,...Object.fromEntries(changed.map(key => [key,draft.baseline[key]]))};
  const values = {...record,...Object.fromEntries(changed.map(key => [key,draft.values[key]]))};
  const desk = disclosure(ctx,parent,'cl-reader-desk','desk','Миний тэмдэглэл');
  ctx.desk = desk;
  node(ctx,desk,'p','cl-reader-hint','Хувийн тэмдэглэл; хичээлийн эх болон эзэмшлийн төлөвийг өөрчлөхгүй.');
  const form = node(ctx,desk,'form','cl-reader-notes-form',undefined,'reader-notes-form');
  ctx.fields = {};
  field(ctx,form,'Юу ойлгосон?','reader-note','note',values.note);
  field(ctx,form,'Юу тодруулах вэ?','reader-question','question',values.question);
  field(ctx,form,'Дараа юунаас эхлэх вэ?','reader-next-step','nextStep',values.nextStep);
  const submit = node(ctx,form,'button','cl-reader-primary','Тэмдэглэл хадгалах'); submit.type = 'submit';
  form.addEventListener('submit',event => {event.preventDefault();if(!ctx.busy)saveNotes(ctx);});
  ctx.nextContext = node(ctx,desk,'p','cl-reader-next-context','', 'reader-next-context');
}

function scrollHeading(ctx, key) {
  const heading = ctx.headings.find(item => item.key === key);
  if (!heading) return false;
  ctx.currentHeading = key;
  ctx.headingChoice.value = key;
  heading.element.scrollIntoView?.({block:'start',behavior:'auto'});
  ctx.position.textContent = `Сонгосон хэсэг: ${key}`;
  return true;
}

function renderPosition(ctx, toc) {
  const choice = node(ctx,toc,'label','cl-reader-control cl-reader-heading-choice');
  node(ctx,choice,'span','','Үргэлжлүүлэх хэсэг');
  ctx.headingChoice = node(ctx,choice,'select','',undefined,'reader-heading-choice');
  ctx.headingChoice.addEventListener('change',() => {
    ctx.currentHeading = ctx.headingChoice.value;
    ctx.position.textContent = `Сонгосон хэсэг: ${ctx.currentHeading}`;
  });
  ctx.position = node(ctx,toc,'p','cl-reader-position','', 'reader-position');
  ctx.savedPosition = node(ctx,toc,'p','cl-reader-hint','', 'reader-saved-position');
  action(ctx,toc,'Сонгосон хэсгийг хадгалах','reader-save-position',() => {
    const heading = ctx.headingChoice.value;
    if (!heading) {notify(ctx,'Энэ хичээлд хадгалах гарчиг алга.');return;}
    ctx.currentHeading = heading;
    return entryPatch(ctx,{heading},'Үргэлжлүүлэх хэсэг хадгалагдлаа.');
  });
  ctx.resume = action(ctx,toc,'Хадгалсан хэсэгт очих','reader-resume-position',() => {
    const heading = ctx.core.getEntry(ctx.state,ctx.entry.id,ctx.entries).heading;
    if (!scrollHeading(ctx,heading)) notify(ctx,'Хадгалсан гарчиг энэ эхэд олдсонгүй. Агуулгаас шинэ хэсэг сонгоно уу.',true);
  });
}

function buildContents(ctx, toc, article) {
  const list = node(ctx,toc,'nav','cl-reader-heading-list'); list.setAttribute('aria-label','Хичээлийн агуулга');
  const counts = new Map();
  ctx.headings = [...article.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((element,index) => {
    const label = element.textContent.replace(/\s+/g,' ').trim().slice(0,280);
    const count = (counts.get(label) || 0) + 1; counts.set(label,count);
    const key = label + (count > 1 ? ` · ${count}` : '');
    const duplicateTitle = index === 0 && element.tagName === 'H1'
      && label === ctx.entry.title.replace(/\s+/g,' ').trim();
    if (duplicateTitle) element.hidden = true;
    element.id = `cl-reading-${ctx.instance}-${index}`;
    const control = action(ctx,list,label,'reader-heading-'+index,() => scrollHeading(ctx,key));
    control.dataset.headingKey = key; control.dataset.level = element.tagName.slice(1);
    return {key,element:duplicateTitle ? ctx.headerTitle : element};
  });
  const choices = ctx.headings.length ? ctx.headings.map(item => item.key) : [''];
  for (const key of choices) {
    const option = node(ctx,ctx.headingChoice,'option','',key || 'Гарчиг алга'); option.value = key;
  }
  ctx.headingChoice.dataset.intrinsicDisabled = String(!ctx.headings.length);
  ctx.headingChoice.disabled = ctx.busy || !ctx.headings.length;
  const saved = ctx.core.getEntry(ctx.state,ctx.entry.id,ctx.entries).heading;
  ctx.currentHeading = ctx.headings[0]?.key || '';
  if (saved && !scrollHeading(ctx,saved)) notify(ctx,'Өмнө хадгалсан гарчиг өөрчлөгдсөн байна. Агуулгаас үргэлжлүүлэх хэсгээ сонгоно уу.',true);
  else if (!saved) ctx.position.textContent = ctx.currentHeading ? `Сонгосон хэсэг: ${ctx.currentHeading}` : 'Энэ хичээлд гарчиг алга.';
  updateContext(ctx);
}

function checkPath(path) {
  if (typeof path !== 'string' || !/^(?:learning\/|full-stack\/|full-stack1\/course\/).+\.md$/.test(path)
    || /[\\:\[\]|<>`#?%\u0000-\u001f\u007f]/u.test(path)
    || path.split('/').some(part => !part || part === '.' || part === '..' || part.trim() !== part)) {
    throw new Error('Унших эх файлын зам буруу байна.');
  }
}

async function renderLesson(ctx, entry) {
  captureDisclosures(ctx);
  const version = ++ctx.renderVersion;
  ctx.renderDispose?.(); ctx.renderDispose = null;
  ctx.entry = entry; ctx.fields = null; ctx.savedPosition = null; ctx.resume = null;
  ctx.body.replaceChildren(); ctx.headings = [];
  renderHeader(ctx,ctx.body,entry); renderToolbar(ctx,ctx.body);
  const bookmark = disclosure(ctx,ctx.body,'cl-reader-bookmark','bookmark','Үргэлжлүүлэх хэсэг',true);
  renderPosition(ctx,node(ctx,bookmark,'div','cl-reader-bookmark-controls'));
  const layout = node(ctx,ctx.body,'div','cl-reader-layout');
  const toc = disclosure(ctx,layout,'cl-reader-toc','toc','Агуулга ба үргэлжлүүлэх');
  const article = node(ctx,layout,'article','cl-reader-article markdown-rendered');
  article.setAttribute('aria-label',entry.title);
  renderDesk(ctx,layout); preferences(ctx);
  checkPath(entry.path);
  const file = ctx.app.vault.getAbstractFileByPath(entry.path);
  if (!file || file.path !== entry.path) throw new Error('Хичээлийн эх файл олдсонгүй.');
  const source = await ctx.app.vault.read(file);
  if (ctx.disposed || version !== ctx.renderVersion) return;
  const pending = ctx.renderMarkdown(source,article,entry.path);
  if (typeof pending?.dispose === 'function') ctx.renderDispose = pending.dispose;
  let release;
  try { release = await pending; }
  catch (error) { if (!ctx.disposed && version === ctx.renderVersion) throw error; return; }
  if (ctx.disposed || version !== ctx.renderVersion) { if (typeof release === 'function') release(); return; }
  ctx.renderDispose = typeof release === 'function' ? release : null;
  buildContents(ctx,toc,article);
}

async function navigate(ctx, id) {
  captureDraft(ctx);
  const entry = ctx.entries.find(item => item.id === id);
  if (!entry) throw new Error('Хичээл каталогт олдсонгүй.');
  const saved = await save(ctx,state => ctx.core.selectEntry(state,id,ctx.entries),'Унших хичээл сонгогдлоо.');
  if (saved && !ctx.disposed) await renderLesson(ctx,entry);
}

async function refresh(ctx) {
  if (ctx.disposed || ctx.busy) return;
  captureDraft(ctx);
  const version = ++ctx.readVersion;
  try {
    const state = await ctx.store.read(); ctx.core.validateState(state,ctx.entries);
    if (ctx.disposed || version !== ctx.readVersion) return;
    ctx.state = state;
    const entry = ctx.entries.find(item => item.id === (state.activeId || ctx.initialId)) || ctx.entries[0];
    if (!entry) {ctx.body.replaceChildren();node(ctx,ctx.body,'p','','Унших хичээл каталогт алга.');return;}
    await renderLesson(ctx,entry);
  } catch (error) {if (!ctx.disposed && version === ctx.readVersion) notify(ctx,String(error.message || error),true);}
}

async function mount({container,app,entries,core,store,renderMarkdown,openHome,openCourse,onStudy,initialId,qa=false,today}) {
  const ctx = {container,document:container.ownerDocument,app,entries,core,store,renderMarkdown,openHome,openCourse,onStudy,
    initialId,qa,today,disposed:false,busy:false,readVersion:0,renderVersion:0,drafts:new Map(),headings:[],disclosures:{},
    instance:container.ownerDocument.defaultView.crypto.randomUUID()};
  container.classList.add('cl-reader');
  ctx.notice = node(ctx,container,'div','cl-reader-notice','', 'reader-notice');
  ctx.notice.setAttribute('aria-live','polite');
  ctx.body = node(ctx,container,'div','cl-reader-body');
  await refresh(ctx);
  const watchPath = store.path || (qa ? QA_PATH : READING_PATH);
  const observe = file => {
    if (file.path === watchPath && !ctx.busy && !ctx.disposed) refresh(ctx);
  };
  const eventRefs = ['modify','create'].map(name => app.vault.on?.(name,observe)).filter(Boolean);
  return {refresh:() => refresh(ctx),dispose:() => {
    ctx.disposed = true; ctx.readVersion++; ctx.renderVersion++; ctx.renderDispose?.();
    for (const eventRef of eventRefs) app.vault.offref(eventRef);
    container.replaceChildren();
  }};
}

module.exports = {mount};

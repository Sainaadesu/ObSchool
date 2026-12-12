'use strict';

// Reading convenience only. This module never writes learner progress or files.
const START_COURSES = ['01:C00', '05:LC', '05:LS'];
const PERSONAL_FIELDS = ['heading', 'note', 'question', 'nextStep'];

function element(ctx, parent, tag, className, text, testId) {
  const value = ctx.document.createElement(tag);
  if (className) value.className = className;
  if (text !== undefined) value.textContent = String(text);
  if (testId) value.dataset.testid = testId;
  parent.appendChild(value);
  return value;
}

function showError(ctx, error) {
  if (ctx.disposed) return;
  ctx.notice.textContent = error instanceof Error ? error.message : String(error);
  ctx.notice.setAttribute('role', 'alert');
}

function action(ctx, parent, title, testId, callback, className = 'cl-button') {
  const control = element(ctx, parent, 'button', className, title, testId);
  control.type = 'button';
  control.addEventListener('click', () => {
    if (ctx.disposed) return;
    Promise.resolve().then(() => callback?.()).catch(error => showError(ctx, error));
  });
  return control;
}

function safeSource(path) {
  if (typeof path !== 'string' || /[\\:<>`\[\]|?%\u0000-\u001f\u007f]/u.test(path)) return false;
  const [base, ...anchors] = path.split('#');
  return anchors.length <= 1 && !base.split('/').some(part => !part || part === '.' || part === '..')
    && /^(?:ROADMAP\.md|learning\/.+\.md|full-stack1\/course\/.+\.md|full-stack\/.+\.md)$/.test(base)
    && (!anchors.length || /^[\p{L}\p{N} ._:()/\-]+$/u.test(anchors[0]));
}

function sourceLink(ctx, parent, path, title, testId) {
  const link = element(ctx, parent, 'a', 'cl-link internal-link', title, testId);
  link.href = path;
  link.dataset.href = path;
  if (ctx.onOpenSource) link.addEventListener('click', event => {
    event.preventDefault();
    if (!ctx.disposed) Promise.resolve().then(() => ctx.onOpenSource(path)).catch(error => showError(ctx, error));
  });
  return link;
}

function validateRegistry(entries, overviews) {
  if (!Array.isArray(entries) || overviews?.schemaVersion !== 1 || !Array.isArray(overviews.courses)) {
    throw new Error('Курсийн танилцуулгын бүтэц танигдсангүй.');
  }
  const keys = new Set(entries.map(entry => `${entry.shelf}:${entry.course}`));
  const seen = new Set();
  for (const course of overviews.courses) {
    if (course.key !== `${course.shelf}:${course.course}` || !keys.has(course.key) || seen.has(course.key)) {
      throw new Error('Курсийн танилцуулгын ID зөрсөн эсвэл давхардсан.');
    }
    seen.add(course.key);
    if (['title', 'audience', 'prerequisite', 'route'].some(key => typeof course[key] !== 'string' || !course[key].trim())
      || !Array.isArray(course.outcomes) || !course.outcomes.length || course.outcomes.length > 3
      || course.outcomes.some(value => typeof value !== 'string' || !value.trim())
      || !Array.isArray(course.sourceRefs) || !course.sourceRefs.length || course.sourceRefs.some(path => !safeSource(path))) {
      throw new Error('Курсийн танилцуулгын текст эсвэл эхийн зам буруу байна.');
    }
  }
  if (seen.size !== keys.size) throw new Error('Зарим курсийн танилцуулга дутуу байна.');
}

function personalRecord(ctx, id) {
  if (ctx.core?.getEntry) return ctx.core.getEntry(ctx.state, id, ctx.entries);
  return ctx.state.entries[id] || { heading:'', note:'', question:'', nextStep:'', saved:false, updatedAt:null };
}

function validateReading(ctx) {
  if (ctx.core?.validateState) { ctx.core.validateState(ctx.state, ctx.entries); return; }
  const state = ctx.state;
  const ids = new Set(ctx.entries.map(entry => entry.id));
  if (state?.schemaVersion !== 1 || !state.entries || typeof state.entries !== 'object' || Array.isArray(state.entries)
    || (state.activeId !== null && !ids.has(state.activeId))) throw new Error('Унших бүртгэлийн бүтэц буруу байна.');
  for (const [id, value] of Object.entries(state.entries)) {
    if (!ids.has(id) || !value || PERSONAL_FIELDS.some(key => typeof value[key] !== 'string') || typeof value.saved !== 'boolean') {
      throw new Error('Унших бүртгэлийн хичээл эсвэл тэмдэглэл буруу байна.');
    }
  }
}

function context(options, kind, reading = false) {
  const {container} = options;
  if (!container?.ownerDocument) throw new Error('Номын сангийн харагдацын байрлал олдсонгүй.');
  const ctx = {...options,document:container.ownerDocument,disposed:false};
  ctx.root = element(ctx, container, 'section', `cl-discovery ${kind}`);
  ctx.notice = element(ctx, ctx.root, 'div', 'cl-notice', '', `${kind}-notice`);
  ctx.notice.setAttribute('aria-live', 'polite');
  try {
    validateRegistry(ctx.entries, ctx.overviews);
    if (reading) validateReading(ctx);
  } catch (error) { showError(ctx,error); ctx.invalid = true; }
  return ctx;
}

function lifecycle(ctx) {
  return {dispose:() => {ctx.disposed = true;ctx.root.remove();}};
}

function courseEntries(ctx, course) {
  return ctx.entries.filter(entry => entry.shelf === course.shelf && entry.course === course.course)
    .toSorted((a,b) => a.order - b.order || a.id.localeCompare(b.id));
}

function courseName(ctx, entry) {
  return ctx.overviews.courses.find(course => course.key === `${entry.shelf}:${entry.course}`)?.title || entry.courseTitle;
}

function welcomeResume(ctx) {
  const entry = ctx.entries.find(item => item.id === ctx.state.activeId);
  if (!entry) return;
  const record = personalRecord(ctx, entry.id);
  const area = element(ctx, ctx.root, 'div', 'cl-welcome-resume');
  element(ctx, area, 'h2', '', 'Уншсанаа үргэлжлүүлэх');
  element(ctx, area, 'p', 'cl-current-title', entry.title);
  if (record.heading) element(ctx, area, 'p', 'cl-muted', `Хадгалсан хэсэг: ${record.heading}`);
  if (record.nextStep) element(ctx, area, 'p', 'cl-reading-next', `Дараа: ${record.nextStep}`);
  if (record.question) element(ctx, area, 'p', 'cl-reading-question', `Тодруулах: ${record.question}`);
  action(ctx, area, 'Үргэлжлүүлэх →', 'welcome-resume', () => ctx.onOpenReader?.(entry.id), 'cl-button cl-primary');
}

function renderWelcome(options) {
  const ctx = context(options,'cl-welcome',true);
  if (ctx.invalid) return lifecycle(ctx);
  welcomeResume(ctx);
  const returning = !!ctx.state.activeId;
  const area = element(ctx, ctx.root, returning ? 'details' : 'div', 'cl-start-choices');
  element(ctx, area, returning ? 'summary' : 'h2', '', returning ? 'Өөр чиглэлээр эхлэх' : 'Эндээс эхлэх');
  element(ctx, area, 'p', 'cl-muted', 'Өөрт хэрэгтэй чиглэлээ сонгож, эхлэх нөхцөл ба унших дарааллыг нь харна.');
  for (const key of START_COURSES) {
    const course = ctx.overviews.courses.find(item => item.key === key);
    if (!course) continue;
    const row = element(ctx, area, 'div', 'cl-start-row');
    row.dataset.startCourse = key;
    action(ctx, row, course.title, `welcome-course-${key.replace(':','-')}`, () => ctx.onOpenCourse?.(key), 'cl-button cl-text-button');
    element(ctx, row, 'p', 'cl-muted', course.audience);
  }
  return lifecycle(ctx);
}

function renderCourseList(ctx) {
  ctx.body.replaceChildren();
  element(ctx, ctx.body, 'h2', '', 'Курсаа сонгох');
  if (!ctx.overviews.courses.length) element(ctx, ctx.body, 'p', 'cl-muted', 'Курс хараахан нэмээгүй байна.');
  const shelves = [...new Set(ctx.overviews.courses.map(course => course.shelf))];
  for (const shelf of shelves) {
    const section = element(ctx, ctx.body, 'section', 'cl-course-shelf');
    element(ctx, section, 'h3', '', ctx.entries.find(entry => entry.shelf === shelf)?.shelfTitle || shelf);
    const list = element(ctx, section, 'div', 'cl-course-list');
    for (const course of ctx.overviews.courses.filter(item => item.shelf === shelf)) {
      const row = element(ctx, list, 'div', 'cl-course-row');
      const control = action(ctx, row, `${course.course} · ${course.title}`, `course-${course.key.replace(':','-')}`, () => {
        showCourse(ctx,course.key);
        return ctx.onOpenCourse?.(course.key);
      }, 'cl-button cl-text-button');
      control.dataset.courseKey = course.key;
      element(ctx, row, 'span', 'cl-muted', `${courseEntries(ctx,course).length} хичээл`);
    }
  }
}

function detailText(ctx, parent, title, text) {
  const area = element(ctx,parent,'div','cl-course-description');
  element(ctx,area,'h3','',title);
  element(ctx,area,'p','',text);
}

function courseSources(ctx, area, course) {
  const sources = element(ctx,area,'details','cl-course-sources');
  element(ctx,sources,'summary','','Төлөвлөгөө ба эх материал');
  const list = element(ctx,sources,'ul','');
  course.sourceRefs.forEach((path,index) => sourceLink(ctx,element(ctx,list,'li',''),path,path,`course-source-${index}`));
}

function showCourse(ctx, key) {
  if (ctx.disposed || ctx.invalid) return false;
  const course = ctx.overviews.courses.find(item => item.key === key);
  if (!course) {showError(ctx,new Error('Курс олдсонгүй. Каталогийн танилцуулгыг шалгана уу.'));return false;}
  ctx.notice.textContent = '';
  ctx.notice.setAttribute('role','status');
  ctx.body.replaceChildren();
  const area = element(ctx,ctx.body,'article','cl-course-detail',undefined,'course-detail');
  action(ctx,area,'← Бүх курс','course-back',() => {renderCourseList(ctx);return ctx.onOpenCourse?.(null);},'cl-button cl-text-button');
  element(ctx,area,'p','cl-eyebrow',ctx.entries.find(entry => entry.shelf === course.shelf)?.shelfTitle);
  element(ctx,area,'h2','',`${course.course} · ${course.title}`);
  detailText(ctx,area,'Хэнд зориулсан бэ?',course.audience);
  const outcomes = element(ctx,area,'div','cl-course-description');
  element(ctx,outcomes,'h3','','Юуг судалж, дадлага хийх вэ?');
  const list = element(ctx,outcomes,'ul','');
  for (const outcome of course.outcomes) element(ctx,list,'li','',outcome);
  detailText(ctx,area,'Өмнө мэдэх зүйл',course.prerequisite);
  detailText(ctx,area,'Хэрхэн унших вэ?',course.route);
  const route = element(ctx,area,'section','cl-course-route');
  element(ctx,route,'h3','','Унших дараалал');
  const ordered = element(ctx,route,'ol','');
  for (const entry of courseEntries(ctx,course)) {
    const row = element(ctx,ordered,'li','cl-course-lesson');
    const control = action(ctx,row,entry.title,`course-read-${entry.id}`,() => ctx.onOpenReader?.(entry.id),'cl-button cl-text-button');
    control.dataset.readingEntry = entry.id;
  }
  courseSources(ctx,area,course);
  return true;
}

function renderCourses(options) {
  const ctx = context(options,'cl-courses');
  const controller = {...lifecycle(ctx),showCourse:key=>showCourse(ctx,key)};
  if (ctx.invalid) return controller;
  ctx.body = element(ctx,ctx.root,'div','cl-courses-body');
  if (ctx.initialCourseKey) showCourse(ctx,ctx.initialCourseKey);
  else renderCourseList(ctx);
  return controller;
}

function deskHeading(ctx, area, entry, record, prefix) {
  action(ctx,area,entry.title,`desk-${prefix}-${entry.id}`,() => ctx.onOpenReader?.(entry.id),'cl-button cl-text-button');
  if (record.heading) element(ctx,area,'p','cl-muted',`Хадгалсан хэсэг: ${record.heading}`);
}

function savedLessons(ctx) {
  const area = element(ctx,ctx.root,'section','cl-desk-saved');
  element(ctx,area,'h2','','Дараа унших');
  const saved = ctx.entries.filter(entry => personalRecord(ctx,entry.id).saved);
  if (!saved.length) element(ctx,area,'p','cl-muted','Дараа уншихаар хадгалсан хичээл алга. Унших хуудсан дээрээс хадгалж болно.');
  for (const entry of saved) {
    const row = element(ctx,area,'div','cl-desk-row');
    row.dataset.savedEntry = entry.id;
    row.dataset.deskEntry = entry.id;
    deskHeading(ctx,row,entry,personalRecord(ctx,entry.id),'saved');
  }
}

function noteRecords(ctx) {
  const area = element(ctx,ctx.root,'section','cl-desk-notes');
  element(ctx,area,'h2','','Миний тэмдэглэл ба асуулт');
  const items = ctx.entries.filter(entry => {
    const record = personalRecord(ctx,entry.id);
    return [record.note,record.question,record.nextStep].some(text => text.trim());
  }).toSorted((a,b) => (personalRecord(ctx,b.id).updatedAt || '').localeCompare(personalRecord(ctx,a.id).updatedAt || '') || a.order-b.order);
  if (!items.length) element(ctx,area,'p','cl-muted','Хадгалсан тэмдэглэл, асуулт хараахан алга. Унших хуудсан дээр өөрийн үгээр тэмдэглэнэ.');
  for (const entry of items) {
    const record = personalRecord(ctx,entry.id);
    const row = element(ctx,area,'article','cl-desk-note');
    row.dataset.noteEntry = entry.id;
    row.dataset.deskEntry = entry.id;
    deskHeading(ctx,row,entry,record,'note');
    for (const [key,title] of [['note','Миний ойлголт'],['question','Үлдсэн асуулт'],['nextStep','Дараагийн алхам']]) {
      if (record[key].trim()) detailText(ctx,row,title,record[key]);
    }
    const key = `${entry.shelf}:${entry.course}`;
    action(ctx,row,courseName(ctx,entry),`desk-course-${key.replace(':','-')}`,() => ctx.onOpenCourse?.(key),'cl-button cl-text-button');
    if (record.updatedAt) element(ctx,row,'p','cl-muted',`Хадгалсан: ${record.updatedAt}`);
  }
}

function renderDesk(options) {
  const ctx = context(options,'cl-desk',true);
  if (ctx.invalid) return lifecycle(ctx);
  element(ctx,ctx.root,'p','cl-muted','Таны хадгалсан хичээл, хувийн тэмдэглэл. Эдгээр нь чадварын баталгааг автоматаар өөрчлөхгүй.');
  savedLessons(ctx);
  noteRecords(ctx);
  return lifecycle(ctx);
}

module.exports = {renderWelcome,renderCourses,renderDesk};

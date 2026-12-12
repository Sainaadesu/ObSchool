'use strict';

// Obsidian is injected. Only the vault adapter below can write learner records.
const PAGE_SIZE = 20;
const FIXTURE_PATH = 'Library/System/fixtures/PROGRESS.md';
const CATALOG_PATH = 'Library/Хичээлийн каталог.md';

function node(ctx, parent, tag, className, text, testId) {
  const value = ctx.document.createElement(tag);
  if (className) value.className = className;
  if (text !== undefined) value.textContent = String(text);
  if (testId) value.dataset.testid = testId;
  parent.appendChild(value);
  return value;
}

function announce(ctx, message, level = 'info') {
  if (ctx.disposed) return;
  ctx.notice.textContent = message;
  ctx.notice.dataset.level = level;
  ctx.notice.setAttribute('role', level === 'error' ? 'alert' : 'status');
}

function errorText(error) {
  return error instanceof Error ? error.message : String(error);
}

function label(ctx, status) {
  return ctx.data.STATUS_LABELS[status] || status;
}

function updateToday(ctx) {
  if (!ctx.fixedToday) ctx.today = ctx.data.localToday(new Date());
}

function button(ctx, parent, text, testId, action, write = false) {
  const value = node(ctx, parent, 'button', 'cl-button', text, testId);
  value.type = 'button';
  if (write) value.dataset.write = 'true';
  value.addEventListener('click', () => {
    if (ctx.disposed || (write && ctx.busy)) return;
    Promise.resolve().then(action).catch(error => announce(ctx, errorText(error), 'error'));
  });
  return value;
}

function safeLink(ctx, path) {
  const [base, ...anchors] = path.split('#');
  ctx.data.sourcePath(base);
  if (anchors.length > 1 || (anchors.length && !/^[\p{L}\p{N} ._:()/\-]+$/u.test(anchors[0]))) {
    throw new Error('Хичээлийн хэсгийн холбоос буруу байна.');
  }
  return path;
}

function link(ctx, parent, path, text, testId, known = false) {
  if (!known) safeLink(ctx, path);
  const value = node(ctx, parent, 'a', 'cl-link internal-link', text, testId);
  value.href = '#';
  value.dataset.href = path;
  value.addEventListener('click', async event => {
    event.preventDefault();
    if (ctx.disposed) return;
    try { await ctx.app.workspace.openLinkText(path, '', !!(event.ctrlKey || event.metaKey)); }
    catch (error) { announce(ctx, errorText(error), 'error'); }
  });
  return value;
}

function field(ctx, parent, text, testId, type = 'text', initial = '') {
  const wrapper = node(ctx, parent, 'label', 'cl-field');
  node(ctx, wrapper, 'span', 'cl-field-label', text);
  const input = node(ctx, wrapper, type === 'textarea' ? 'textarea' : 'input', 'cl-input', undefined, testId);
  if (type !== 'textarea') input.type = type;
  input.value = initial;
  if (['text', 'textarea'].includes(type)) input.maxLength = 4000;
  return input;
}

function select(ctx, parent, text, testId, options, initial = '') {
  const wrapper = node(ctx, parent, 'label', 'cl-field');
  node(ctx, wrapper, 'span', 'cl-field-label', text);
  const input = node(ctx, wrapper, 'select', 'cl-input', undefined, testId);
  for (const [value, name] of options) {
    const option = node(ctx, input, 'option', '', name);
    option.value = value;
  }
  input.value = initial;
  return input;
}

function form(ctx, parent, title, testId, action) {
  const value = node(ctx, parent, 'form', 'cl-form', undefined, testId);
  value.dataset.entryId = ctx.state.activeId;
  value.dataset.formKind = testId;
  value.noValidate = true;
  node(ctx, value, 'h3', '', title);
  const dirty = () => { ctx.dirty = true; value.dataset.dirty = 'true'; };
  value.addEventListener('input', dirty);
  value.addEventListener('change', dirty);
  value.addEventListener('submit', event => {
    event.preventDefault();
    if (ctx.busy || ctx.disposed) return;
    Promise.resolve().then(action).catch(error => announce(ctx, errorText(error), 'error'));
  });
  return value;
}

function draftKey(entryId, formKind) {
  return `${entryId}:${formKind}`;
}

function captureDrafts(ctx) {
  const current = [...ctx.container.querySelectorAll('form[data-dirty="true"]')].map(value => {
    const values = Object.fromEntries([...value.querySelectorAll('input,textarea,select')].map(input => [input.dataset.testid, input.value]));
    return [draftKey(value.dataset.entryId, value.dataset.formKind), { values, baseline:value.courseBaseline }];
  });
  ctx.drafts = new Map([...ctx.drafts, ...current]);
}

function forgetDraft(ctx, value) {
  if (!value) return;
  value.dataset.dirty = 'false';
  const key = draftKey(value.dataset.entryId, value.dataset.formKind);
  ctx.drafts = new Map([...ctx.drafts].filter(([stored]) => stored !== key));
}

function restoreDrafts(ctx) {
  for (const value of ctx.container.querySelectorAll('form[data-form-kind]')) {
    const draft = ctx.drafts.get(draftKey(value.dataset.entryId, value.dataset.formKind));
    if (!draft) continue;
    for (const input of value.querySelectorAll('input,textarea,select')) input.value = draft.values[input.dataset.testid];
    value.dataset.dirty = 'true';
    ctx.dirty = true;
    node(ctx, value, 'p', 'cl-draft-note', 'Хадгалаагүй бичвэр · энэ хуудсыг хаахаас өмнө хадгална уу.');
  }
}

function clearDraftButton(ctx, value, testId) {
  button(ctx, value, 'Бичвэр цэвэрлэх', testId, () => { forgetDraft(ctx, value); render(ctx); });
}

function submit(ctx, parent, text, testId) {
  const value = node(ctx, parent, 'button', 'cl-button cl-primary', text, testId);
  value.type = 'submit';
  value.dataset.write = 'true';
  return value;
}

function setBusy(ctx, busy) {
  ctx.busy = busy;
  ctx.container.setAttribute('aria-busy', String(busy));
  for (const control of ctx.container.querySelectorAll('[data-write]')) control.disabled = busy;
}

function progressFile(ctx) {
  const file = ctx.app.vault.getAbstractFileByPath(ctx.progressPath);
  if (!file || file.path !== ctx.progressPath) throw new Error('PROGRESS.md файл олдсонгүй. Хадгалаагүй.');
  return file;
}

async function project(ctx, entryId, state) {
  if (ctx.qa || !entryId) return '';
  try {
    const entry = ctx.entries.find(item => item.id === entryId);
    if (!/^Library\/Catalog\/[A-Za-z0-9_-]+\.md$/.test(entry.catalogPath)) throw new Error('Каталогийн зам буруу.');
    const file = ctx.app.vault.getAbstractFileByPath(entry.catalogPath);
    if (!file) throw new Error('Каталогийн файл олдсонгүй.');
    const values = ctx.data.projection(state, entry, ctx.core, ctx.entries);
    await ctx.app.fileManager.processFrontMatter(file, frontmatter => {
      // Obsidian's API requires editing its supplied frontmatter object.
      for (const [key, value] of Object.entries(values)) if (frontmatter[key] !== value) frontmatter[key] = value;
    });
    return '';
  } catch (error) {
    return `Ахиц PROGRESS.md-д хадгалагдсан. Каталог шинэчлэгдсэнгүй: ${errorText(error)}`;
  }
}

async function write(ctx, transition, entryId, message, transform, savedForm) {
  if (ctx.busy || ctx.disposed) return;
  updateToday(ctx);
  ctx.loadVersion++;
  setBusy(ctx, true);
  try {
    const file = progressFile(ctx);
    let nextState;
    await ctx.app.vault.process(file, current => {
      const previous = ctx.core.parseDocument(current, ctx.entries);
      nextState = transition ? transition(previous) : previous;
      const serialized = transition ? ctx.core.serializeDocument(current, nextState, ctx.entries) : current;
      return transform ? transform(serialized) : serialized;
    });
    let warning = await project(ctx, entryId, nextState);
    let latest = nextState;
    try {
      latest = ctx.core.parseDocument(await ctx.app.vault.read(file), ctx.entries);
      if (JSON.stringify(latest) !== JSON.stringify(nextState)) {
        warning = `${warning} Өөр цонхны шинэ өөрчлөлтийг давхар уншлаа. Каталогийн төлөвийг шинэчилнэ үү.`.trim();
      }
    } catch (error) { warning = `${warning} Ахиц хадгалагдсан. Дахин уншиж чадсангүй: ${errorText(error)}`.trim(); }
    if (ctx.disposed) return;
    ctx.loadVersion++;
    ctx.state = latest;
    forgetDraft(ctx, savedForm);
    render(ctx);
    announce(ctx, warning || message, warning ? 'warning' : 'success');
  } catch (error) {
    announce(ctx, errorText(error), 'error');
  } finally {
    setBusy(ctx, false);
  }
}

async function repairCatalog(ctx) {
  if (ctx.qa) { announce(ctx, 'Туршилтын үед үндсэн каталогийг өөрчлөхгүй.'); return; }
  if (ctx.busy || ctx.disposed) return;
  ctx.loadVersion++;
  setBusy(ctx, true);
  try {
    const state = ctx.core.parseDocument(await ctx.app.vault.read(progressFile(ctx)), ctx.entries);
    const failures = [];
    for (const entry of ctx.entries) {
      const warning = await project(ctx, entry.id, state);
      if (warning) failures.push(entry.id);
    }
    const latest = ctx.core.parseDocument(await ctx.app.vault.read(progressFile(ctx)), ctx.entries);
    ctx.state = latest;
    ctx.loadVersion++;
    render(ctx);
    if (JSON.stringify(state) !== JSON.stringify(latest)) {
      announce(ctx, 'Шинэчлэх зуур ахиц өөрчлөгдсөн. Каталогийн төлөвийг дахин шинэчилнэ үү.', 'warning');
    } else if (failures.length) {
      announce(ctx, `${ctx.entries.length - failures.length} / ${ctx.entries.length} шинэчлэгдсэн. Шинэчлэгдсэнгүй: ${failures.slice(0, 5).join(', ')}. Дахин оролдоно уу.`, 'warning');
    } else announce(ctx, `${ctx.entries.length} хичээлийн каталогийн төлөв шинэчлэгдлээ.`, 'success');
  } catch (error) { announce(ctx, errorText(error), 'error'); }
  finally { setBusy(ctx, false); }
}

function metric(ctx, parent, title, value, testId, note) {
  const item = node(ctx, parent, 'div', 'cl-metric');
  node(ctx, item, 'span', 'cl-metric-label', title);
  node(ctx, item, 'strong', 'cl-metric-value', value, testId);
  if (note) node(ctx, item, 'span', 'cl-muted', note);
}

function renderMetrics(ctx, summary) {
  const metrics = node(ctx, ctx.container, 'section', 'cl-metrics');
  metrics.setAttribute('aria-label', 'Миний ахиц');
  metric(ctx, metrics, 'Бэлэн материал', summary.materialReadyCount, 'metric-ready', `${summary.totalCount} хичээл, лавлах дотроос`);
  metric(ctx, metrics, 'Эхэлсэн', summary.totalCount - summary.statusCounts.not_started, 'metric-started', 'Суралцах төлөвөө бүртгэсэн хичээл');
  metric(ctx, metrics, 'Өөрөө хийж баталсан', summary.masteredCount, 'metric-mastered', 'Бие даасан ба хугацааны дараах баталгаа');
  metric(ctx, metrics, 'Энэ долоо хоног', summary.weekMinutes, 'metric-week-minutes', 'Бүртгэсэн минут');
  metric(ctx, metrics, 'Нийт хугацаа', summary.totalMinutes, 'metric-total-minutes', 'Бүртгэсэн минут');
  metric(ctx, metrics, 'Өнөөдөр давтах', summary.dueCount, 'metric-due', 'Өнөөдөр болон хугацаа хэтэрсэн');
}

function renderCurrent(ctx, parent) {
  const area = node(ctx, parent, 'section', 'cl-current');
  node(ctx, area, 'div', 'cl-eyebrow', 'Үргэлжлүүлэх');
  const entry = ctx.entries.find(item => item.id === ctx.state.activeId);
  if (!entry) { node(ctx, area, 'p', '', 'Каталогт хичээл алга.'); return; }
  node(ctx, area, 'h2', '', entry.title, 'current-title');
  const record = ctx.core.getRecord(ctx.state, entry.id, ctx.entries);
  node(ctx, area, 'p', 'cl-muted', `${entry.courseTitle || entry.course} · ${label(ctx, record.status)}`);
  const links = node(ctx, area, 'div', 'cl-actions');
  link(ctx, links, entry.path, 'Хичээлээ нээх →', 'current-source');
  if (entry.sessions) link(ctx, links, entry.sessions, 'Суулт, жижиг ажил', 'current-sessions');
  if (entry.checkpoint) link(ctx, links, entry.checkpoint, 'Батлах шалгуур', 'current-checkpoint');
  node(ctx, area, 'p', 'cl-next-step', entry.sessions
    ? 'Суултаа нээгээд дараагийн нэг жижиг ажлыг сонгоно.'
    : 'Хичээлээ нээгээд нэг жижиг хэсэг, дадлагаас үргэлжлүүлнэ.');
  if (record.notes) node(ctx, area, 'p', 'cl-current-notes', record.notes);
}

function selectEntry(ctx, entryId) {
  return write(ctx, state => ctx.core.setActive(state, entryId, ctx.entries), null, 'Үргэлжлүүлэх хичээл сонгогдлоо.');
}

function renderReviews(ctx, parent) {
  const area = node(ctx, parent, 'section', 'cl-reviews', undefined, 'reviews');
  node(ctx, area, 'h2', '', 'Давтлага');
  const due = ctx.core.dueRecords(ctx.state, ctx.entries, ctx.today);
  if (!due.length) { node(ctx, area, 'p', 'cl-muted', 'Давтах өдөр болсон хичээл алга.'); return; }
  const list = node(ctx, area, 'ul', 'cl-review-list');
  for (const { entry, record } of due) {
    const item = node(ctx, list, 'li', 'cl-review-item');
    button(ctx, item, entry.title, `review-${entry.id}`, () => selectEntry(ctx, entry.id), true);
    node(ctx, item, 'span', 'cl-muted', record.reviewDate);
  }
  node(ctx, area, 'p', 'cl-muted', 'Давтсаны дараа төлөв, нотолгоо, дараагийн давтах өдрөө шинэчилнэ.');
}

function renderCatalogRows(ctx) {
  ctx.catalogResults.replaceChildren();
  const matches = ctx.data.filterEntries(ctx.entries, ctx.state, ctx.filters);
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  ctx.page = Math.min(ctx.page, pages - 1);
  if (!matches.length) node(ctx, ctx.catalogResults, 'p', 'cl-muted', 'Тохирох хичээл олдсонгүй.');
  else {
    const table = node(ctx, ctx.catalogResults, 'table', 'cl-table');
    const header = node(ctx, node(ctx, table, 'thead'), 'tr');
    for (const text of ['Хичээл', 'Курс / сэдэв', 'Миний төлөв', 'Материал', '']) node(ctx, header, 'th', '', text);
    const body = node(ctx, table, 'tbody');
    for (const entry of matches.slice(ctx.page * PAGE_SIZE, (ctx.page + 1) * PAGE_SIZE)) renderCatalogRow(ctx, body, entry);
  }
  ctx.catalogPage.textContent = `${matches.length} хичээл · ${ctx.page + 1} / ${pages}`;
  ctx.catalogPrevious.disabled = ctx.page === 0;
  ctx.catalogNext.disabled = ctx.page + 1 === pages;
}

function renderCatalogRow(ctx, body, entry) {
  const row = node(ctx, body, 'tr');
  row.dataset.entryRow = entry.id;
  link(ctx, node(ctx, row, 'td'), entry.path, entry.title, `source-${entry.id}`);
  node(ctx, row, 'td', 'cl-muted', `${entry.course} · ${(entry.topics || []).join(', ')}`);
  node(ctx, row, 'td', '', label(ctx, ctx.state.records[entry.id]?.status || 'not_started'));
  node(ctx, row, 'td', 'cl-muted', entry.materialStatus === 'material_ready' ? 'Бэлэн' : 'Лавлах');
  button(ctx, node(ctx, row, 'td'), ctx.state.activeId === entry.id ? 'Сонгосон' : 'Сонгох', `select-${entry.id}`, () => selectEntry(ctx, entry.id), true);
}

function filterInput(ctx, parent, key, title, values) {
  const options = [['', 'Бүгд'], ...values];
  const control = select(ctx, parent, title, `filter-${key}`, options, ctx.filters[key]);
  ctx.filterControls[key] = control;
  control.addEventListener('change', () => {
    ctx.filters = { ...ctx.filters, [key]: control.value };
    ctx.page = 0;
    renderCatalogRows(ctx);
  });
}

function renderCatalog(ctx) {
  const area = node(ctx, ctx.container, 'section', 'cl-catalog');
  const heading = node(ctx, area, 'div', 'cl-section-heading');
  node(ctx, heading, 'h2', '', 'Хичээл сонгох');
  link(ctx, heading, CATALOG_PATH, 'Хүснэгт · карт · Kanban ↗', 'open-catalog', true);
  const filters = node(ctx, area, 'div', 'cl-filters');
  ctx.filterControls = {};
  const search = field(ctx, filters, 'Нэр, түлхүүр үгээр', 'filter-search', 'search', ctx.filters.search);
  ctx.filterControls.search = search;
  search.addEventListener('input', () => { ctx.filters = { ...ctx.filters, search:search.value }; ctx.page = 0; renderCatalogRows(ctx); });
  const topics = [...new Set(ctx.entries.flatMap(entry => entry.topics || []))].sort();
  const courses = [...new Set(ctx.entries.map(entry => entry.course))].sort();
  filterInput(ctx, filters, 'topic', 'Сэдэв', topics.map(value => [value, value]));
  filterInput(ctx, filters, 'course', 'Курс', courses.map(value => [value, value]));
  filterInput(ctx, filters, 'status', 'Миний төлөв', ctx.core.STATUSES.map(value => [value, label(ctx, value)]));
  button(ctx, filters, 'Цэвэрлэх', 'filter-reset', () => {
    ctx.filters = { search:'', topic:'', course:'', status:'' };
    ctx.page = 0;
    for (const control of Object.values(ctx.filterControls)) control.value = '';
    renderCatalogRows(ctx);
  });
  ctx.catalogResults = node(ctx, area, 'div', 'cl-table-wrap', undefined, 'catalog-results');
  const paging = node(ctx, area, 'div', 'cl-pagination');
  ctx.catalogPrevious = button(ctx, paging, '← Өмнөх', 'catalog-prev', () => { ctx.page--; renderCatalogRows(ctx); });
  ctx.catalogPage = node(ctx, paging, 'span', 'cl-muted', '', 'catalog-page');
  ctx.catalogNext = button(ctx, paging, 'Дараах →', 'catalog-next', () => { ctx.page++; renderCatalogRows(ctx); });
  renderCatalogRows(ctx);
}

function pastDate(value, ctx) {
  updateToday(ctx);
  if (value && value > ctx.today) throw new Error('Хийсэн өдрийг ирээдүйд тавьж болохгүй.');
}

function updateDraft(ctx, state, entryId, baseline, values) {
  const latest = ctx.core.getRecord(state, entryId, ctx.entries);
  const changed = Object.entries(values).filter(([key, value]) => value !== baseline[key]);
  if (changed.some(([key, value]) => latest[key] !== baseline[key] && latest[key] !== value)) {
    throw new Error('Энэ хичээлийн бүртгэл өөр цонхонд өөрчлөгдсөн. Шинэчлээд дахин хадгална уу.');
  }
  return ctx.core.updateRecord(state, entryId, Object.fromEntries(changed), ctx.entries);
}

function renderRecordForm(ctx, parent, entry) {
  const draft = ctx.drafts.get(draftKey(entry.id, 'record-form'));
  const record = draft?.baseline || ctx.core.getRecord(ctx.state, entry.id, ctx.entries);
  const inputs = {};
  const value = form(ctx, parent, 'Төлөв, давтлага', 'record-form', () => {
    pastDate(inputs.date.value, ctx);
    const patch = { status:inputs.status.value, lastStudied:inputs.date.value || null,
      reviewDate:inputs.review.value || null, evidence:inputs.evidence.value, help:inputs.help.value, notes:inputs.notes.value };
    return write(ctx, state => updateDraft(ctx, state, entry.id, record, patch), entry.id, 'Төлөв, давтлага хадгалагдлаа.', undefined, value);
  });
  value.courseBaseline = record;
  inputs.status = select(ctx, value, 'Миний төлөв', 'record-status', ctx.core.STATUSES.map(status => [status, label(ctx, status)]), record.status);
  inputs.date = field(ctx, value, 'Сүүлд үзсэн / хийсэн өдөр (байвал)', 'record-date', 'date', record.lastStudied || '');
  inputs.date.max = ctx.today;
  inputs.review = field(ctx, value, 'Дахин давтах өдөр', 'record-review', 'date', record.reviewDate || '');
  inputs.evidence = field(ctx, value, 'Нотолгоо — өөрийн ажил, тайлбарын файл', 'record-evidence', 'textarea', record.evidence);
  inputs.help = field(ctx, value, 'Авсан тусламж', 'record-help', 'textarea', record.help);
  inputs.notes = field(ctx, value, 'Тэмдэглэл / дараагийн жижиг ажил', 'record-notes', 'textarea', record.notes);
  node(ctx, value, 'p', 'cl-muted', 'Бие даасан болон хугацааны дараах баталгаанд бодит нотолгоо заавал оруулна.');
  submit(ctx, value, 'Төлөв хадгалах', 'record-save');
  clearDraftButton(ctx, value, 'record-clear');
}

function renderSessionForm(ctx, parent, entry) {
  const inputs = {};
  const value = form(ctx, parent, 'Суралцсан цаг', 'session-form', () => {
    pastDate(inputs.date.value, ctx);
    const session = { id:`session-${ctx.document.defaultView.crypto.randomUUID()}`, entryId:entry.id,
      date:inputs.date.value, minutes:Number(inputs.minutes.value), notes:inputs.notes.value,
      help:inputs.help.value, evidence:inputs.evidence.value };
    return write(ctx, state => ctx.core.addSession(state, session, ctx.entries), entry.id, 'Суралцсан хугацаа бүртгэгдлээ.', undefined, value);
  });
  inputs.date = field(ctx, value, 'Суралцсан өдөр', 'session-date', 'date', ctx.today);
  inputs.date.max = ctx.today;
  inputs.minutes = field(ctx, value, 'Минут (1–600)', 'session-minutes', 'number');
  inputs.minutes.min = '1'; inputs.minutes.max = '600'; inputs.minutes.step = '1';
  inputs.notes = field(ctx, value, 'Юу хийсэн бэ?', 'session-notes', 'textarea');
  inputs.help = field(ctx, value, 'Авсан тусламж', 'session-help', 'textarea');
  inputs.evidence = field(ctx, value, 'Ажлын файл / үр дүн (байвал)', 'session-evidence', 'textarea');
  node(ctx, value, 'p', 'cl-muted', 'Цаг бүртгэхэд хичээлийн төлөв автоматаар өөрчлөгдөхгүй.');
  submit(ctx, value, 'Цаг бүртгэх', 'session-save');
  clearDraftButton(ctx, value, 'session-clear');
}

function renderTaskForm(ctx, parent, entry) {
  const inputs = {};
  const value = form(ctx, parent, 'Дараагийн ажил', 'task-form', () => {
    const line = ctx.data.taskLine(entry, inputs.title.value, inputs.due.value, inputs.recurrence.value, ctx.core, ctx.entries);
    return write(ctx, null, null, 'Ажил нэмэгдлээ. Доорх ажлын жагсаалтаас тэмдэглэнэ.', markdown => ctx.data.appendTask(markdown, line), value);
  });
  inputs.title = field(ctx, value, 'Нэг жижиг ажил', 'task-title', 'textarea');
  inputs.due = field(ctx, value, 'Дуусгах өдөр (байвал)', 'task-due', 'date');
  inputs.recurrence = select(ctx, value, 'Давтах давтамж', 'task-recurrence', [
    ['', 'Давтахгүй'], ['every day', 'Өдөр бүр'], ['every week', 'Долоо хоног бүр'], ['every month', 'Сар бүр'],
  ]);
  node(ctx, value, 'p', 'cl-muted', 'Давтагдах ажилд эхний дуусгах өдрийг заана. Ажил тэмдэглэх нь чадварын баталгаа болохгүй.');
  submit(ctx, value, 'Ажил нэмэх', 'task-save');
  clearDraftButton(ctx, value, 'task-clear');
}

function renderForms(ctx) {
  const entry = ctx.entries.find(item => item.id === ctx.state.activeId);
  if (!entry) return;
  const editor = node(ctx, ctx.container, 'details', 'cl-entry-editor', undefined, 'entry-editor');
  editor.open = ctx.editorOpen;
  node(ctx, editor, 'summary', 'cl-editor-summary', `${entry.id} · Ахиц, цаг, ажил бүртгэх`);
  const area = node(ctx, editor, 'section', 'cl-records');
  node(ctx, area, 'h2', 'cl-records-title', `${entry.id} · Бүртгэх`);
  renderRecordForm(ctx, area, entry);
  renderSessionForm(ctx, area, entry);
  renderTaskForm(ctx, area, entry);
}

function renderHistory(ctx) {
  const area = node(ctx, ctx.container, 'section', 'cl-history');
  node(ctx, area, 'h2', '', 'Сүүлийн 7 өдөр');
  const bars = ctx.data.weekBars(ctx.state, ctx.today);
  const largest = Math.max(1, ...bars.map(item => item.minutes));
  const chart = node(ctx, area, 'div', 'cl-bars');
  for (const item of bars) {
    const bar = node(ctx, chart, 'div', 'cl-bar');
    bar.setAttribute('aria-label', `${item.date}: ${item.minutes} минут`);
    node(ctx, bar, 'span', 'cl-bar-value', item.minutes);
    const track = node(ctx, bar, 'div', 'cl-bar-track');
    const fill = node(ctx, track, 'div', 'cl-bar-fill');
    fill.style.height = `${item.minutes / largest * 100}%`;
    node(ctx, bar, 'span', 'cl-muted', item.date.slice(5));
  }
  const recent = node(ctx, area, 'div', 'cl-session-list', undefined, 'recent-sessions');
  node(ctx, recent, 'h3', '', 'Сүүлийн бүртгэлүүд');
  const sessions = [...ctx.state.sessions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  if (!sessions.length) node(ctx, recent, 'p', 'cl-muted', 'Суралцсан цаг хараахан бүртгээгүй.');
  for (const session of sessions) {
    const entry = ctx.entries.find(item => item.id === session.entryId);
    const line = node(ctx, recent, 'div', 'cl-session-row');
    node(ctx, line, 'span', 'cl-muted', session.date);
    link(ctx, line, entry.path, entry.title);
    node(ctx, line, 'strong', '', `${session.minutes} мин`);
    if (session.notes) node(ctx, line, 'p', 'cl-muted', session.notes);
  }
}

function render(ctx) {
  if (ctx.disposed) return;
  updateToday(ctx);
  const editor = ctx.container.querySelector('[data-testid="entry-editor"]');
  if (editor) ctx.editorOpen = editor.open;
  captureDrafts(ctx);
  ctx.container.replaceChildren();
  ctx.dirty = false;
  ctx.notice = node(ctx, ctx.container, 'div', 'cl-notice', '', 'notice');
  ctx.notice.setAttribute('aria-live', 'polite');
  const header = node(ctx, ctx.container, 'header', 'cl-header');
  node(ctx, header, 'span', 'cl-eyebrow', ctx.qa ? 'Туршилтын бүртгэл · үндсэн ахиц өөрчлөгдөхгүй' : 'Миний суралцах орон зай');
  node(ctx, header, 'span', 'cl-muted', ctx.today);
  button(ctx, header, 'Шинэчлэх', 'refresh', () => refresh(ctx), true);
  button(ctx, header, 'Каталогийн төлөвийг шинэчлэх', 'repair-catalog', () => repairCatalog(ctx), true);
  const summary = ctx.core.summarize(ctx.state, ctx.entries, ctx.today);
  renderMetrics(ctx, summary);
  const workspace = node(ctx, ctx.container, 'div', 'cl-workspace');
  renderCurrent(ctx, workspace);
  renderReviews(ctx, workspace);
  renderForms(ctx);
  renderCatalog(ctx);
  renderHistory(ctx);
  restoreDrafts(ctx);
  setBusy(ctx, ctx.busy);
}

async function refresh(ctx) {
  if (ctx.disposed || ctx.busy) return;
  updateToday(ctx);
  const version = ++ctx.loadVersion;
  try {
    const document = await ctx.app.vault.read(progressFile(ctx));
    const state = ctx.core.parseDocument(document, ctx.entries);
    ctx.core.summarize(state, ctx.entries, ctx.today);
    if (ctx.disposed || version !== ctx.loadVersion) return;
    ctx.state = state;
    render(ctx);
  } catch (error) {
    announce(ctx, errorText(error), 'error');
  }
}

async function mount({ container, app, entries, core, data, progressPath = 'PROGRESS.md', qa = false, today }) {
  if ((qa === true && progressPath !== FIXTURE_PATH) || (qa !== true && progressPath !== 'PROGRESS.md')) {
    throw new Error('Бичих зам зөвхөн PROGRESS.md эсвэл тусгай туршилтын файл байна.');
  }
  const ctx = { container, document:container.ownerDocument, app, entries, core, data, progressPath,
    qa, today:today || data.localToday(new Date()), fixedToday:today !== undefined, editorOpen:false,
    page:0, busy:false, dirty:false, disposed:false, loadVersion:0,
    filters:{ search:'', topic:'', course:'', status:'' }, drafts:new Map() };
  container.classList.add('cl-dashboard');
  ctx.notice = node(ctx, container, 'div', 'cl-notice', '', 'notice');
  try {
    core.createState(entries);
    for (const entry of entries) {
      safeLink(ctx, entry.path);
      if (entry.sessions) safeLink(ctx, entry.sessions);
      if (entry.checkpoint) safeLink(ctx, entry.checkpoint);
    }
  } catch (error) { announce(ctx, errorText(error), 'error'); return { refresh:async () => {}, dispose:() => container.replaceChildren() }; }
  await refresh(ctx);
  const eventRef = app.vault.on?.('modify', file => {
    if (file.path !== progressPath || ctx.busy || ctx.disposed) return;
    if (ctx.dirty) announce(ctx, 'Бүртгэл өөрчлөгдлөө. Бичиж буй зүйлээ хадгалаад Шинэчлэх товчийг дарна уу.');
    else refresh(ctx);
  });
  const dayTimer = ctx.fixedToday ? null : ctx.document.defaultView.setInterval(() => {
    if (!ctx.disposed && ctx.data.localToday(new Date()) !== ctx.today) return refresh(ctx);
  }, 60000);
  return {
    refresh:() => refresh(ctx),
    dispose:() => {
      ctx.disposed = true;
      if (eventRef) app.vault.offref(eventRef);
      if (dayTimer !== null) ctx.document.defaultView.clearInterval(dayTimer);
      container.replaceChildren();
    },
  };
}

module.exports = { mount };

// Native Obsidian regression harness. Only the dedicated QA fixture is changed.
// This file must be reviewed before the QA note opts into its exact run ID.
const RUN_ID = 'native-dashboard-ui-2026-11-11-3';
const QA_NOTE = 'Library/System/Dashboard QA.md';
const FIXTURE = 'Library/System/fixtures/PROGRESS.md';
const CACHE_FIXTURE = 'Library/System/fixtures/Catalog QA.md';
const REPORT = '.obsidian/library-audit/dashboard-native-runtime.json';
const TASK_TITLE = 'QA_NATIVE_RECUR_20261110';
const viewWindow = dv.container.ownerDocument.defaultView;
const RUN_LOCK = Symbol.for('course-library.native-qa-running');

function message(text) {
  const element = dv.container.ownerDocument.createElement('p');
  element.setAttribute('role', 'status');
  element.textContent = text;
  dv.container.appendChild(element);
}

async function loadModule(name) {
  const source = await app.vault.adapter.read(`Library/System/${name}.js`);
  const module = { exports: {} };
  new Function('module', 'exports', source)(module, module.exports);
  return module.exports;
}

async function initialize() {
  if (input?.runId !== RUN_ID || dv.current()?.file?.path !== QA_NOTE) {
    message('Тусгаарласан шалгалтын runId эсвэл хуудас тохирохгүй байна.');
    return;
  }
  if (await app.vault.adapter.exists(REPORT)) {
    const previous = JSON.parse(await app.vault.adapter.read(REPORT));
    if (previous.runId === RUN_ID && previous.status === 'passed') {
      message(`Native шалгалт өмнө нь амжилттай дууссан. ${previous.finishedAt}`);
      return;
    }
  }
  const [core, data, monitoring, widgets, embed, ui, text] = await Promise.all([
    loadModule('progress-core'), loadModule('dashboard-data'), loadModule('dashboard-monitoring'),
    loadModule('dashboard-widgets'), loadModule('dashboard-embed'), loadModule('dashboard-ui'),
    app.vault.adapter.read('Library/System/catalog.json'),
  ]);
  const catalog = JSON.parse(text);
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) throw Error('Каталог танигдсангүй.');
  const entries = catalog.entries;
  const fixtureFile = app.vault.getAbstractFileByPath(FIXTURE);
  const rootFile = app.vault.getAbstractFileByPath('PROGRESS.md');
  const cacheFile = app.vault.getAbstractFileByPath(CACHE_FIXTURE);
  if (fixtureFile?.path !== FIXTURE || rootFile?.path !== 'PROGRESS.md'
    || cacheFile?.path !== CACHE_FIXTURE) throw Error('Шалгах файл олдсонгүй.');
  const originalFixture = await app.vault.read(fixtureFile);
  const originalRoot = await app.vault.read(rootFile);
  const originalCache = await app.vault.read(cacheFile);
  const initial = core.parseDocument(originalFixture, entries);
  if (initial.sessions.length || Object.keys(initial.records).length || originalFixture.includes(TASK_TITLE)) {
    throw Error('QA fixture хоосон эхлэх ёстой. Өмнөх QA өгөгдлийг эхлээд хамгаалж шалгана уу.');
  }
  const renderTasks = embed.createDataviewTaskRenderer(dv);
  const controller = await ui.mount({ container:dv.container, app, entries, core, data, monitoring, widgets, renderTasks,
    progressPath:FIXTURE, qa:true });
  let cancelled = false;
  dv.component?.register(() => { cancelled = true; controller.dispose(); });
  // Return control to Markdown rendering so the Tasks block below can mount.
  viewWindow.setTimeout(() => run({ core, data, entries, controller, fixtureFile, rootFile, cacheFile,
    originalFixture, originalRoot, originalCache, isCancelled:() => cancelled }).catch(error => {
    if (!cancelled) message(`Native шалгалтын тайлан хадгалагдсангүй. ${error.message}`);
  }).finally(() => { delete viewWindow[RUN_LOCK]; }), 100);
  return true;
}

async function run(context) {
  const { core, data, entries, fixtureFile, rootFile } = context;
  const report = { runId:RUN_ID, status:'running', startedAt:new Date().toISOString(),
    scope:'Actual dashboard DOM events, native vault API and rendered Tasks checkbox; QA fixture only',
    plugins:Object.fromEntries(['dataview', 'obsidian-tasks-plugin', 'homepage'].map(id =>
      [id, app.plugins.plugins[id]?.manifest?.version || null])),
    dataviewAutoRefresh:app.plugins.plugins.dataview?.settings?.refreshEnabled, checks:[] };
  const today = data.localToday(new Date());
  const get = id => {
    const element = dv.container.querySelector(`[data-testid="${id}"]`);
    if (!element) throw Error(`UI control missing: ${id}`);
    return element;
  };
  const readState = async () => core.parseDocument(await app.vault.read(fixtureFile), entries);
  function check(name, condition, detail = {}) {
    report.checks.push({ name, passed:!!condition, at:new Date().toISOString(), ...detail });
    if (!condition) throw Error(`Assertion failed: ${name}`);
  }
  async function waitFor(condition, name, timeout = 20000) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      if (context.isCancelled()) throw Error('QA view was closed before completion.');
      if (await condition()) return;
      await new Promise(resolve => viewWindow.setTimeout(resolve, 100));
    }
    throw Error(`Timed out: ${name}`);
  }
  function value(id, next) {
    const element = get(id);
    element.value = next;
    element.dispatchEvent(new viewWindow.Event('input', { bubbles:true }));
    element.dispatchEvent(new viewWindow.Event('change', { bubbles:true }));
  }
  function submit(id) {
    get(id).dispatchEvent(new viewWindow.Event('submit', { bubbles:true, cancelable:true }));
  }
  async function waitIdle() {
    await waitFor(() => dv.container.getAttribute('aria-busy') !== 'true', 'dashboard idle');
  }
  try {
    await app.vault.adapter.write(REPORT, JSON.stringify(report, null, 2));
    check('initial material and mastery separated', get('metric-ready').textContent === '100'
      && get('metric-mastered').textContent === '0' && get('metric-total-minutes').textContent === '0');
    check('today opens with catalog separated', !get('panel-today').hidden && get('panel-catalog').hidden);
    get('tab-catalog').click();
    await waitFor(() => !get('panel-catalog').hidden, 'catalog navigation');
    value('filter-search', 'LC-');
    value('filter-course', 'LC');
    check('search and course filters compose', dv.container.querySelectorAll('[data-entry-row]').length === 8);
    get('select-LC-02').click();
    await waitFor(async () => (await readState()).activeId === 'LC-02', 'LC-02 selection persisted');
    await waitIdle();
    check('selection writes no learner evidence', Object.keys((await readState()).records).length === 0);
    check('choosing a lesson returns to today', !get('panel-today').hidden);
    get('tab-catalog').click();
    await waitFor(() => !get('panel-catalog').hidden, 'return to catalog');
    get('select-LC-01').click();
    await waitFor(async () => (await readState()).activeId === 'LC-01', 'LC-01 selection persisted');
    await waitIdle();
    get('entry-editor').open = true;
    get('form-tab-record').click();
    await waitFor(() => !get('record-form').hidden, 'record form tab');
    const beforeInvalid = await app.vault.read(fixtureFile);
    value('record-status', 'independent');
    submit('record-form');
    await waitFor(() => get('notice').dataset.level === 'error', 'evidence error visible');
    check('independent without evidence rejected', await app.vault.read(fixtureFile) === beforeInvalid);
    value('record-status', 'introduced');
    value('record-date', today);
    value('record-review', today);
    value('record-evidence', 'Native QA fixture — automated regression input');
    submit('record-form');
    await waitFor(async () => (await readState()).records['LC-01']?.status === 'introduced', 'record persisted');
    await waitIdle();
    check('dated review appears', get('metric-due').textContent === '1'
      && (await readState()).records['LC-01'].reviewDate === today);
    get('form-tab-session').click();
    await waitFor(() => !get('session-form').hidden, 'session form tab');
    value('session-date', today);
    value('session-minutes', '35');
    value('session-notes', 'Native QA time entry');
    submit('session-form');
    await waitFor(async () => (await readState()).sessions.length === 1, '35 minute session persisted');
    await waitIdle();
    const logged = await readState();
    check('time persists without certifying mastery', logged.sessions[0].minutes === 35
      && logged.records['LC-01'].status === 'introduced' && get('metric-total-minutes').textContent === '35'
      && get('metric-mastered').textContent === '0');
    get('tab-progress').click();
    await waitFor(() => !get('panel-progress').hidden, 'monitoring navigation');
    check('monitoring calendar shows the recorded study day',
      dv.container.querySelectorAll('.cl-heatmap .cl-heat-cell').length === 84
      && dv.container.querySelectorAll('.cl-heatmap [data-level="2"]').length === 1);
    get('tab-today').click();
    get('form-tab-record').click();
    await waitFor(() => !get('panel-today').hidden && !get('record-form').hidden, 'return to record form');
    value('record-status', 'independent');
    value('record-evidence', 'Native QA fixture — test evidence for an independent result');
    submit('record-form');
    await waitFor(async () => (await readState()).records['LC-01']?.status === 'independent', 'independent record persisted');
    await waitIdle();
    check('evidence-backed result updates mastery and started counts', get('metric-mastered').textContent === '1'
      && get('metric-started').textContent === '1');
    get('tab-catalog').click();
    await waitFor(() => !get('panel-catalog').hidden, 'status catalog navigation');
    value('filter-status', 'independent');
    check('learning status filter selects the recorded lesson', dv.container.querySelectorAll('[data-entry-row]').length === 1
      && !!dv.container.querySelector('[data-entry-row="LC-01"]'));
    const values = data.projection(await readState(), entries.find(entry => entry.id === 'LC-01'), core, entries);
    await app.fileManager.processFrontMatter(context.cacheFile, frontmatter => Object.assign(frontmatter, values));
    await waitFor(() => {
      const cached = app.metadataCache.getFileCache(context.cacheFile)?.frontmatter;
      return cached?.learning_status === values.learning_status && cached.study_minutes === 35
        && cached.progress_projection === true;
    }, 'Obsidian metadata index reads projected status and minutes');
    check('native catalog metadata projection is indexed', true, { values });
    get('tab-today').click();
    get('form-tab-task').click();
    await waitFor(() => !get('task-form').hidden && !get('panel-today').hidden, 'task form tab');
    value('task-title', TASK_TITLE);
    value('task-due', today);
    value('task-recurrence', 'every week');
    submit('task-form');
    await waitFor(async () => (await app.vault.read(fixtureFile)).includes(TASK_TITLE), 'recurring task persisted');
    await waitIdle();
    await waitFor(() => dv.container.isConnected, 'QA widget attached to its note');
    const preview = dv.container.querySelector('.cl-tasks-body');
    if (!preview) throw Error('Embedded Tasks panel could not be located.');
    let checkbox;
    await waitFor(() => {
      const rows = [...preview.querySelectorAll('ul.plugin-tasks-query-result li')];
      const row = rows.find(item => item.textContent.includes(TASK_TITLE)
        && item.querySelector('input.task-list-item-checkbox:not(:checked)'));
      checkbox = row?.querySelector('input.task-list-item-checkbox:not(:checked)');
      return !!checkbox;
    }, 'native Tasks query renders fixture task', 40000);
    check('native Tasks query rendered', !!checkbox);
    checkbox.click();
    const nextDate = new Date(`${today}T00:00:00Z`);
    nextDate.setUTCDate(nextDate.getUTCDate() + 7);
    const nextISO = nextDate.toISOString().slice(0, 10);
    let taskLines;
    await waitFor(async () => {
      taskLines = (await app.vault.read(fixtureFile)).split(/\r?\n/).filter(line => line.includes(TASK_TITLE));
      return taskLines.some(line => /^- \[x\]/i.test(line))
        && taskLines.some(line => /^- \[ \]/.test(line) && line.includes(`📅 ${nextISO}`));
    }, 'native checkbox completion and weekly recurrence');
    check('checkbox writes completed source task', taskLines.some(line => /^- \[x\]/i.test(line)
      && line.includes(`✅ ${today}`)));
    check('weekly recurrence creates exactly one next task', taskLines.filter(line => /^- \[ \]/.test(line)).length === 1,
      { firstDue:today, nextDue:nextISO });
    check('Tasks completion preserves learning status', (await readState()).records['LC-01'].status === 'independent');
    get('tasks-all').click();
    await waitFor(() => [...dv.container.querySelectorAll('.cl-tasks-body li.task-list-item')]
      .some(row => row.textContent.includes(TASK_TITLE)), 'planned recurring task in all mode');
    check('embedded all mode shows the next recurring task', true);
    report.status = 'passed';
  } catch (error) {
    report.status = 'failed';
    report.error = String(error.message || error).slice(0, 1500);
    report.tasksPanelText = dv.container.querySelector('.cl-tasks-body')?.textContent.slice(0, 1000);
    report.taskRows = dv.container.querySelectorAll('.cl-tasks-body li.task-list-item').length;
  } finally {
    context.controller.dispose();
    try {
      await app.vault.modify(fixtureFile, context.originalFixture);
      await app.vault.modify(context.cacheFile, context.originalCache);
      report.fixtureRestored = await app.vault.read(fixtureFile) === context.originalFixture
        && await app.vault.read(context.cacheFile) === context.originalCache;
    } catch (error) {
      report.fixtureRestored = false;
      report.restoreError = String(error.message || error).slice(0, 500);
    }
    report.rootProgressUnchanged = await app.vault.read(rootFile) === context.originalRoot;
    if (!report.fixtureRestored || !report.rootProgressUnchanged) report.status = 'failed';
    report.finishedAt = new Date().toISOString();
    await app.vault.adapter.write(REPORT, JSON.stringify(report, null, 2) + '\n');
    if (!context.isCancelled()) message(report.status === 'passed'
      ? 'Native QA амжилттай дууссан. Туршилтын файл сэргээгдсэн. Тайлан dashboard-native-runtime.json-д байна.'
      : `Native QA алдаа гарлаа. ${report.error || report.restoreError || 'Хадгалалтын шалгалт амжилтгүй.'}`);
  }
}

if (viewWindow[RUN_LOCK]) message('Native QA өөр нээлттэй хуудсанд ажиллаж байна.');
else {
  viewWindow[RUN_LOCK] = true;
  try {
    const scheduled = await initialize();
    if (!scheduled) delete viewWindow[RUN_LOCK];
  } catch (error) {
    delete viewWindow[RUN_LOCK];
    message(`Native QA эхэлсэнгүй. ${String(error.message || error)}`);
  }
}

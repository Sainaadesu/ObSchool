'use strict';

// Obsidian's MarkdownRenderer owns the real Tasks query and checkbox behavior.
const SOURCE_PATTERNS = Object.freeze({
  'PROGRESS.md': '/^PROGRESS\\.md$/',
  'Library/System/fixtures/PROGRESS.md': '/^Library\\/System\\/fixtures\\/PROGRESS\\.md$/',
});

function buildTasksQuery(options) {
  if (!options || !Object.hasOwn(SOURCE_PATTERNS, options.progressPath)
    || !['today', 'all'].includes(options.mode)) {
    throw new Error('Ажлын жагсаалтын эх файл эсвэл харагдац буруу байна.');
  }
  const lines = ['```tasks', 'not done', `path regex matches ${SOURCE_PATTERNS[options.progressPath]}`];
  const due = options.mode === 'today' ? ['has due date', 'due before tomorrow'] : [];
  return [...lines, ...due, 'sort by due', 'hide backlink', 'hide task count',
    'hide edit button', 'hide postpone button', 'hide toolbar', '```'].join('\n');
}

function createHost(container) {
  if (!container?.ownerDocument || typeof container.appendChild !== 'function') {
    throw new Error('Ажлын жагсаалтын байрлал олдсонгүй.');
  }
  const document = container.ownerDocument;
  const host = document.createElement('div');
  host.className = 'cl-tasks-embed';
  const query = document.createElement('div');
  query.className = 'cl-tasks-query';
  const hint = document.createElement('p');
  hint.className = 'cl-task-hint';
  hint.setAttribute('role', 'status');
  hint.textContent = 'Ажлуудыг ачаалж байна…';
  host.append(query, hint);
  container.appendChild(host);
  return { host, query, hint };
}

function watchTasks(query, hint, mode) {
  const update = () => {
    const error = query.querySelector('[role="alert"], .tasks-error, .tasks-query-error, .error');
    const task = query.querySelector('ul.plugin-tasks-query-result li.task-list-item');
    hint.hidden = !!(error || task);
    hint.textContent = mode === 'today' ? 'Өнөөдрийн хугацаатай ажил алга.' : 'Хийх ажил хараахан нэмээгүй байна.';
  };
  const observer = new query.ownerDocument.defaultView.MutationObserver(update);
  observer.observe(query, { childList:true, subtree:true, attributes:true, attributeFilter:['class', 'role'] });
  update();
  return () => observer.disconnect();
}

function createTaskRenderer({ app, Component, MarkdownRenderer, parent }) {
  if (!app || typeof Component !== 'function' || typeof MarkdownRenderer?.render !== 'function'
    || typeof parent?.addChild !== 'function' || typeof parent?.removeChild !== 'function') {
    throw new Error('Ажлын жагсаалтыг нээх Obsidian API олдсонгүй.');
  }
  return function renderTasks(container, options) {
    const markdown = buildTasksQuery(options);
    const { host, query, hint } = createHost(container);
    const child = new Component();
    let active = true;
    let stopWatching = () => {};
    child.register(() => { active = false; stopWatching(); host.remove(); });
    parent.addChild(child);
    const showError = error => {
      if (!active) return;
      stopWatching();
      query.replaceChildren();
      hint.hidden = false;
      hint.className = 'cl-task-hint cl-error';
      hint.setAttribute('role', 'alert');
      hint.textContent = `Ажлуудыг харуулж чадсангүй. ${error instanceof Error ? error.message : String(error)}`;
    };
    try {
      Promise.resolve(MarkdownRenderer.render(app, markdown, query, options.progressPath, child)).then(() => {
        if (active) stopWatching = watchTasks(query, hint, options.mode);
      }).catch(showError);
    } catch (error) { showError(error); }
    return () => {
      if (!active) return;
      active = false;
      parent.removeChild(child);
      host.remove();
    };
  };
}

function createDataviewTaskRenderer(dv) {
  // Dataview custom views run outside the plugin module loader. Use its own
  // renderer and the Component base of the installed Dataview plugin.
  const plugin = dv.app.plugins.plugins.dataview;
  const Plugin = Object.getPrototypeOf(plugin.constructor);
  const Component = Object.getPrototypeOf(Plugin);
  const MarkdownRenderer = {
    render:(_app, source, target, sourcePath, child) => dv.api.renderValue(source, target, child, sourcePath),
  };
  return createTaskRenderer({ app:dv.app, Component, MarkdownRenderer, parent:dv.component });
}

module.exports = { buildTasksQuery, createTaskRenderer, createDataviewTaskRenderer };

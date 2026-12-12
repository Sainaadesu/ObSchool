'use strict';

// Reading convenience is separate from the learner's canonical PROGRESS.
function safeSource(path) {
  if (typeof path !== 'string' || path.length > 1000 || /[\\:%<>`\u0000-\u001f]/.test(path)) {
    throw new Error('Эхийн холбоосын зам буруу байна.');
  }
  const [base, ...anchors] = path.split('#');
  if (anchors.length > 1 || !/^(?:(?:learning|full-stack|full-stack1|Library)\/.+|README|ROADMAP|SOURCES)\.md$/.test(base)
      || base.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error('Эхийн холбоосын зам буруу байна.');
  }
  return path;
}

async function openNote(app, path) {
  const leaf = app.workspace.getLeavesOfType?.('markdown').filter(item => item.view?.file?.path === path).at(-1);
  if (leaf && typeof app.workspace.revealLeaf === 'function') return app.workspace.revealLeaf(leaf);
  return app.workspace.openLinkText(path, '', true);
}

function coursePath(entry) {
  if (!entry || !/^\d{2}$/.test(entry.shelf) || typeof entry.course !== 'string' || !/^[A-Za-z0-9_-]{1,60}$/.test(entry.course)) {
    throw new Error('Курсийн холбоос буруу байна.');
  }
  return `Library/Courses/${entry.shelf}-${entry.course}.md`;
}

function createLibrary({ app, entries, core, store, discovery, overviews, qa = false }) {
  let state;
  let version = 0;
  const openReader = async id => {
    await store.update(current => core.selectEntry(current, id, entries));
    await openNote(app, qa ? 'Library/System/Reader QA.md' : 'Library/Унших.md');
  };
  const source = async path => openNote(app, safeSource(path));
  const options = (container, onOpenCourse) => ({ container, entries, overviews, state, core,
    onOpenReader:openReader, onOpenCourse, onOpenSource:source });
  return Object.freeze({
    path:store.path,
    async refresh() {
      const currentVersion = ++version;
      const latest = await store.read();
      core.validateState(latest, entries);
      if (version === currentVersion) state = latest;
      return state;
    },
    openReader,
    renderWelcome:(container, onOpenCourse) => discovery.renderWelcome(options(container, onOpenCourse)),
    renderCourses:(container, onOpenCourse, initialCourseKey) => discovery.renderCourses({
      ...options(container, onOpenCourse), initialCourseKey,
    }),
    renderDesk:(container, onOpenCourse) => discovery.renderDesk(options(container, onOpenCourse)),
  });
}

function renderCatalog({ library, container, renderLessons, onOpenCourse, initialCourseKey, mode = 'lessons', onMode }) {
  const doc = container.ownerDocument;
  const nav = doc.createElement('div'); nav.className = 'cl-catalog-modes';
  nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Номын сангийн харагдац');
  const panels = {}, controls = {};
  for (const [key, title] of [['lessons', 'Хичээлээр'], ['courses', 'Курсээр']]) {
    const control = doc.createElement('button'); control.type = 'button'; control.className = 'cl-button';
    control.textContent = title; control.dataset.testid = `catalog-mode-${key}`; nav.append(control); controls[key] = control;
    const panel = doc.createElement('div'); panel.dataset.testid = `catalog-${key}`; panels[key] = panel;
    control.addEventListener('click', () => choose(key));
  }
  container.append(nav, panels.lessons, panels.courses);
  const choose = key => {
    for (const name of Object.keys(panels)) { panels[name].hidden = name !== key; controls[name].setAttribute('aria-pressed', String(name === key)); }
    onMode?.(key);
  };
  renderLessons(panels.lessons);
  const courses = library.renderCourses(panels.courses, onOpenCourse, initialCourseKey);
  choose(mode);
  return { showCourse(key) { choose('courses'); courses.showCourse?.(key); }, showLessons:() => choose('lessons'), dispose:() => courses.dispose?.() };
}

module.exports = { createLibrary, renderCatalog, openNote, coursePath };

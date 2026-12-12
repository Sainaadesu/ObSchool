// Dataview external view. Module paths are fixed and vault-local.
let closed = false, controller;
dv.component?.register?.(() => { closed = true; controller?.dispose?.(); });
try {
  const load = async (name) => {
    const source = await app.vault.adapter.read(`Library/System/${name}.js`);
    const module = { exports: {} };
    new Function('module', 'exports', `${source}\n//# sourceURL=course-library/${name}.js`)(module, module.exports);
    return module.exports;
  };
  const [core, data, monitoring, widgets, embed, ui, readingCore, readingStore, discovery, libraryModule, catalogText, overviewText] = await Promise.all([
    load('progress-core'), load('dashboard-data'), load('dashboard-monitoring'),
    load('dashboard-widgets'), load('dashboard-embed'), load('dashboard-ui'),
    load('reading-core'), load('reading-store'), load('library-discovery'), load('dashboard-library'),
    app.vault.adapter.read('Library/System/catalog.json'),
    app.vault.adapter.read('Library/System/course-overviews.json'),
  ]);
  const catalog = JSON.parse(catalogText);
  if (closed) return;
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) throw Error('Хичээлийн каталог танигдсангүй.');
  const qa = input?.qa === true;
  const store = readingStore.createStore({app, entries:catalog.entries, core:readingCore, qa});
  const library = libraryModule.createLibrary({app, entries:catalog.entries, core:readingCore, store, discovery,
    overviews:JSON.parse(overviewText), qa});
  const renderTasks = embed.createDataviewTaskRenderer(dv);
  const mounted = await ui.mount({container: dv.container, app, entries: catalog.entries, core, data, monitoring, widgets, renderTasks, library, catalogRenderer:libraryModule.renderCatalog,
    progressPath: qa ? 'Library/System/fixtures/PROGRESS.md' : 'PROGRESS.md', qa});
  if (closed) mounted?.dispose?.(); else controller = mounted;
} catch (error) {
  if (closed) return;
  const message = document.createElement('p');
  message.className = 'cl-notice cl-error';
  message.setAttribute('role', 'alert');
  message.textContent = `Самбар нээгдсэнгүй: ${error.message} Ахицын эх файлыг өөрчлөөгүй. Library/DASHBOARD_GUIDE.md-ийг үзнэ үү.`;
  dv.container.appendChild(message);
}

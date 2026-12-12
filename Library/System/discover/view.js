// Standalone course entrances and personal desk; fixed local modules only.
let view, disposed = false, version = 0, selectedCourse, initialized = false, refs = [];
dv.component?.register?.(() => {disposed=true;version++;view?.dispose?.();for(const ref of refs)app.vault.offref(ref);});
try {
  const load = async name => {
    const source = await app.vault.adapter.read(`Library/System/${name}.js`);
    const module = {exports:{}};
    new Function('module','exports',source)(module,module.exports);
    return module.exports;
  };
  const [core,storeModule,discovery,navigation,text,overviewText] = await Promise.all([
    load('reading-core'),load('reading-store'),load('library-discovery'),load('dashboard-library'),
    app.vault.adapter.read('Library/System/catalog.json'),app.vault.adapter.read('Library/System/course-overviews.json'),
  ]);
  const catalog = JSON.parse(text);
  if (disposed) return;
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) throw Error('Каталогийн бүтэц танигдсангүй.');
  const qa = input?.qa === true;
  const store = storeModule.createStore({app,entries:catalog.entries,core,qa});
  const library = navigation.createLibrary({app,entries:catalog.entries,core,store,discovery,overviews:JSON.parse(overviewText),qa});
  const refresh = async () => {
    const currentVersion = ++version;
    try {
    const state = await library.refresh();
    if (disposed || version !== currentVersion) return;
    view?.dispose?.();
    if (input?.mode === 'desk') view = library.renderDesk(dv.container,() => navigation.openNote(app,'Library/Курсууд.md'));
    else {
      const entry = catalog.entries.find(item => item.id === state.activeId);
      if (!initialized) selectedCourse = input?.courseKey || (entry ? `${entry.shelf}:${entry.course}` : undefined);
      view = library.renderCourses(dv.container,key=>{selectedCourse=key;},selectedCourse);
      initialized = true;
    }
    } catch (error) {
      if (disposed || version !== currentVersion) return;
      const notice = document.createElement('p');notice.setAttribute('role','alert');notice.textContent=error.message;
      dv.container.appendChild(notice);
    }
  };
  await refresh();
  const onFile = file => {
    if (file.path === store.path && !disposed) refresh();
  };
  if (!disposed) refs = ['modify','create'].map(name=>app.vault.on?.(name,onFile)).filter(Boolean);
} catch (error) {
  if (disposed) return;
  const notice = document.createElement('p');notice.setAttribute('role','alert');notice.textContent=error.message;
  dv.container.appendChild(notice);
}

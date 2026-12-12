// Fixed vault-local reader modules. Source lessons are read, never rewritten.
let closed = false, controller;
dv.component?.register?.(() => { closed = true; controller?.dispose?.(); });
try {
  const load = async name => {
    const source = await app.vault.adapter.read(`Library/System/${name}.js`);
    const module = {exports:{}};
    new Function('module','exports',`${source}\n//# sourceURL=course-library/${name}.js`)(module,module.exports);
    return module.exports;
  };
  const [core, storeModule, ui, renderer, progressCore, navigation, text] = await Promise.all([
    load('reading-core'),load('reading-store'),load('reader-ui'),load('reader-render'),load('progress-core'),load('dashboard-library'),
    app.vault.adapter.read('Library/System/catalog.json'),
  ]);
  const catalog = JSON.parse(text);
  if (closed) return;
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) throw Error('Каталогийн бүтэц танигдсангүй.');
  const entries = catalog.entries;
  const qa = input?.qa === true;
  const progressPath = qa ? 'Library/System/fixtures/PROGRESS.md' : 'PROGRESS.md';
  const progressFile = app.vault.getAbstractFileByPath(progressPath);
  if (!progressFile || progressFile.path !== progressPath) throw Error('Ахицын үндсэн файл олдсонгүй.');
  const initialId = progressCore.parseDocument(await app.vault.read(progressFile), entries).activeId;
  if (closed) return;
  const store = storeModule.createStore({app,entries,core,qa});
  const mounted = await ui.mount({container:dv.container,app,entries,core,store,initialId,qa,
    renderMarkdown:renderer.createDataviewRenderer(dv),
    openHome:() => navigation.openNote(app,'AI Course Library.md'),
    openCourse:entry => navigation.openNote(app,navigation.coursePath(entry)),
    onStudy:async id => {
      if (closed) return;
      const currentFile = app.vault.getAbstractFileByPath(progressPath);
      if (!currentFile || currentFile.path !== progressPath) throw Error('Ахицын зөв файл олдсонгүй. Хадгалаагүй.');
      await app.vault.process(currentFile,current => progressCore.serializeDocument(current,
        progressCore.setActive(progressCore.parseDocument(current,entries),id,entries),entries));
      await navigation.openNote(app,'AI Course Library.md');
    },
  });
  if (closed) mounted?.dispose?.(); else controller = mounted;
} catch (error) {
  if (closed) return;
  const notice = document.createElement('p');
  notice.setAttribute('role','alert');
  notice.textContent = `Унших орчин нээгдсэнгүй: ${error.message} Эх хичээл ба бүртгэлийг хоослоогүй.`;
  dv.container.appendChild(notice);
}

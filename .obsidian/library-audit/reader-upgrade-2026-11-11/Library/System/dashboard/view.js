// Dataview external view. Module paths are fixed and vault-local.
try {
  const load = async (name) => {
    const source = await app.vault.adapter.read(`Library/System/${name}.js`);
    const module = { exports: {} };
    new Function('module', 'exports', `${source}\n//# sourceURL=course-library/${name}.js`)(module, module.exports);
    return module.exports;
  };
  const [core, data, monitoring, widgets, embed, ui, catalogText] = await Promise.all([
    load('progress-core'), load('dashboard-data'), load('dashboard-monitoring'),
    load('dashboard-widgets'), load('dashboard-embed'), load('dashboard-ui'),
    app.vault.adapter.read('Library/System/catalog.json'),
  ]);
  const catalog = JSON.parse(catalogText);
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) throw Error('Хичээлийн каталог танигдсангүй.');
  const qa = input?.qa === true;
  const renderTasks = embed.createDataviewTaskRenderer(dv);
  const controller = await ui.mount({container: dv.container, app, entries: catalog.entries, core, data, monitoring, widgets, renderTasks,
    progressPath: qa ? 'Library/System/fixtures/PROGRESS.md' : 'PROGRESS.md', qa});
  if (controller?.dispose && dv.component?.register) dv.component.register(() => controller.dispose());
} catch (error) {
  const message = document.createElement('p');
  message.className = 'cl-notice cl-error';
  message.setAttribute('role', 'alert');
  message.textContent = `Самбар нээгдсэнгүй: ${error.message} Ахицын эх файлыг өөрчлөөгүй. Library/DASHBOARD_GUIDE.md-ийг үзнэ үү.`;
  dv.container.appendChild(message);
}

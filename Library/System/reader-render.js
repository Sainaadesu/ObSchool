'use strict';

// The installed Dataview renderer keeps native code, math, images and relative links.
function checkSource(source, target, path) {
  if (typeof source !== 'string' || !target?.ownerDocument || typeof target.appendChild !== 'function') {
    throw new Error('Унших эх эсвэл байрлал буруу байна.');
  }
  if (typeof path !== 'string' || !/^(?:learning\/|full-stack\/|full-stack1\/course\/).+\.md$/.test(path)
    || /[\\:\[\]|<>`#?%\u0000-\u001f\u007f]/u.test(path)
    || path.split('/').some(part => !part || part === '.' || part === '..' || part.trim() !== part)) {
    throw new Error('Унших эх файлын зам буруу байна.');
  }
}

function protectSource(host) {
  const lock = () => {
    for (const input of host.querySelectorAll('input[type="checkbox"]')) {
      input.disabled = true;
      input.setAttribute('aria-label', 'Эх хичээлийн жишээ; эндээс өөрчлөхгүй');
    }
  };
  const prevent = event => {
    if (event.target.closest?.('input[type="checkbox"], .task-list-item-checkbox')) {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  };
  host.addEventListener('click', prevent, true);
  host.addEventListener('change', prevent, true);
  const observer = new host.ownerDocument.defaultView.MutationObserver(lock);
  observer.observe(host, {childList:true,subtree:true});
  lock();
  return () => {
    observer.disconnect();
    host.removeEventListener('click', prevent, true);
    host.removeEventListener('change', prevent, true);
  };
}

function createRenderer({ app, Component, MarkdownRenderer, parent }) {
  if (!app || typeof Component !== 'function' || typeof MarkdownRenderer?.render !== 'function'
    || typeof parent?.addChild !== 'function' || typeof parent?.removeChild !== 'function') {
    throw new Error('Унших хуудсыг нээх Obsidian API олдсонгүй.');
  }
  return (source, target, sourcePath) => {
    checkSource(source, target, sourcePath);
    const host = target.ownerDocument.createElement('div');
    host.className = 'cl-reader-markdown';
    target.appendChild(host);
    const child = new Component();
    let active = true;
    const stopProtecting = protectSource(host);
    child.register(() => { active = false; stopProtecting(); host.remove(); });
    parent.addChild(child);
    const dispose = () => {
      if (!active) return;
      active = false;
      parent.removeChild(child);
      stopProtecting(); host.remove();
    };
    let rendering;
    try { rendering = MarkdownRenderer.render(app, source, host, sourcePath, child); }
    catch (error) { rendering = Promise.reject(error); }
    const pending = Promise.resolve(rendering)
      .then(() => dispose, error => { dispose(); throw error; });
    pending.dispose = dispose;
    return pending;
  };
}

function createDataviewRenderer(dv) {
  const plugin = dv?.app?.plugins?.plugins?.dataview;
  if (!plugin || typeof dv.api?.renderValue !== 'function') {
    throw new Error('Dataview-ийн унших renderer олдсонгүй.');
  }
  const Plugin = Object.getPrototypeOf(plugin.constructor);
  const Component = Object.getPrototypeOf(Plugin);
  return createRenderer({app:dv.app,Component,parent:dv.component,MarkdownRenderer:{
    render:(_app, source, target, sourcePath, child) => dv.api.renderValue(source, target, child, sourcePath),
  }});
}

module.exports = { createRenderer, createDataviewRenderer };

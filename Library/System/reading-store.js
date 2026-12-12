'use strict';

// Only personal reading conveniences are persisted here. PROGRESS is never read or written.
const PRODUCTION_PATH = 'Library/Personal/READING.md';
const QA_PATH = 'Library/System/fixtures/READING.md';
const INITIAL_DOCUMENT = '# Миний унших тэмдэглэл\n\n'
  + 'Уншиж байсан хэсэг, хувийн тэмдэглэл, дараа унших жагсаалт. '
  + 'Энэ нь чадвар эзэмшсэн ахиц, зарцуулсан цагийн бүртгэл биш.\n';
const OPTION_KEYS = Object.freeze(['app','entries','qa','core']);

function validateOptions(options) {
  if (!options || typeof options !== 'object' || Array.isArray(options)
      || Reflect.ownKeys(options).some(key => !OPTION_KEYS.includes(key))) {
    throw new Error('Унших бүртгэлийн хадгалах тохиргоо буруу байна.');
  }
  const {app,entries,core,qa = false} = options;
  if (typeof qa !== 'boolean') throw new Error('Туршилтын сонголт true эсвэл false байна.');
  const methods = ['getAbstractFileByPath','read','create','createFolder','process'];
  if (!app?.vault || methods.some(method => typeof app.vault[method] !== 'function')) {
    throw new Error('Унших бүртгэл хадгалах vault API олдсонгүй.');
  }
  const coreMethods = ['createState','validateState','parseDocument','serializeDocument'];
  if (!core || coreMethods.some(method => typeof core[method] !== 'function')) {
    throw new Error('Унших бүртгэлийн хамгаалалтын module олдсонгүй.');
  }
  core.createState(entries);
  return {vault:app.vault,entries,core,path:qa ? QA_PATH : PRODUCTION_PATH};
}

function targetFile(context) {
  const file = context.vault.getAbstractFileByPath(context.path);
  if (file && (file.path !== context.path || Array.isArray(file.children))) {
    throw new Error('Унших бүртгэлийн замд файл олдсонгүй. Эхийг дарж хадгалаагүй.');
  }
  return file;
}

async function ensureFolder(vault, path) {
  const existing = vault.getAbstractFileByPath(path);
  if (existing) {
    if (existing.path !== path || !Array.isArray(existing.children)) throw new Error('Унших бүртгэлийн хавтасны замд өөр файл байна.');
    return;
  }
  try { await vault.createFolder(path); }
  catch (error) {
    const raced = vault.getAbstractFileByPath(path);
    if (!raced || raced.path !== path || !Array.isArray(raced.children)) throw error;
  }
}

async function ensureFile(context) {
  const existing = targetFile(context);
  if (existing) return existing;
  const parts = context.path.split('/').slice(0,-1);
  for (let index = 1; index <= parts.length; index++) {
    await ensureFolder(context.vault,parts.slice(0,index).join('/'));
  }
  const initial = context.core.serializeDocument(INITIAL_DOCUMENT,context.core.createState(context.entries),context.entries);
  try {
    const created = await context.vault.create(context.path,initial);
    if (created?.path !== context.path || Array.isArray(created.children)) throw new Error('Унших бүртгэлийн шинэ файл танигдсангүй.');
    return created;
  } catch (error) {
    const raced = targetFile(context);
    if (!raced) throw error;
    return raced;
  }
}

function createStore(options) {
  const context = validateOptions(options);
  const read = async () => {
    const file = targetFile(context);
    return file ? context.core.parseDocument(await context.vault.read(file),context.entries)
      : context.core.createState(context.entries);
  };
  const update = async transition => {
    if (typeof transition !== 'function') throw new Error('Унших бүртгэлийн өөрчлөлт function байна.');
    const file = await ensureFile(context);
    await context.vault.process(file,current => {
      const previous = context.core.parseDocument(current,context.entries);
      const next = transition(previous);
      context.core.validateState(next,context.entries);
      return context.core.serializeDocument(current,next,context.entries);
    });
    return read();
  };
  return Object.freeze({path:context.path,read,update});
}

module.exports = {PRODUCTION_PATH,QA_PATH,createStore};

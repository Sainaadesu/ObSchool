const databases = ['fullstack_m11_source', 'fullstack_m11_restore'];
export const M11_SOURCE_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_m11_source';
export function m11ConnectionOptions(url) {
  const target = new URL(url);
  if (target.protocol !== 'postgresql:' || target.hostname !== '127.0.0.1' || target.port !== '55437'
    || target.username !== 'course_student' || target.password || target.search || target.hash
    || !databases.includes(target.pathname.slice(1))) throw new Error('Only fixed local M11 fixture URLs are allowed');
  return fixedOptions(target.pathname.slice(1));
}
export function fixedOptions(database, user = 'course_student') {
  if (!(databases.includes(database) && user === 'course_student')
    && !(database === 'postgres' && user === 'course_admin')) throw new Error('Unexpected M11 fixture identity');
  return {
    host: '127.0.0.1', port: 55437, user, database, password: () => '', ssl: false,
    options: '-csearch_path=public -cstatement_timeout=5000',
    client_encoding: 'UTF8', replication: 'false', application_name: 'sainaa_m11_fixture',
    connectionTimeoutMillis: 3000,
  };
}
export function cleanPgEnvironment(source = process.env) {
  return {
    ...Object.fromEntries(Object.entries(source).filter(([key]) => !/^PG/i.test(key))),
    PGSSLMODE: 'disable', PGOPTIONS: '-csearch_path=public -cstatement_timeout=5000',
    PGCLIENTENCODING: 'UTF8', PGCONNECT_TIMEOUT: '3', PGAPPNAME: 'sainaa_m11_cli',
  };
}

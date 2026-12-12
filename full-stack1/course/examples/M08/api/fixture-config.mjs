export function fixtureConfig(raw) {
  if (typeof raw !== 'string' || raw.length === 0) throw new Error('M08_DATABASE_URL is required');
  let url;
  try { url = new URL(raw); } catch { throw new Error('Invalid M08 fixture URL'); }
  if (url.protocol !== 'postgresql:' || url.hostname !== '127.0.0.1' || url.port !== '55437' ||
      url.username !== 'course_student' || url.pathname !== '/fullstack_course' ||
      url.password !== '' || url.search !== '' || url.hash !== '') {
    throw new Error('Only the canonical passwordless local M07 fixture URL is allowed');
  }
  // Never pass the raw URL to pg: query parameters could override a separately checked target.
  return Object.freeze({ host: '127.0.0.1', port: 55437, user: 'course_student',
    database: 'fullstack_course', ssl: false, options: '-c search_path=public',
    client_encoding: 'UTF8', password: () => '' });
}

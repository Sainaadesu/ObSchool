'use strict';

// Pure presentation helpers. PROGRESS.md remains the only learner record.
const TASK_START = '<!-- study-tasks:start -->';
const TASK_END = '<!-- study-tasks:end -->';
const STATUS_LABELS = Object.freeze({
  not_started: 'Бүртгэлгүй',
  introduced: 'Үзэж байна',
  assisted: 'Тусламжтай хийсэн',
  independent: 'Өөрөө хийж баталсан',
  retained: 'Хугацааны дараа баталсан',
  needs_review: 'Давтах хэрэгтэй',
});
const RECURRENCES = Object.freeze(['', 'every day', 'every week', 'every month']);
const DAY_MS = 86400000;

function fail(message) { throw new Error(message); }

function calendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    fail('Огноог YYYY-MM-DD хэлбэрээр оруулна.');
  }
  const date = new Date(`${value}T00:00:00Z`);
  if (value.startsWith('0000-') || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    fail('Календарийн огноо буруу байна.');
  }
  return date;
}

function sourcePath(path) {
  if (typeof path !== 'string' || path.length > 1000
      || !/^(?:learning\/|full-stack\/|full-stack1\/course\/).+\.md$/.test(path)
      || /[\\:\[\]|<>`#?%\u0000-\u001f\u007f\u2028\u2029]/u.test(path)
      || path.split('/').some((part) => !part || part === '.' || part === '..' || part.trim() !== part)) {
    fail('Хичээлийн эхийн зам буруу байна.');
  }
  return path;
}

function plainTaskText(value, maxLength = 300) {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength
      || /[\[\]|<>`\u0000-\u001f\u007f\u2028\u2029]/u.test(value)
      || /[🔁📅✅🛫⏳➕🏁🔺⏫🔼🔽⏬]/u.test(value)) {
    fail('Ажлын нэрийг нэг мөр энгийн текстээр оруулна.');
  }
  return value.trim();
}

function taskLine(entry, title, due, recurrence, core, entries) {
  const known = entries.find((item) => item.id === entry.id);
  if (!known || entry.path !== known.path) fail('Энэ хичээл каталогт байхгүй байна.');
  core.getRecord(core.createState(entries), known.id, entries);
  const path = sourcePath(known.path);
  // An original heading may contain code/Markdown. The stable ID is a safe link alias.
  const label = plainTaskText(known.id, 1000);
  const text = plainTaskText(title);
  if (due !== '') calendarDate(due);
  if (!RECURRENCES.includes(recurrence)) fail('Давталтын сонголт танигдсангүй.');
  if (recurrence && !due) fail('Давтагдах ажилд эхний хийх огноо оруулна.');
  return `- [ ] #study [[${path}|${label}]] · ${text}${recurrence ? ` 🔁 ${recurrence}` : ''}${due ? ` 📅 ${due}` : ''}`;
}

function checkTaskLine(line) {
  if (typeof line !== 'string') fail('Ажлын мөр текст байна.');
  const match = /^- \[ \] #study \[\[([^|\r\n]+)\|([^\]\r\n]+)\]\] · (.+?)(?: 🔁 (every day|every week|every month))?(?: 📅 (\d{4}-\d{2}-\d{2}))?$/.exec(line);
  if (!match) fail('Ажлын мөрийн бүтэц буруу байна.');
  sourcePath(match[1]);
  plainTaskText(match[2], 1000);
  plainTaskText(match[3]);
  if (match[5]) calendarDate(match[5]);
  if (match[4] && !match[5]) fail('Давтагдах ажилд эхний хийх огноо оруулна.');
}

function appendTask(markdown, line) {
  if (typeof markdown !== 'string') fail('Ахицын файл текст байна.');
  checkTaskLine(line);
  const starts = markdown.split(TASK_START).length - 1;
  const ends = markdown.split(TASK_END).length - 1;
  const newline = markdown.includes('\r\n') ? '\r\n' : '\n';
  if (!starts && !ends) {
    const separator = !markdown ? '' : markdown.endsWith('\n') ? newline : newline + newline;
    return `${markdown}${separator}${TASK_START}${newline}${line}${newline}${TASK_END}${newline}`;
  }
  if (starts !== 1 || ends !== 1) fail('Ажлын тусгай хэсэг дутуу эсвэл давхардсан байна. Хадгалаагүй.');
  const start = markdown.indexOf(TASK_START);
  const end = markdown.indexOf(TASK_END);
  const body = markdown.slice(start + TASK_START.length, end);
  const after = markdown.slice(end + TASK_END.length);
  if (end <= start || (start > 0 && markdown[start - 1] !== '\n')
      || !/^\r?\n(?:[\s\S]*\r?\n)?$/.test(body)
      || (after && !/^\r?\n/.test(after))) {
    fail('Ажлын тусгай хэсгийн хил буруу байна. Хадгалаагүй.');
  }
  return markdown.slice(0, end) + line + newline + markdown.slice(end);
}

function fold(value) { return String(value ?? '').normalize('NFKC').toLocaleLowerCase('mn'); }

function filterEntries(entries, state, filters = {}) {
  const query = fold(filters.search).trim();
  return entries.filter((entry) => (!filters.topic || entry.topics.includes(filters.topic))
    && (!filters.course || entry.course === filters.course)
    && (!filters.status || (state.records[entry.id]?.status || 'not_started') === filters.status)
    && (!query || fold([entry.id, entry.title, entry.course, entry.courseTitle, ...entry.topics].join(' ')).includes(query)));
}

function projection(state, entry, core, entries) {
  const record = core.getRecord(state, entry.id, entries);
  return {
    learning_status: STATUS_LABELS[record.status],
    review_date: record.reviewDate,
    study_minutes: state.sessions.filter((session) => session.entryId === entry.id)
      .reduce((total, session) => total + session.minutes, 0),
    progress_projection: true,
  };
}

function weekBars(state, todayISO) {
  const today = calendarDate(todayISO).getTime();
  if (!state || !Array.isArray(state.sessions)) fail('Суултын бүртгэл жагсаалт байна.');
  for (const session of state.sessions) {
    calendarDate(session.date);
    if (!Number.isInteger(session.minutes) || session.minutes < 1 || session.minutes > 600) {
      fail('Суралцсан хугацаа 1–600 бүхэл минут байна.');
    }
  }
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today - (6 - index) * DAY_MS).toISOString().slice(0, 10);
    return { date, minutes: state.sessions.filter((session) => session.date === date)
      .reduce((total, session) => total + session.minutes, 0) };
  });
}

function localToday(date = new Date()) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime()) || date.getFullYear() < 1 || date.getFullYear() > 9999) {
    fail('Өнөөдрийн огноо танигдсангүй.');
  }
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
}

module.exports = { TASK_START, TASK_END, STATUS_LABELS, RECURRENCES,
  sourcePath, taskLine, appendTask, filterEntries, projection, weekBars, localToday };

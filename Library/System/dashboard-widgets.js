'use strict';

function element(ctx, parent, tag, className, text) {
  const value = ctx.document.createElement(tag);
  if (className) value.className = className;
  if (text !== undefined) value.textContent = String(text);
  parent.appendChild(value);
  return value;
}

function renderCourseProgress(ctx, parent) {
  const course = ctx.overview.activeCourse;
  if (!course) return;
  const area = element(ctx, parent, 'div', 'cl-course-progress');
  element(ctx, area, 'span', 'cl-muted', `${course.id} · ${course.mastered} / ${course.total} хичээлийг баталсан`);
  const segments = element(ctx, area, 'div', 'cl-course-segments');
  for (const item of course.entries) {
    const segment = element(ctx, segments, 'span', 'cl-course-segment');
    segment.dataset.status = item.status;
    segment.title = `${item.entry.id} · ${ctx.data.STATUS_LABELS[item.status]}`;
    segment.setAttribute('aria-label', segment.title);
  }
}

function renderDayStrip(ctx, parent) {
  const area = element(ctx, parent, 'section', 'cl-week-strip');
  const heading = element(ctx, area, 'div', 'cl-section-heading');
  element(ctx, heading, 'h2', '', 'Сүүлийн 7 өдөр');
  element(ctx, heading, 'span', 'cl-muted', `Өнөөдөр ${ctx.overview.todayMinutes} мин`);
  const strip = element(ctx, area, 'div', 'cl-day-strip');
  for (const day of ctx.data.weekBars(ctx.state, ctx.today)) {
    const tile = element(ctx, strip, 'div', 'cl-day-tile');
    tile.dataset.active = String(day.minutes > 0);
    tile.dataset.today = String(day.date === ctx.today);
    element(ctx, tile, 'span', 'cl-muted', day.date.slice(5));
    element(ctx, tile, 'strong', 'cl-day-minutes', day.minutes);
    element(ctx, tile, 'span', 'cl-muted', 'мин');
  }
}

function renderCalendar(ctx, parent) {
  const area = element(ctx, parent, 'section', 'cl-calendar-panel');
  const heading = element(ctx, area, 'div', 'cl-section-heading');
  element(ctx, heading, 'h2', '', 'Суралцсан өдрүүд');
  element(ctx, heading, 'span', 'cl-muted', 'Сүүлийн 12 долоо хоног');
  const frame = element(ctx, area, 'div', 'cl-heat-frame');
  const weekdays = element(ctx, frame, 'div', 'cl-heat-weekdays');
  for (const day of ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня']) element(ctx, weekdays, 'span', '', day);
  const heatmap = element(ctx, frame, 'div', 'cl-heatmap');
  heatmap.setAttribute('role', 'list');
  heatmap.setAttribute('aria-label', 'Өдөр бүр бүртгэсэн минут');
  for (const day of ctx.overview.heatmap) {
    const cell = element(ctx, heatmap, 'span', 'cl-heat-cell');
    cell.dataset.level = String(day.level);
    cell.dataset.future = String(day.future);
    cell.title = `${day.date} · ${day.future ? 'Ирээдүйн өдөр' : `${day.minutes} минут`}`;
    cell.setAttribute('role', 'listitem');
    cell.setAttribute('aria-label', cell.title);
  }
  const legend = element(ctx, area, 'div', 'cl-heat-legend');
  element(ctx, legend, 'span', 'cl-muted', '0');
  for (const level of [0, 1, 2, 3, 4]) {
    const cell = element(ctx, legend, 'span', 'cl-heat-cell');
    cell.dataset.level = String(level);
    cell.title = ['0', '1–29', '30–59', '60–119', '120+'][level] + ' минут';
  }
  element(ctx, legend, 'span', 'cl-muted', '120+ мин');
  const totals = element(ctx, area, 'p', 'cl-muted');
  totals.textContent = `${ctx.overview.totalStudyDays} өдөр бүртгэлтэй · ${ctx.overview.streak} өдөр дараалан`;
}

function renderStatuses(ctx, parent) {
  const course = ctx.overview.activeCourse;
  const area = element(ctx, parent, 'section', 'cl-course-panel');
  element(ctx, area, 'h2', '', course ? `${course.id} · Миний төлөв` : 'Миний төлөв');
  if (!course) { element(ctx, area, 'p', 'cl-muted', 'Хичээл сонгоод эхэлнэ.'); return; }
  const list = element(ctx, area, 'div', 'cl-status-breakdown');
  for (const status of ctx.core.STATUSES) {
    const row = element(ctx, list, 'div', 'cl-status-row');
    row.dataset.status = status;
    element(ctx, row, 'span', 'cl-status-dot');
    element(ctx, row, 'span', '', ctx.data.STATUS_LABELS[status]);
    element(ctx, row, 'strong', '', course.entries.filter(item => item.status === status).length);
  }
}

function renderCourses(ctx, parent) {
  const area = element(ctx, parent, 'section', 'cl-courses-progress');
  element(ctx, area, 'h2', '', 'Курсийн явц');
  for (const course of ctx.overview.courses) {
    const row = element(ctx, area, 'div', 'cl-course-row');
    const title = element(ctx, row, 'button', 'cl-course-title', `${course.id} · ${course.title}`);
    title.type = 'button';
    title.addEventListener('click', () => ctx.openCourse(course.id));
    element(ctx, row, 'span', 'cl-muted', `${course.mastered} / ${course.total} баталсан · ${course.minutes} мин`);
    const meter = element(ctx, row, 'div', 'cl-course-meter');
    const fill = element(ctx, meter, 'span');
    fill.style.width = `${course.total ? course.mastered / course.total * 100 : 0}%`;
  }
  if (!ctx.overview.courses.length) element(ctx, area, 'p', 'cl-muted', 'Эхлэх хичээлээ сонгоорой.');
}

function renderMonitoring(ctx, parent) {
  const grid = element(ctx, parent, 'div', 'cl-progress-grid');
  renderCalendar(ctx, grid);
  renderStatuses(ctx, grid);
  renderCourses(ctx, parent);
}

module.exports = { renderCourseProgress, renderDayStrip, renderMonitoring };

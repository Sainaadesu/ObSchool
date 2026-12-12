'use strict';

// Read-only views of explicit records and sessions. No inferred learner evidence.
const DAY_MS = 86400000;
const MASTERED = new Set(['independent', 'retained']);

function isoDate(milliseconds) {
  return new Date(milliseconds).toISOString().split('T')[0];
}

function mondayOf(milliseconds) {
  const weekday = (new Date(milliseconds).getUTCDay() + 6) % 7;
  return milliseconds - weekday * DAY_MS;
}

function intensity(minutes) {
  if (minutes === 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

function aggregateSessions(sessions) {
  return sessions.reduce((result, session) => {
    const previous = result.days[session.date] || { minutes:0, sessions:0 };
    return {
      days:{ ...result.days, [session.date]:{
        minutes:previous.minutes + session.minutes,
        sessions:previous.sessions + 1,
      } },
      minutesByEntry:{ ...result.minutesByEntry,
        [session.entryId]:(result.minutesByEntry[session.entryId] || 0) + session.minutes },
    };
  }, { days:{}, minutesByEntry:{} });
}

function heatmap(days, today) {
  const start = mondayOf(today) - 77 * DAY_MS;
  return Array.from({ length:84 }, (_, index) => {
    const timestamp = start + index * DAY_MS;
    const date = isoDate(timestamp);
    const activity = days[date] || { minutes:0, sessions:0 };
    return { date, minutes:activity.minutes, sessions:activity.sessions,
      level:intensity(activity.minutes), weekday:index % 7, weekIndex:Math.floor(index / 7),
      future:timestamp > today };
  });
}

function currentStreak(days, today) {
  let cursor = days[isoDate(today)] ? today : today - DAY_MS;
  let count = 0;
  while (days[isoDate(cursor)]) {
    count++;
    cursor -= DAY_MS;
  }
  return count;
}

function summarizeCourse(id, state, entries, minutesByEntry) {
  const lessons = entries.filter(entry => entry.course === id).map(entry => ({
    entry,
    status:state.records[entry.id]?.status || 'not_started',
    minutes:minutesByEntry[entry.id] || 0,
  }));
  return { id, title:lessons[0].entry.courseTitle || id, total:lessons.length,
    started:lessons.filter(lesson => lesson.status !== 'not_started').length,
    mastered:lessons.filter(lesson => MASTERED.has(lesson.status)).length,
    minutes:lessons.reduce((sum, lesson) => sum + lesson.minutes, 0), entries:lessons };
}

function courseProgress(state, entries, minutesByEntry) {
  const activeEntry = entries.find(entry => entry.id === state.activeId);
  const all = [...new Set(entries.map(entry => entry.course))]
    .map(id => summarizeCourse(id, state, entries, minutesByEntry));
  const activeCourse = all.find(course => course.id === activeEntry?.course) || null;
  const others = all.filter(course => course !== activeCourse && (course.started > 0 || course.minutes > 0));
  return { activeCourse, courses:activeCourse ? [activeCourse, ...others] : others };
}

function recentSessions(sessions, entries) {
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  // Sort a new array. Equal-day entries retain explicit newest-input ordering.
  return sessions.map((session, index) => ({ session, index }))
    .sort((left, right) => right.session.date.localeCompare(left.session.date) || right.index - left.index)
    .slice(0, 8).map(({ session }) => ({ ...session, entry:byId.get(session.entryId) }));
}

function buildOverview(state, entries, todayISO, core) {
  // The canonical core validates state, catalog references and calendar dates.
  core.summarize(state, entries, todayISO);
  const today = Date.parse(`${todayISO}T00:00:00Z`);
  const monday = isoDate(mondayOf(today));
  const sessions = state.sessions.filter(session => session.date <= todayISO);
  const { days, minutesByEntry } = aggregateSessions(sessions);
  const weekDays = Object.keys(days).filter(date => date >= monday && date <= todayISO);
  return {
    todayMinutes:days[todayISO]?.minutes || 0,
    weekMinutes:weekDays.reduce((sum, date) => sum + days[date].minutes, 0),
    totalMinutes:sessions.reduce((sum, session) => sum + session.minutes, 0),
    activeDaysThisWeek:weekDays.length,
    totalStudyDays:Object.keys(days).length,
    streak:currentStreak(days, today),
    heatmap:heatmap(days, today),
    ...courseProgress(state, entries, minutesByEntry),
    recentSessions:recentSessions(sessions, entries),
  };
}

module.exports = { buildOverview };

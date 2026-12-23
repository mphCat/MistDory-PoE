/* Pure release-clock and snapshot contracts shared by browser and offline checks. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MistGameInfoUtils = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  function calendarDay(value, timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(value);
    const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return Date.UTC(Number(fields.year), Number(fields.month) - 1, Number(fields.day));
  }
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
    const parsed = new Date(value + 'T00:00:00Z');
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }
  function releaseClock(release, now = Date.now()) {
    if (!Number.isFinite(Number(now))) throw new Error('Invalid clock time');
    if (release.precision === 'date') {
      if (!validDate(release.date) || release.instant != null) throw new Error('Date-only release must not contain a launch instant');
      const days = Math.round((Date.parse(release.date + 'T00:00:00Z') - calendarDay(Number(now), release.timeZone)) / 86400000);
      return { mode: 'date', state: days > 0 ? 'upcoming' : days === 0 ? 'date-arrived' : 'date-passed', days: Math.max(0, days) };
    }
    if (release.precision !== 'instant' || !/(?:Z|[+-]\d{2}:\d{2})$/.test(release.instant || '')) throw new Error('Exact release requires an explicit timezone offset');
    const target = Date.parse(release.instant);
    if (!Number.isFinite(target)) throw new Error('Invalid release instant');
    const total = Math.max(0, Math.ceil((target - Number(now)) / 1000));
    return { mode: 'instant', state: target > Number(now) ? 'upcoming' : 'time-arrived', days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
  }
  function upcomingRelease(data, game, now = Date.now()) {
    const releases = data.releases || (data.release ? [data.release] : []);
    return releases.filter(release => release.game === game &&
      release.sources.some(id => ['official', 'official-video'].includes(data.sources?.[id]?.kind)) &&
      releaseClock(release, now).state === 'upcoming')
      .sort((a, b) => a.date.localeCompare(b.date) || String(a.instant || '').localeCompare(String(b.instant || '')))[0] || null;
  }
  function validateSnapshot(data) {
    if (!data || data.schemaVersion !== 1 || !validDate(data.inspectedAt)) throw new Error('Invalid game-information snapshot');
    const source = id => {
      const value = data.sources?.[id];
      if (!value || !['official','official-video','database','interview-summary','prediction'].includes(value.kind) || !value.label) throw new Error('Unknown source: ' + id);
      if (value.inspectedAt != null) {
        if (!validDate(value.inspectedAt) || !value.patch || !value.inspectionTimeZone) throw new Error('Invalid source inspection');
        calendarDay(Date.now(), value.inspectionTimeZone);
      }
      const url = new URL(value.url);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Unsafe source URL');
    };
    const checkSources = list => { if (!Array.isArray(list) || !list.length) throw new Error('Missing provenance'); list.forEach(source); };
    Object.keys(data.sources || {}).forEach(source);
    for (const game of ['poe1','poe2']) {
      const info = data.games?.[game];
      if (!info?.name || !info.patch || !info.expansion || !Array.isArray(info.leagues) || !info.leagues.length) throw new Error('Missing game status');
      if (info.inspectedAt != null) {
        if (!validDate(info.inspectedAt) || !info.inspectionTimeZone) throw new Error('Invalid game inspection');
        calendarDay(Date.now(), info.inspectionTimeZone);
      }
      if (!info.leagues.every(league => league.name && league.patch && ['league','event'].includes(league.kind))) throw new Error('Invalid league/event');
      checkSources(info.sources);
    }
    if (data.releases != null && !Array.isArray(data.releases)) throw new Error('Invalid releases');
    for (const release of data.releases || (data.release ? [data.release] : [])) {
      if (!['poe1','poe2'].includes(release.game) || !release.version || !release.league || !release.zoneLabel || !validDate(release.date)) throw new Error('Invalid release');
      calendarDay(Date.now(), release.timeZone);
      if (release.precision === 'instant' && calendarDay(Date.parse(release.instant), release.timeZone) !== Date.parse(release.date + 'T00:00:00Z')) throw new Error('Launch instant must match the announced local date');
      releaseClock(release); checkSources(release.sources);
    }
    const ids = new Set();
    for (const topic of data.topics || []) {
      if (!/^[a-z][a-z0-9-]*$/.test(topic.id) || ids.has(topic.id) || !topic.title || !topic.patch || topic.status !== 'announced') throw new Error('Invalid topic');
      ids.add(topic.id);
      for (const lang of ['en','vi']) if (!topic.summary?.[lang] || !topic.details?.[lang]) throw new Error('Missing localized topic');
      checkSources(topic.sources);
    }
    if (!['army','strongholds','commanders'].every(id => ids.has(id))) throw new Error('Missing launch topic');
    return true;
  }
  return { releaseClock, upcomingRelease, validateSnapshot };
});

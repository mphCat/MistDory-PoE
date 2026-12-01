'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { releaseClock, validateSnapshot } = require('../js/game-info-utils.js');
const snapshot = require('../data/game-info.json');
const copy = () => structuredClone(snapshot);

test('source snapshot distinguishes current patch, coexisting leagues and future release', () => {
  assert.equal(validateSnapshot(snapshot), true);
  assert.equal(snapshot.games.poe1.patch, '3.30');
  assert.equal(snapshot.games.poe2.patch, '0.5.5');
  assert.deepEqual(snapshot.games.poe2.leagues.map(x => [x.name, x.kind]), [['Runes of Aldur','league'],['Forbidden Rites','event']]);
  assert.equal(snapshot.release.version, '1.0');
  assert.equal(snapshot.release.precision, 'date');
  assert.equal(snapshot.release.instant, null);
  assert.equal(snapshot.sources.interviews.kind, 'interview-summary');
});
test('date-only countdown uses announced timezone calendar dates, not elapsed 24-hour periods', () => {
  const release = snapshot.release;
  assert.equal(releaseClock(release, Date.parse('2026-12-01T07:59:59Z')).days, 11); // Still Nov 30 PST.
  assert.equal(releaseClock(release, Date.parse('2026-12-01T08:00:00Z')).days, 10);
  assert.deepEqual(releaseClock(release, Date.parse('2026-12-11T08:00:00Z')), { mode:'date', state:'date-arrived', days:0 });
  assert.equal(releaseClock(release, Date.parse('2026-12-12T08:00:00Z')).state, 'date-passed');
  assert.equal(releaseClock(release, Date.parse('2026-12-15T08:00:00Z')).days, 0);
});
test('exact countdown derives remaining time from current clock and never says servers are live', () => {
  const release = { ...snapshot.release, precision:'instant', instant:'2026-12-11T19:00:00Z' }; // Synthetic fixture, not an official hour.
  assert.deepEqual(releaseClock(release, Date.parse('2026-12-10T17:57:57Z')), { mode:'instant', state:'upcoming', days:1, hours:1, minutes:2, seconds:3 });
  assert.equal(releaseClock(release, Date.parse('2026-12-11T18:59:59.100Z')).seconds, 1);
  assert.equal(releaseClock(release, Date.parse('2026-12-11T19:00:00Z')).state, 'time-arrived');
  assert.equal(releaseClock(release, Date.parse('2026-12-12T19:00:00Z')).days, 0);
});
test('invalid precision, timezone, dates, provenance and unsafe sources fail closed', () => {
  let value=copy(); value.release.instant='2026-12-11T00:00:00Z'; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.release.date='2026-02-30'; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.release.timeZone='Bad/Zone'; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.release.precision='instant'; value.release.instant='2026-12-11T12:00:00'; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.topics[0].sources=['missing']; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.topics[0].summary.vi=''; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.sources.reveal.url='javascript:alert(1)'; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.sources.reveal.url='https://user:password@example.com/'; assert.throws(()=>validateSnapshot(value));
});
test('launch hub is packaged and uses local scripts with production CSP', () => {
  const root=path.join(__dirname,'..');
  for(const filename of ['scripts/prepare-pages.cjs','scripts/preview-live.cjs']) assert.match(fs.readFileSync(path.join(root,filename),'utf8'),/poe2\.html/);
  const html=fs.readFileSync(path.join(root,'poe2.html'),'utf8');
  assert.match(html,/data-poe2-topics/); assert.match(html,/Content-Security-Policy/);
  assert.match(html,/js\/game-info-utils\.js/); assert.match(html,/js\/game-info\.js/);
});

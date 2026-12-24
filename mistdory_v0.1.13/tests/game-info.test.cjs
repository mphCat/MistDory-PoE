'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { releaseClock, upcomingRelease, validateSnapshot } = require('../js/game-info-utils.js');
const snapshot = require('../data/game-info.json');
// Legacy release validation uses its own schedule; production releases are checked separately.
const copy = () => { const value = structuredClone(snapshot); delete value.releases; return value; };

test('Up Next requires a future official release for the selected game', () => {
  const value = copy();
  const before = Date.parse('2026-12-11T07:59:59Z');
  assert.equal(upcomingRelease(value, 'poe1', before), null);
  assert.equal(upcomingRelease(value, 'poe2', before), value.release);
  assert.equal(upcomingRelease(value, 'poe2', Date.parse('2026-12-11T08:00:00Z')), null);
  assert.equal(upcomingRelease(value, 'poe2', Date.parse('2026-12-12T08:00:00Z')), null);
  value.releases = [{ ...value.release, game:'poe1', precision:'instant', instant:'2026-12-11T19:00:00Z' }];
  assert.equal(validateSnapshot(value), true);
  assert.equal(upcomingRelease(value, 'poe2', before), null);
  assert.equal(upcomingRelease(value, 'poe1', Date.parse('2026-12-11T18:59:59Z')), value.releases[0]);
  assert.equal(upcomingRelease(value, 'poe1', Date.parse('2026-12-11T19:00:00Z')), null);
  value.releases[0].sources = ['poedb'];
  assert.equal(upcomingRelease(value, 'poe1', before), null);
  value.releases = [];
  assert.equal(validateSnapshot(value), true);
  assert.equal(upcomingRelease(value, 'poe1', before), null);
  delete value.release;
  assert.equal(validateSnapshot(value), true);
});

test('source snapshot distinguishes current patch, coexisting leagues and future release', () => {
  assert.equal(validateSnapshot(snapshot), true);
  assert.equal(snapshot.games.poe1.patch, '3.30.0f');
  assert.equal(snapshot.games.poe2.patch, '1.0.1');
  assert.deepEqual(snapshot.games.poe2.leagues.map(x => [x.name, x.kind]), [['Conquerors of Wraeclast','league']]);
  assert.equal(snapshot.games.poe2.inspectedAt, '2026-12-24');
  assert.equal(snapshot.sources.poe2patch.url, 'https://pathofexile2.com/community/post/24252');
  assert.equal(snapshot.sources.poe2hotfix.url, 'https://pathofexile2.com/community/post/25389');
  assert.equal(snapshot.release.version, '1.0');
  assert.equal(snapshot.release.precision, 'date');
  assert.equal(snapshot.release.instant, null);
  assert.equal(snapshot.sources.interviews.kind, 'interview-summary');
});
test('announced castle weapon event expires without changing current patch or league', () => {
  const event = upcomingRelease(snapshot, 'poe2', Date.parse('2026-12-24T07:20:30Z'));
  assert.equal(event.league, 'Weapons of Mass Corruption');
  assert.equal(event.instant, '2026-12-26T19:00:00Z');
  assert.equal(event.precision, 'instant');
  assert.deepEqual(event.sources, ['weapons']);
  assert.equal(upcomingRelease(snapshot, 'poe1', Date.parse('2026-12-24T07:20:30Z')), null);
  assert.equal(upcomingRelease(snapshot, 'poe2', Date.parse(event.instant)), null);
  assert.equal(snapshot.games.poe2.patch, '1.0.1');
  assert.equal(snapshot.games.poe2.leagues[0].name, 'Conquerors of Wraeclast');
});
test('date-only countdown uses announced timezone calendar dates, not elapsed 24-hour periods', () => {
  const release = snapshot.release;
  assert.equal(releaseClock(release, Date.parse('2026-12-01T07:59:59Z')).days, 11); // Still Nov 30 PST.
  assert.equal(releaseClock(release, Date.parse('2026-12-01T08:00:00Z')).days, 10);
  assert.deepEqual(releaseClock(release, Date.parse('2026-12-11T08:00:00Z')), { mode:'date', state:'date-arrived', days:0 });
  assert.equal(releaseClock(release, Date.parse('2026-12-12T08:00:00Z')).state, 'date-passed');
  assert.equal(releaseClock(release, Date.parse('2026-12-15T08:00:00Z')).days, 0);
});
test('refreshed game snapshot retains official full-release provenance and inspection dates', () => {
  assert.equal(snapshot.inspectedAt, '2026-12-03');
  assert.equal(snapshot.sources.fullrelease.url, 'https://pathofexile2.com/fullrelease');
  assert.equal(snapshot.sources.fullrelease.kind, 'official');
  assert.equal(snapshot.sources.fullrelease.patch, '1.0');
  assert.equal(snapshot.sources.fullrelease.inspectedAt, '2026-12-03');
  assert.equal(snapshot.sources.fullrelease.inspectionTimeZone, 'Asia/Ho_Chi_Minh');
  for (const id of ['campaign','classes','reforging','release-updates']) {
    const topic = snapshot.topics.find(value => value.id === id);
    assert.equal(topic.status, 'announced');
    assert.deepEqual(topic.sources, ['fullrelease']);
    assert.ok(topic.summary.en && topic.summary.vi && topic.details.en && topic.details.vi);
  }
  let value=copy(); value.sources.fullrelease.inspectedAt='2026-02-30'; assert.throws(()=>validateSnapshot(value));
  value=copy(); value.sources.fullrelease.inspectionTimeZone='Bad/Zone'; assert.throws(()=>validateSnapshot(value));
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
test('compatibility route stays packaged while launch information belongs to selected-game content', () => {
  const root=path.join(__dirname,'..');
  for(const filename of ['scripts/prepare-pages.cjs','scripts/preview-live.cjs']) assert.match(fs.readFileSync(path.join(root,filename),'utf8'),/poe2\.html/);
  const html=fs.readFileSync(path.join(root,'poe2.html'),'utf8');
  assert.match(html,/Content-Security-Policy/); assert.match(html,/js\/poe2-redirect\.js/);
  assert.doesNotMatch(html,/data-poe2-topics|data-poe2-hub-link|view-counter\.js/);
  const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.match(home,/id="game-status" data-game-status/);
  assert.doesNotMatch(home,/data-poe2-hub-link|class="release-banner"/);
});
test('legacy hub redirect preserves allowed topic and language while fixing same-origin destination', () => {
  const vm=require('node:vm');
  const script=fs.readFileSync(path.join(__dirname,'../js/poe2-redirect.js'),'utf8');
  function destination(input,lang){let redirected;const fallback={};vm.runInNewContext(script,{URL,window:{location:{href:input,replace:value=>{redirected=value;}},MistI18n:{getLanguage:()=>lang}},document:{getElementById:()=>fallback}});assert.equal(fallback.href,redirected);return new URL(redirected);}
  let result=destination('https://example.com/site/poe2.html?game=poe1&next=https://evil.test/#commanders','vi');
  assert.equal(result.href,'https://example.com/site/index.html?game=poe2&lang=vi#commanders');
  result=destination('https://example.com/site/poe2.html#unknown','en');assert.equal(result.hash,'#launch');
  for (const id of ['campaign','classes','reforging','release-updates']) {
    result=destination('https://example.com/site/poe2.html#'+id,'vi');
    assert.equal(result.hash,'#'+id);
    assert.equal(result.searchParams.get('game'),'poe2');
  }
});

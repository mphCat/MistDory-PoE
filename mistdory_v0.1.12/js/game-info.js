/* Snapshot-driven game status and PoE 2 launch overview. No live scraping. */
(() => {
  'use strict';
  const hosts = document.querySelectorAll('[data-game-status]');
  if (!hosts.length) return;
  const I = window.MistI18n, U = window.MistGameInfoUtils;
  const vi = () => I.getLanguage() === 'vi';
  const copy = (en, vn) => vi() ? vn : en;
  I.addTranslations({ 'MistDory — PoE 2 1.0': 'MistDory — PoE 2 1.0', 'Game status': 'Trạng thái game', 'PoE 2 · 1.0': 'PoE 2 · 1.0', 'PoE 2 launch hub': 'Trung tâm ra mắt PoE 2', 'PoE 2 · The road to 1.0': 'PoE 2 · Hướng tới 1.0', 'Armies. Strongholds. A new Atlas story.': 'Đội quân. Thành trì. Cốt truyện Atlas mới.', 'A sourced overview of what GGG announced for Conquerors of Wraeclast.': 'Tổng quan có dẫn nguồn về nội dung GGG công bố cho Conquerors of Wraeclast.', 'Launch overview': 'Tổng quan ra mắt', 'Army': 'Army · Đội quân', 'Strongholds': 'Strongholds · Thành trì', 'Commanders': 'Commanders · Chỉ huy' });
  let snapshot, timer, loading = false, initialAnchorPending = true, launchDetailsOpen = false, renderSequence = 0, selectedRealm = window.MistSite.getRealm();
  const topicAnchors = ['army','strongholds','commanders','campaign','classes','reforging','release-updates','sources'];
  let activeRelease = null;
  I.addTranslations({ 'Complete Campaign': 'Chiến dịch hoàn chỉnh', 'Shadow & Duelist': 'Shadow và Duelist', 'Reforging': 'Reforging · Tái rèn', 'More in 1.0': 'Các cập nhật khác trong 1.0' });
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function sourceLinks(ids) {
    const row = el('div', null, 'game-source-links');
    for (const id of ids) {
      const source = snapshot.sources[id];
      const a = el('a', source.label);
      a.href = source.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      row.append(a);
    }
    return row;
  }
  function renderStatus() {
    const existingDetails = document.getElementById('poe2-details');
    if (existingDetails) launchDetailsOpen = existingDetails.open;
    clearInterval(timer);
    document.querySelectorAll('[data-game-status]').forEach(host => {
      host.replaceChildren();
      const game = snapshot.games[selectedRealm];
      const card = el('article', null, 'game-status-card'); card.dataset.statusGame = selectedRealm;
      const heading = el('div', null, 'game-status-heading');
      heading.append(el('h2', 'GGG Post'), el('p', copy('Current patch', 'Patch hiện hành') + ' · ' + game.patch, 'game-patch'));
      card.append(heading, el('p', copy('Expansion', 'Bản mở rộng') + ' · ' + game.expansion, 'game-status-detail'));
      const list = el('ul', null, 'game-league-list');
      for (const league of game.leagues) list.append(el('li', (league.kind === 'event' ? copy('Event', 'Sự kiện') : 'League') + ' · ' + league.name + ' · ' + league.patch));
      card.append(list, sourceLinks(game.sources), el('p', copy('Source snapshot checked', 'Đối chiếu nguồn ngày') + ' · ' + (game.inspectedAt || snapshot.inspectedAt), 'game-inspected'));
      const nextRelease = U.upcomingRelease(snapshot, selectedRealm);
      if (nextRelease) {
        const release = el('section', null, 'release-banner'); release.dataset.releaseBanner = ''; release.id = 'launch';
        card.append(release);
      }
      if (selectedRealm === 'poe2') {
        const details = el('details', null, 'game-launch-details'); details.id = 'poe2-details'; details.open = launchDetailsOpen;
        details.append(el('summary', copy('1.0 · Campaign, new classes & Conquerors of Wraeclast', '1.0 · Chiến dịch, class mới và Conquerors of Wraeclast')));
        const topics = el('div'); topics.dataset.poe2Topics = ''; details.append(topics); card.append(details);
        details.addEventListener('toggle', () => { launchDetailsOpen = details.open; });
      }
      host.append(card);
    });
    renderRelease();
    if (selectedRealm === 'poe2') renderTopics();
  }
  function clockText(release) {
    const value = U.releaseClock(release);
    if (value.state === 'date-arrived') return copy('The announced date has arrived. Check GGG for server status.', 'Đã đến ngày công bố. Xem GGG để biết trạng thái server.');
    if (value.state === 'date-passed') return copy('The announced date has passed. Check GGG for the latest status.', 'Đã qua ngày công bố. Xem GGG để biết trạng thái mới nhất.');
    if (value.state === 'time-arrived') return copy('The announced time has arrived. Check GGG for server status.', 'Đã đến giờ công bố. Xem GGG để biết trạng thái server.');
    if (value.mode === 'date') return vi() ? `Còn ${value.days} ngày lịch theo ${release.zoneLabel}` : `${value.days} calendar days to go · ${release.zoneLabel}`;
    return vi() ? `${value.days} ngày · ${value.hours} giờ · ${value.minutes} phút · ${value.seconds} giây` : `${value.days}d · ${value.hours}h · ${value.minutes}m · ${value.seconds}s`;
  }
  function updateClocks() {
    if (!snapshot) return;
    const release = U.upcomingRelease(snapshot, selectedRealm);
    if (release && release !== activeRelease) { renderStatus(); return; }
    if (!release) {
      document.querySelectorAll('[data-release-banner]').forEach(node => node.remove());
      clearInterval(timer);
      return;
    }
    document.querySelectorAll('[data-release-clock]').forEach(node => {
      const next = clockText(release);
      if (node.textContent !== next) node.textContent = next;
    });
  }
  function renderRelease() {
    const release = U.upcomingRelease(snapshot, selectedRealm);
    activeRelease = release;
    if (!release) { clearInterval(timer); return; }
    document.querySelectorAll('[data-release-banner]').forEach(host => {
      host.replaceChildren();
      host.append(el('p', copy('UP NEXT', 'SẮP TỚI') + ' · ' + snapshot.games[selectedRealm].name.toUpperCase(), 'game-kicker'), el('h3', release.version + ' · ' + release.league));
      const body = el('div', null, 'release-details');
      const date = el('time', new Intl.DateTimeFormat(I.getLocale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(release.date + 'T12:00:00Z')) + ' · ' + release.zoneLabel);
      date.dateTime = release.date; body.append(date);
      const clock = el('p', '', 'release-clock'); clock.dataset.releaseClock = ''; body.append(clock);
      if (release.precision === 'date') {
        body.append(el('p', copy('Launch hour not verified. Calendar days use ', 'Chưa xác minh giờ mở server. Ngày lịch tính theo ') + release.zoneLabel + copy('; this is not a server-open countdown.', '; đây không phải đếm ngược giờ mở server.'), 'release-precision'));
      } else {
        for (const zone of ['Asia/Ho_Chi_Minh', 'UTC']) {
          body.append(el('p', new Intl.DateTimeFormat(I.getLocale(), { dateStyle: 'medium', timeStyle: 'long', timeZone: zone }).format(new Date(release.instant)) + (zone === 'Asia/Ho_Chi_Minh' ? ' · GMT+7' : ' · UTC'), 'release-precision'));
        }
      }
      body.append(sourceLinks(release.sources)); host.append(body);
    });
    updateClocks(); clearInterval(timer);
    timer = setInterval(updateClocks, release.precision === 'instant' ? 1000 : 60000);
  }
  function renderTopics() {
    document.querySelectorAll('[data-poe2-topics]').forEach(host => {
      host.replaceChildren();
      host.append(el('p', copy('Announced for 1.0 · not a tested strategy. Earlier source snapshot: ', 'Được công bố cho 1.0 · chưa phải chiến thuật đã thử nghiệm. Bản nguồn trước đó: ') + snapshot.inspectedAt, 'game-info-notice'));
      const official = snapshot.sources.fullrelease;
      if (official) host.append(el('p', copy('Full Release page checked: ', 'Đối chiếu trang Full Release: ') + official.inspectedAt + ' · GMT+7', 'game-info-notice'));
      for (const topic of snapshot.topics) {
        const card = el('section', null, 'game-topic'); card.id = topic.id;
        card.append(el('p', copy('GGG announcement · patch ', 'GGG công bố · patch ') + topic.patch, 'game-kicker'), el('h4', I.t(topic.title)), el('p', topic.summary[I.getLanguage()], 'game-topic-summary'), el('p', topic.details[I.getLanguage()]), sourceLinks(topic.sources));
        host.append(card);
      }
      const notes = el('section', null, 'game-topic game-source-notes'); notes.id = 'sources';
      notes.append(el('h4', copy('Follow the reveal', 'Theo dõi bản công bố')), el('p', copy('GGG is the source for the announcement; PoE2DB provides a reference overview. Its interview page includes automatic transcripts and secondhand recaps, not final patch notes. The summaries describe announced content, not live or tested behavior.', 'GGG là nguồn công bố; PoE2DB cung cấp tổng quan tra cứu. Trang phỏng vấn có bản chép tự động và nội dung thuật lại gián tiếp, chưa phải patch notes cuối cùng. Các tóm tắt mô tả nội dung được công bố, chưa phải cơ chế đang live hay đã thử nghiệm.')), sourceLinks(['fullrelease', 'keynote', 'conquerors', 'interviews'])); host.append(notes);
    });
  }
  function render(preserveScroll = false) {
    if (!snapshot) return;
    const sequence = ++renderSequence;
    const scrollY = window.scrollY;
    const headerBottom = document.querySelector('.nav').getBoundingClientRect().bottom;
    const visibleTopic = preserveScroll ? Array.from(document.querySelectorAll('.game-topic')).filter(topic => topic.getBoundingClientRect().bottom > headerBottom && topic.getBoundingClientRect().top < innerHeight).sort((a,b) => Math.abs(a.getBoundingClientRect().top - headerBottom) - Math.abs(b.getBoundingClientRect().top - headerBottom))[0] : null;
    const previousTop = visibleTopic?.getBoundingClientRect().top;
    renderStatus(); I.apply();
    if (initialAnchorPending) { initialAnchorPending = false; requestAnimationFrame(scrollToTopic); }
    else if (preserveScroll) document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (sequence !== renderSequence) return;
      measureHeader();
      const replacement = visibleTopic && document.getElementById(visibleTopic.id);
      const nextTop = document.querySelector('.nav').getBoundingClientRect().bottom + Math.max(20, previousTop - headerBottom);
      if (replacement && previousTop < innerHeight) window.scrollBy(0, replacement.getBoundingClientRect().top - nextTop);
      else window.scrollTo(0, scrollY);
    }));
  }
  function scrollToTopic() {
    const id = window.location.hash.slice(1);
    if (!['game-status','launch',...topicAnchors].includes(id)) return;
    if (topicAnchors.includes(id)) {
      const details = document.getElementById('poe2-details');
      if (details) { details.open = true; launchDetailsOpen = true; }
    }
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }
  function measureHeader() {
    const header = document.querySelector('.nav');
    if (header) document.documentElement.style.setProperty('--game-header-height', Math.ceil(header.getBoundingClientRect().height) + 'px');
  }
  async function load() {
    if (loading) return;
    loading = true;
    showLoading();
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('data/game-info.json', { cache: 'no-cache', signal: controller.signal });
      if (!response.ok) throw new Error('Game information unavailable');
      const data = await response.json(); U.validateSnapshot(data); snapshot = data; render();
    } catch {
      hosts.forEach(host => {
        host.replaceChildren(el('p', copy('Game information could not be loaded.', 'Không tải được thông tin game.')));
        const retry = el('button', copy('Try again', 'Thử lại'), 'game-info-retry'); retry.type = 'button'; retry.addEventListener('click', load); host.append(retry);
      });
    } finally { clearTimeout(timeout); loading = false; }
  }
  function showLoading() {
    hosts.forEach(host => host.replaceChildren(el('p', copy('Loading game information…', 'Đang tải thông tin game…'))));
  }
  window.addEventListener('mistdory:languagechange', () => { if (snapshot) render(true); else if (loading) showLoading(); else load(); });
  window.addEventListener('mistdory:realmchange', event => {
    const changed = selectedRealm !== event.detail.game;
    selectedRealm = event.detail.game;
    if (snapshot && changed) {
      renderSequence++; renderStatus();
      if (initialAnchorPending) { initialAnchorPending = false; scrollToTopic(); }
    }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateClocks(); });
  window.addEventListener('pageshow', updateClocks);
  window.addEventListener('hashchange', scrollToTopic);
  const header = document.querySelector('.nav');
  if (header && typeof ResizeObserver !== 'undefined') new ResizeObserver(measureHeader).observe(header);
  measureHeader();
  I.apply(); load();
})();

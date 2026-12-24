/* Shared layout, local game preference and build-sheet picker. No backend required. */
function updateDockHeight() {
  const dock = document.querySelector('.resource-dock');
  document.documentElement.style.setProperty('--dock-height', (dock ? Math.ceil(dock.getBoundingClientRect().height) : 0) + 'px');
}

updateDockHeight();
if (typeof ResizeObserver !== 'undefined') {
  const dock = document.querySelector('.resource-dock');
  if (dock) new ResizeObserver(updateDockHeight).observe(dock);
}
window.addEventListener('resize', updateDockHeight);
if (document.fonts) document.fonts.ready.then(updateDockHeight);

const REALM_STORAGE_KEY = 'mistdory.realm';
const VALID_REALMS = ['poe1', 'poe2'];

function getPreferredRealm() {

  const fromUrl = new URL(window.location.href).searchParams.get('game');
  if (VALID_REALMS.includes(fromUrl)) return fromUrl;
  if (['launch','army','strongholds','commanders','campaign','classes','reforging','release-updates','sources'].includes(window.location.hash.slice(1)) && /(?:\/|\/index\.html|\/videos\.html)$/.test(window.location.pathname)) return 'poe2';
  try {
    const saved = localStorage.getItem(REALM_STORAGE_KEY);
    if (VALID_REALMS.includes(saved)) return saved;
  } catch { /* URL navigation still works when browser storage is unavailable. */ }
  return 'poe1';
}

function siteUrl(path, values = {}) {
  const url = new URL(path, window.location.href);
  url.search = '';
  for (const [name, value] of Object.entries({ lang: window.MistI18n.getLanguage(), ...values })) {
    if (value !== '' && value != null) url.searchParams.set(name, String(value));
  }
  return url.pathname + url.search + url.hash;
}

function syncRealmLinks(game) {
  document.querySelectorAll('[data-build-sheet-link]').forEach(link => {
    link.hidden = link.dataset.buildSheetLink !== game;
  });
  document.querySelectorAll('[data-poe2-plan-link]').forEach(link => { link.href = siteUrl('league-start-poe2.html', { game: 'poe2' }); });
  document.querySelectorAll('[data-poe2-inline-link]').forEach(link => { link.href = siteUrl('index.html#launch', { game: 'poe2' }); });
  document.querySelectorAll('[data-crafting-link]').forEach(link=>{link.href=siteUrl('crafting.html',{game});});
  document.querySelectorAll('[data-guide-link]').forEach(link => {
    const hash = new URL(link.href).hash;
    link.href = siteUrl('guides.html' + hash, { game });
  });
  document.querySelectorAll('[data-poe1-guide]').forEach(link => {
    const current = new URL(window.location.href);
    const crafting = document.body.dataset.page === 'crafting';
    link.href = siteUrl(crafting ? 'crafting.html' : 'guides.html' + current.hash, {
      game: 'poe1', build: crafting ? null : current.searchParams.get('build'),
      patch: crafting ? null : current.searchParams.get('patch')
    });
  });
  document.querySelectorAll('.nav-logo, .nav-links a, [data-home-link]').forEach(link => {
    if (!link.matches('.nav-logo, [data-home-link]') && !new URL(link.href).pathname.endsWith('/index.html')) return;
    link.href = siteUrl('index.html', { game });
  });
  document.querySelectorAll('.resource-dock a').forEach(link => {
    if (!new URL(link.href).pathname.endsWith('/about.html')) return;
    link.href = siteUrl('about.html', { game });
  });
}

function rememberRealm(game) {
  if (!VALID_REALMS.includes(game)) return;
  const p2 = game === 'poe2';
  document.documentElement.dataset.realm = game;
  document.documentElement.style.setProperty('--accent', p2 ? 'var(--purple)' : 'var(--red)');
  document.documentElement.style.setProperty('--accent-hover', p2 ? 'var(--purple-hover)' : 'var(--red-hover)');
  document.documentElement.style.setProperty('--accent-text', p2 ? '#c4b5fd' : '#fca5a5');
  try { localStorage.setItem(REALM_STORAGE_KEY, game); } catch { /* Optional preference storage. */ }
  syncRealmLinks(game);
  document.querySelectorAll('[data-quick-realm]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.quickRealm === game)));
  window.dispatchEvent(new CustomEvent('mistdory:realmchange', { detail: { game } }));
}

function selectRealm(game) {
  if (!VALID_REALMS.includes(game) || game === getPreferredRealm()) return;
  if (document.getElementById('cardGrid') && typeof window.switchRealm === 'function') {
    window.switchRealm(game);
    return;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('game', game);
  history.pushState(null, '', url.pathname + url.search + url.hash);
  rememberRealm(game);
}

window.MistSite = { getRealm: getPreferredRealm, rememberRealm, selectRealm, url: siteUrl };
rememberRealm(getPreferredRealm());
window.addEventListener('popstate', () => {
  if (!document.getElementById('cardGrid')) rememberRealm(getPreferredRealm());
});

/* Available without scrolling back to the page's main realm picker. */
window.MistI18n.addTranslations({ 'Switch game': 'Chuyển game', 'Return to top': 'Về đầu trang' });
const quickControls = document.createElement('nav');
quickControls.className = 'quick-controls';
quickControls.setAttribute('aria-label', 'Switch game');
quickControls.dataset.i18nAriaLabel = 'Switch game';
for (const game of VALID_REALMS) {
  const button = document.createElement('button');
  button.type = 'button'; button.dataset.quickRealm = game;
  button.textContent = game === 'poe1' ? 'PoE 1' : 'PoE 2';
  button.setAttribute('aria-label', game === 'poe1' ? 'Path of Exile 1' : 'Path of Exile 2');
  button.setAttribute('aria-pressed', String(game === getPreferredRealm()));
  button.addEventListener('click', () => selectRealm(game));
  button.addEventListener('keydown', event => {
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = ['ArrowUp','ArrowLeft','Home'].includes(event.key) ? 'poe1' : 'poe2';
    selectRealm(next);
    quickControls.querySelector('[data-quick-realm="' + next + '"]').focus();
  });
  quickControls.append(button);
}
const topButton = document.createElement('button');
topButton.type = 'button'; topButton.className = 'quick-top';
topButton.dataset.i18nAriaLabel = 'Return to top';
topButton.dataset.i18nTitle = 'Return to top';
topButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 11 6-6 6 6M6 19l6-6 6 6"/></svg><span class="quick-top-tooltip" data-i18n="Return to top"></span>';
topButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const heading = document.querySelector('main h1, #heroSection h1') || document.querySelector('.nav-logo');
  if (heading) { if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
});
document.body.append(quickControls, topButton);

const buildTriggers = document.querySelectorAll('.builds-trigger');
if (buildTriggers.length) {
  const dialog = document.createElement('dialog');
  dialog.id = 'buildsDialog';
  dialog.className = 'builds-dialog';
  dialog.setAttribute('aria-labelledby', 'buildsDialogTitle');
  dialog.innerHTML = `
    <div class="builds-dialog-header">
      <div><p class="section-kicker" data-i18n="Mist's build library">Mist's build library</p><h2 id="buildsDialogTitle" data-i18n="Choose your build sheet">Choose your build sheet</h2></div>
      <button class="builds-close" type="button" aria-label="Close build picker" data-i18n-aria-label="Close build picker">×</button>
    </div>
    <p class="builds-dialog-intro" data-i18n="Pick your game. Each Google Sheet opens in a new tab.">Pick your game. Each Google Sheet opens in a new tab.</p>
    <p class="builds-dialog-tip" data-i18n="Open the sheet, then use the tabs at the bottom to find your build or topic.">Open the sheet, then use the tabs at the bottom to find your build or topic.</p>
    <a class="build-choice" data-build-game="poe1" href="https://docs.google.com/spreadsheets/d/1nMhuegfqKisuEikG2I4FI14MhHIpsAQUVjU3y09OTCQ/edit?gid=17157168#gid=17157168" target="_blank" rel="noopener noreferrer"><span class="build-game">I</span><span><strong data-i18n="PoE 1 Builds">PoE 1 Builds</strong><small data-i18n="Path of Exile 1 builds by Mist">Path of Exile 1 builds by Mist</small></span><span aria-hidden="true">↗</span></a>
    <a class="build-choice build-choice--poe2" data-build-game="poe2" href="https://docs.google.com/spreadsheets/d/1aGhWarz7gICqplYfhh7JxqnGgUu7kUDhYwDtnMv2AGk/edit?gid=680160728#gid=680160728" target="_blank" rel="noopener noreferrer"><span class="build-game">II</span><span><strong data-i18n="PoE 2 Builds">PoE 2 Builds</strong><small data-i18n="Path of Exile 2 builds by Mist">Path of Exile 2 builds by Mist</small></span><span aria-hidden="true">↗</span></a>
    <a class="builds-mobalytics" href="https://mobalytics.gg/poe-2/profile/mistdory-1t55av/builds" target="_blank" rel="noopener noreferrer" data-i18n="Also explore PoE 2 builds on Mobalytics ↗">Also explore PoE 2 builds on Mobalytics ↗</a>`;
  document.body.appendChild(dialog);
  buildTriggers.forEach(trigger => trigger.addEventListener('click', () => {
    dialog.showModal();
    buildTriggers.forEach(item => item.setAttribute('aria-expanded', 'true'));
  }));
  dialog.querySelector('.builds-close').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('a').forEach(link => link.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => buildTriggers.forEach(item => item.setAttribute('aria-expanded', 'false')));
}

/* The language preference is independent of the selected game. */
const languageHost = document.querySelector('.nav-inner, .lab-header');
if (languageHost) {
  const actions = document.createElement('div');
  actions.className = 'nav-actions';
  const support = languageHost.querySelector('.nav-cta');
  if (support) actions.appendChild(support);
  const control = document.createElement('div');
  control.className = 'language-switch';
  control.setAttribute('role', 'group');
  control.setAttribute('aria-label', window.MistI18n.t('Website language'));
  control.innerHTML = '<span class="language-slider" aria-hidden="true"></span><button type="button" data-language="en" aria-label="English" lang="en">EN</button><button type="button" data-language="vi" aria-label="Tiếng Việt" lang="vi">VN</button>';
  control.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => window.MistI18n.setLanguage(button.dataset.language));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const language = ['ArrowLeft', 'Home'].includes(event.key) ? 'en' : 'vi';
      window.MistI18n.setLanguage(language);
      control.querySelector('[data-language="' + language + '"]').focus();
    });
  });
  let pointerStart;
  control.addEventListener('pointerdown', event => { pointerStart = event.clientX; });
  control.addEventListener('pointerup', event => {
    if (pointerStart != null && Math.abs(event.clientX - pointerStart) > 18) {
      window.MistI18n.setLanguage(event.clientX > pointerStart ? 'vi' : 'en');
    }
    pointerStart = null;
  });
  control.addEventListener('pointercancel', () => { pointerStart = null; });
  actions.appendChild(control);
  languageHost.appendChild(actions);
}

window.addEventListener('mistdory:languagechange', () => {
  syncRealmLinks(getPreferredRealm());
  updateDockHeight();
});
window.MistI18n.apply();

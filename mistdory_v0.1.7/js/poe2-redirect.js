/* Preserve old shared hub URLs without maintaining a second canonical page. */
(() => {
  'use strict';
  const allowed = ['launch','army','strongholds','commanders','campaign','classes','reforging','release-updates','sources'];
  const current = new URL(window.location.href);
  const target = new URL('index.html', current);
  target.searchParams.set('game', 'poe2');
  target.searchParams.set('lang', window.MistI18n.getLanguage());
  target.hash = allowed.includes(current.hash.slice(1)) ? current.hash : '#launch';
  const fallback = document.getElementById('poe2RedirectLink');
  if (fallback) fallback.href = target.href;
  window.location.replace(target.href);
})();

// Yesimde: язык и тема страницы. Без счётчиков и сторонних скриптов.
// Подключается в <head> без defer: язык и тема ставятся до первой отрисовки,
// остальное — когда страница разобрана. С defer тоже работает.
// Язык берётся из адреса (#kk, #ru, #en), потом из прошлого выбора, потом из
// языка браузера. Без скрипта страница показывает все три раздела подряд.
// Тема светлая, пока в шапке не выбрана тёмная; тема системы не учитывается.
(function () {
  var langs = ['kk', 'ru', 'en'];
  var root = document.documentElement;

  function stored() {
    try { return localStorage.getItem('lang'); } catch (e) { return null; }
  }
  function remember(lang) {
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }
  function fromBrowser() {
    var list = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).slice(0, 2).toLowerCase();
      if (langs.indexOf(code) >= 0) return code;
    }
    return 'en';
  }
  function fromHash() {
    var h = location.hash.slice(1);
    return langs.indexOf(h) >= 0 ? h : null;
  }

  // Тема.
  var THEME_LABEL = { kk: 'Қараңғы тақырып', ru: 'Тёмная тема', en: 'Dark theme' };
  var MOON = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>';
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var themeButton = null;

  function storedTheme() {
    try { return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; }
  }
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (!themeButton) return;
    themeButton.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    themeButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (theme === 'dark' ? SUN : MOON) + '</svg>';
  }
  function addThemeButton() {
    var top = document.querySelector('.top');
    if (!top) return;
    themeButton = document.createElement('button');
    themeButton.type = 'button';
    themeButton.className = 'theme';
    themeButton.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch (e) {}
      setTheme(next);
    });
    top.appendChild(themeButton);
    setTheme(root.getAttribute('data-theme'));
  }

  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
  }
  function apply(lang) {
    setLang(lang);
    if (themeButton) {
      themeButton.setAttribute('aria-label', THEME_LABEL[lang]);
      themeButton.title = THEME_LABEL[lang];
    }
    var links = document.querySelectorAll('.langs a');
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute('aria-current', links[i].hash === '#' + lang ? 'true' : 'false');
    }
    // Ссылки между страницами сайта держат выбранный язык.
    var pages = document.querySelectorAll('a[data-page]');
    for (var j = 0; j < pages.length; j++) {
      pages[j].setAttribute('href', pages[j].getAttribute('data-page') + '#' + lang);
    }
    var title = document.querySelector('meta[name="title-' + lang + '"]');
    if (title) document.title = title.content;
  }

  // Кнопки Google Play. Если страница приложения в Play недоступна, поставить
  // false: кнопки станут без ссылки и с подписью «скоро» (data-soon).
  var PLAY_OPEN = true;
  function closePlay() {
    if (PLAY_OPEN) return;
    var play = document.querySelectorAll('a[data-play]');
    for (var p = 0; p < play.length; p++) {
      play[p].removeAttribute('href');
      play[p].setAttribute('aria-disabled', 'true');
      play[p].classList.add('soon');
    }
  }

  var hashLang = fromHash();
  var lang = hashLang || stored();
  if (langs.indexOf(lang) < 0) lang = fromBrowser();
  if (hashLang) remember(hashLang);
  setLang(lang);
  setTheme(storedTheme());

  function start() {
    addThemeButton();
    closePlay();
    apply(root.getAttribute('data-lang'));
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  window.addEventListener('hashchange', function () {
    var h = fromHash();
    if (h) { remember(h); apply(h); window.scrollTo(0, 0); }
  });
})();

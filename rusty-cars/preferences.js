(() => {
  const root = document.documentElement;

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
  }

  function language() {
    const hash = location.hash.slice(1).toLowerCase();
    if (hash === 'en' || hash === 'pl') return hash;
    const saved = read('tps_lang');
    if (saved === 'en' || saved === 'pl') return saved;
    return navigator.language.toLowerCase().startsWith('pl') ? 'pl' : 'en';
  }

  // Match the studio's preferences before either translation is painted.
  const theme = read('tps_theme');
  root.dataset.theme = theme === 'light' || theme === 'dark'
    ? theme : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.lang = root.dataset.lang = language();

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('#theme');
    const links = document.querySelectorAll('.languages a');
    const englishTitle = document.title;

    function update() {
      const lang = language();
      root.lang = root.dataset.lang = lang;
      document.title = lang === 'pl' ? document.body.dataset.titlePl : englishTitle;
      for (const link of links) {
        if (link.lang === lang) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      toggle.textContent = lang === 'pl' ? 'Tryb ciemny' : 'Dark mode';
      toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    }

    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      save('tps_theme', root.dataset.theme);
      update();
    });
    for (const link of links) {
      link.addEventListener('click', () => save('tps_lang', link.lang));
    }
    window.addEventListener('hashchange', update);
    update();
  });
})();

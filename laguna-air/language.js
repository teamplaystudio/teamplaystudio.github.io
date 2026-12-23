(() => {
  const page = document.documentElement;
  const control = document.querySelector('nav button');
  const update = lang => {
    page.lang = lang === 'pl' ? 'pl' : 'en';
    control.textContent = page.lang === 'pl' ? 'English' : 'Polski';
    control.lang = page.lang;
    document.title = document.querySelector('main [lang="' + page.lang + '"] h1').textContent + ' · TeamPlay Studio';
  };
  let initial = navigator.language.startsWith('pl') ? 'pl' : 'en';
  try { initial = localStorage.getItem('tps_lang') || initial; } catch {}
  update(new URLSearchParams(location.search).get('lang') || initial);
  control.addEventListener('click', () => {
    update(page.lang === 'en' ? 'pl' : 'en');
    try { localStorage.setItem('tps_lang', page.lang); } catch {}
  });
})();
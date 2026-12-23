(() => {
  'use strict';
  var root = document.documentElement;
  var currentShotLang = 'en';
  var captions = {
    en: { room: 'Kitchen', cafe: 'The café', pet: 'Your little companion', orbit: 'Space station', rooms: 'Choose a level', hallway: 'The hallway', classroom: 'The classroom', workshop: 'Toy factory', bedroom: 'Bedroom' },
    pl: { room: 'Kuchnia', cafe: 'Kawiarnia', pet: 'Twój stworek', orbit: 'Stacja kosmiczna', rooms: 'Lista poziomów', hallway: 'Przedpokój', classroom: 'Klasa szkolna', workshop: 'Fabryka zabawek', bedroom: 'Sypialnia' }
  };

  function updatePrivacyLinks(lang) {
    var href = './privacy.html#' + lang;
    var navP = document.getElementById('nav-privacy');
    var heroP = document.getElementById('hero-privacy');
    if (navP) navP.href = href;
    if (heroP) heroP.href = href + '-tamagoroom';
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem('tps_theme', theme); } catch (e) {}
  }

  function setShotLang(lang) {
    currentShotLang = lang;
    var ui = root.dataset.lang;
    document.querySelectorAll('.shot-lang-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.shotLang === lang ? 'true' : 'false');
    });
    document.querySelectorAll('img[data-shot]').forEach(function (img) {
      var key = img.dataset.shot;
      var url = './img/shot-' + key + '-' + lang + '.webp?v=9';
      if (img.getAttribute('src') !== url) img.src = url;
      img.alt = 'Tamagoroom — ' + captions[ui][key];
      img.parentElement.setAttribute('aria-label', (ui === 'pl' ? 'Powiększ — ' : 'Zoom in — ') + captions[ui][key]);
    });
  }

  // Gameplay follows the page language, regardless of the selected screenshot set.
  var tamagoroomVideo = document.querySelector('#tamagoroom video');
  function setTamagoroomVideo(lang) {
    var url = './img/tamagoroom/gameplay-' + lang + '.mp4?v=4';
    if (tamagoroomVideo.getAttribute('src') === url) return;
    tamagoroomVideo.pause();
    tamagoroomVideo.poster = './img/tamagoroom/poster-' + lang + '.webp';
    tamagoroomVideo.src = url;
  }

  function setUiLang(lang, syncShots) {
    root.dataset.lang = lang;
    root.lang = lang;
    document.querySelectorAll('[data-ui-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.uiLang === lang ? 'true' : 'false');
    });
    updatePrivacyLinks(lang);
    lb.setAttribute('aria-label', lang === 'pl' ? 'Powiększony zrzut ekranu' : 'Screenshot preview');
    lbClose.setAttribute('aria-label', lang === 'pl' ? 'Zamknij' : 'Close');
    try { localStorage.setItem('tps_lang', lang); } catch (e) {}
    if (syncShots) setShotLang(lang);
    setTamagoroomVideo(lang);
    refreshLanguage();
  }

  document.getElementById('theme-toggle').addEventListener('click', function () {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  document.querySelectorAll('[data-ui-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setUiLang(btn.dataset.uiLang, true);
    });
  });

  document.querySelectorAll('.shot-lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setShotLang(btn.dataset.shotLang);
    });
  });

  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-cap');
  const lbClose = document.getElementById('lightbox-close');
  let opener = null;

  function pauseVideos(except) {
    document.querySelectorAll('video').forEach(video => {
      if (video !== except && !video.paused) video.pause();
    });
  }

  function showShot(button, src, alt, label) {
    pauseVideos();
    opener = button;
    lbImg.alt = alt;
    lbCap.textContent = label;
    lbImg.src = src;
    lb.classList.add('open');
    lbClose.focus({preventScroll:true});
  }

  function closeLightbox() {
    lb.classList.remove('open');
    lbImg.removeAttribute('src');
    lbImg.alt = '';
    lbCap.textContent = '';
    if (opener?.isConnected) opener.focus({preventScroll:true});
    opener = null;
  }

  lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', event => { if (event.target === lb) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!opener) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'Tab') {
      event.preventDefault();
      lbClose.focus();
    }
  });

  document.querySelectorAll('[data-zoom-key]').forEach(button => {
    function zoom() {
      const key = button.dataset.zoomKey;
      const label = captions[root.dataset.lang][key];
      showShot(button, './img/shot-' + key + '-' + currentShotLang + '.jpg?v=9', 'Tamagoroom — ' + label, label);
    }
    button.addEventListener('click', zoom);
    button.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        zoom();
      }
    });
  });

  function setupPlayer(video, load) {
    const card = video.closest('details');
    const player = document.createElement('div');
    player.className = 'prototype-player';
    const play = document.createElement('button');
    play.className = 'prototype-play';
    play.type = 'button';
    play.setAttribute('aria-labelledby',video.getAttribute('aria-labelledby'));
    video.before(player);
    player.append(video,play);
    video.controls = false;
    function showControls() {
      play.remove();
      video.controls = true;
    }
    play.addEventListener('click', async () => {
      play.disabled = true;
      if (load) {
        const ready = await load();
        play.disabled = false;
        if (!ready || !card.open || !video.isConnected) return;
      }
      showControls();
      video.focus({preventScroll:true});
      // Some mobile browsers require another tap after an asynchronous download.
      video.play().catch(() => {});
    });
    video.addEventListener('play', showControls, {once:true});
    video.addEventListener('play', () => pauseVideos(video));
    card.addEventListener('toggle', () => { if (!card.open) video.pause(); });
  }
  setupPlayer(tamagoroomVideo);

  const gamesTab = document.getElementById('games-tab');
  const prototypesTab = document.getElementById('prototypes-tab');
  const prototypes = document.getElementById('prototypes');
  const form = document.getElementById('unlock');
  const password = document.getElementById('access');
  const reveal = document.getElementById('show-password');
  const submit = form.querySelector('button[type=submit]');
  const gate = document.getElementById('gate');
  const privateArea = document.getElementById('private-area');
  const privateGames = document.getElementById('private-games');
  const warning = document.getElementById('unlock-error');
  const mediaError = document.getElementById('media-error');
  const lockButton = document.getElementById('lock');
  let session = null;
  let attempt = null;
  const local = (en, pl) => root.dataset.lang === 'pl' ? pl : en;

  function setReveal(visible) {
    password.type = visible ? 'text' : 'password';
    reveal.setAttribute('aria-pressed', visible ? 'true' : 'false');
    reveal.setAttribute('aria-label',local('Show password','Pokaż hasło'));
  }
  reveal.addEventListener('click', () => setReveal(password.type === 'password'));
  password.addEventListener('input', () => {
    warning.textContent = '';
    password.removeAttribute('aria-invalid');
  });

  function lock() {
    attempt?.abort();
    attempt = null;
    closeLightbox();
    if (session) {
      session.controller.abort();
      privateGames.querySelectorAll('video').forEach(video => {
        video.pause();
        video.removeAttribute('src');
        video.load();
      });
      privateGames.replaceChildren();
      session.urls.forEach(url => URL.revokeObjectURL(url));
      session = null;
    }
    privateArea.hidden = true;
    gate.hidden = false;
    form.reset();
    password.value = '';
    setReveal(false);
    submit.disabled = false;
    password.removeAttribute('aria-invalid');
    warning.textContent = '';
    mediaError.hidden = true;
  }

  lockButton.addEventListener('click', () => {
    lock();
    history.replaceState(null, '', '#prototypes');
    password.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  });
  window.addEventListener('pagehide', lock);

  // The key exists only in memory. Only authenticated ciphertext is published.
  const encoder = new TextEncoder();
  async function fetchBytes(file, signal) {
    const response = await fetch('./vault/' + file, {signal, cache:'no-store', credentials:'omit'});
    if (!response.ok) throw Error('Unavailable');
    return new Uint8Array(await response.arrayBuffer());
  }
  function decrypt(key, name, bytes) {
    return crypto.subtle.decrypt({
      name:'AES-GCM', iv:bytes.subarray(0,12), additionalData:encoder.encode(name)
    }, key, bytes.subarray(12));
  }
  async function openCatalog(value, signal) {
    const data = await fetchBytes('catalog.bin',signal);
    const material = await crypto.subtle.importKey('raw',encoder.encode(value),'PBKDF2',false,['deriveKey']);
    const key = await crypto.subtle.deriveKey({
      name:'PBKDF2', iterations:600000, hash:'SHA-256', salt:data.subarray(0,16)
    },material,{name:'AES-GCM',length:256},false,['decrypt']);
    const plain = await decrypt(key,'teamplay-prototypes-v1',data.subarray(16));
    return {key, ...JSON.parse(new TextDecoder().decode(plain))};
  }

  function assetFor(node,field) {
    return (root.dataset.lang === 'pl' && node.dataset[field+'Pl']) || node.dataset[field];
  }

  async function loadAsset(state,name) {
    const {file,type} = state.media[name];
    const bytes = await fetchBytes(file,state.controller.signal);
    const contents = await decrypt(state.key,name,bytes);
    if (state !== session) return null;
    const url = URL.createObjectURL(new Blob([contents],{type}));
    state.urls.add(url);
    return url;
  }
  async function asset(name) {
    const state = session;
    if (!state) return null;
    if (!state.cache.has(name)) state.cache.set(name,loadAsset(state,name));
    try {
      const url = await state.cache.get(name);
      return state === session ? url : null;
    } catch (err) {
      state.cache.delete(name);
      if (state === session) mediaError.hidden = false;
      return null;
    }
  }
  async function loadImage(node) {
    const field = node.tagName === 'VIDEO' ? 'poster' : 'file';
    const name = assetFor(node,field);
    const url = await asset(name);
    if (!url || !node.isConnected || assetFor(node,field) !== name) return;
    if (field === 'poster') node.poster = url;
    else node.src = url;
  }
  async function loadMovie(video) {
    const name = assetFor(video,'file');
    const url = await asset(name);
    if (!url || !video.isConnected || assetFor(video,'file') !== name) return false;
    video.src = url;
    return true;
  }
  function refreshCard(card) {
    card.querySelectorAll('summary img').forEach(loadImage);
    if (card.open) card.querySelectorAll('.game-body img, video').forEach(loadImage);
  }

  function refreshLanguage() {
    setReveal(password.type === 'text');
    document.title = 'TeamPlay Studio — ' + (prototypes.hidden
      ? local('Mobile Games','Gry mobilne') : local('Prototypes','Prototypy'));
    privateGames.querySelectorAll('img[data-alt-en]').forEach(img => {
      img.alt = img.getAttribute('data-alt-' + root.dataset.lang);
      img.parentElement.setAttribute('aria-label',local('Enlarge — ','Powiększ — ') + img.alt);
    });
    privateGames.querySelectorAll('video[data-file-pl]').forEach(video => {
      if (!video.hasAttribute('src')) return;
      video.pause();
      video.removeAttribute('src');
      video.load();
      loadMovie(video);
    });
    privateGames.querySelectorAll('details').forEach(refreshCard);
  }

  function bindPrivateCards() {
    privateGames.querySelectorAll('details').forEach(card => {
      const video = card.querySelector('video');
      if (video) setupPlayer(video, () => loadMovie(video));
      card.addEventListener('toggle', () => { if (card.open) refreshCard(card); });
    });
    privateGames.querySelectorAll('.prototype-shot,button.phone-frame').forEach(button => {
      button.addEventListener('click', async () => {
        const img = button.querySelector('img');
        const name = button.dataset.full || assetFor(img,'file');
        const lang = root.dataset.lang;
        const url = await asset(name);
        if (!url || !button.isConnected || lang !== root.dataset.lang) return;
        const card = button.closest('details');
        const caption = button.dataset.full ? button : button.parentElement.querySelector('.shot-cap');
        const title = card.querySelector('.summary-title').textContent;
        const label = title + ' — ' + caption.querySelector('.l-' + lang).textContent;
        showShot(button,url,img.alt || label,label);
      });
    });
    refreshLanguage();
  }

  function revealTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('#private-games details')) {
      target.open = true;
      target.scrollIntoView({block:'start',behavior:'instant'});
    } else {
      document.getElementById('private-title').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
  }

  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (attempt || session || prototypes.hidden) return;
    if (!window.crypto?.subtle) {
      warning.textContent = local('Use an up-to-date browser over HTTPS.','Otwórz stronę przez HTTPS w aktualnej przeglądarce.');
      return;
    }
    const request = new AbortController();
    attempt = request;
    submit.disabled = true;
    warning.textContent = '';
    setReveal(false);
    try {
      const catalog = await openCatalog(password.value.trim(),request.signal);
      if (request.signal.aborted) return;
      session = {key:catalog.key, media:catalog.media, controller:request, urls:new Set(), cache:new Map()};
      password.value = '';
      // This HTML is authenticated by AES-GCM before being inserted.
      privateGames.innerHTML = catalog.html;
      bindPrivateCards();
      gate.hidden = true;
      privateArea.hidden = false;
      revealTarget();
    } catch (error) {
      if (request.signal.aborted) return;
      if (session) lock();
      if (error.name === 'OperationError') {
        warning.textContent = local('Incorrect password. Try again.','Nieprawidłowe hasło. Spróbuj ponownie.');
        password.setAttribute('aria-invalid','true');
      } else {
        warning.textContent = local('Could not open the catalog. Check your connection and try again.',
          'Nie udało się otworzyć katalogu. Sprawdź połączenie i spróbuj ponownie.');
      }
      password.select();
    } finally {
      if (attempt === request) {
        attempt = null;
        submit.disabled = false;
      }
    }
  });

  function navigate() {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    // Old links to individual private games resolve only once unlocked.
    const isPrivate = id === 'prototypes' || !!target?.closest('#prototypes')
      || (!target && /^[a-z][a-z0-9-]*$/.test(id) && !['pl','en'].includes(id));
    const switched = prototypes.hidden === isPrivate;
    if (switched) {
      pauseVideos();
      lock();
    }
    prototypes.hidden = !isPrivate;
    document.getElementById('studio').hidden = isPrivate;
    document.getElementById('games').hidden = isPrivate;
    const active = isPrivate ? prototypesTab : gamesTab;
    const inactive = isPrivate ? gamesTab : prototypesTab;
    active.setAttribute('aria-current','page');
    inactive.removeAttribute('aria-current');
    if (switched) refreshLanguage();
    if (isPrivate && session) revealTarget();
    else if (isPrivate || (switched && id === 'games')) window.scrollTo({top:0,behavior:'instant'});
    else if (target?.matches('#games details.game-accordion')) target.open = true;
  }
  window.addEventListener('hashchange',navigate);
  document.querySelectorAll('[data-open-game]').forEach(link => {
    link.addEventListener('click', () => { document.getElementById(link.dataset.openGame).open = true; });
  });
  setUiLang(root.dataset.lang === 'pl' ? 'pl' : 'en',true);
  navigate();
})();

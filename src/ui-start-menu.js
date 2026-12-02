(() => {
  const $ = (id) => document.getElementById(id);
  const menu = $('main-menu');
  const desktop = $('desktop');
  const modal = $('menu-modal');
  const pauseLayer = $('pause-layer');
  const key = 'aurora-session-v1';
  const defaults = { player: 'mira', difficulty: 'medium', graphics: 'high', music: 0.6, sfx: 0.8, muted: false };
  let prefs = { ...defaults };
  let deferredPrompt = null;
  let state = 'menu';
  try { prefs = { ...defaults, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { /* armazenamento indisponível */ }
  const save = () => { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { /* modo privado */ } };
  const sync = () => {
    document.querySelectorAll('[name="player"]').forEach((input) => { input.checked = input.value === prefs.player; });
    const difficulty = $('difficulty'); const graphics = $('graphics'); const musicVolume = $('music-volume'); const sfxVolume = $('sfx-volume'); const muteAudio = $('mute-audio');
    if (difficulty) difficulty.value = prefs.difficulty; if (graphics) graphics.value = prefs.graphics;
    if (musicVolume) musicVolume.value = prefs.music; if (sfxVolume) sfxVolume.value = prefs.sfx; if (muteAudio) muteAudio.checked = prefs.muted;
    if (window.KatanaMusic) KatanaMusic.volume = prefs.muted ? 0 : prefs.music;
    document.body.dataset.graphics = prefs.graphics;
  };
  const openModal = (title, body) => { modal.querySelector('.menu-modal-card').innerHTML = `<button class="menu-close" data-close-modal aria-label="Fechar">×</button><h3>${title}</h3>${body}`; modal.classList.remove('hidden'); modal.querySelector('[data-close-modal]').focus(); };
  const closeModal = () => modal.classList.add('hidden');
  const startMusic = () => { if (!prefs.muted && window.KatanaMusic && !KatanaMusic.current) KatanaMusic.play('cyberpunk'); };
  const startGame = () => { state = 'playing'; menu.classList.add('hidden'); pauseLayer.classList.add('hidden'); desktop.classList.remove('hidden'); document.body.classList.add('session-playing'); if (window.KatanaCore) KatanaCore.update({ difficulty: prefs.difficulty, graphics: prefs.graphics }); window.AuroraSession = { state, prefs }; if (window.katanaWindowManager) katanaWindowManager.home(); setTimeout(() => document.querySelector('.terminal input')?.focus({ preventScroll: true }), 0); startMusic(); };
  const showMenu = () => { state = 'menu'; pauseLayer.classList.add('hidden'); desktop.classList.add('hidden'); menu.classList.remove('hidden'); document.body.classList.remove('session-playing'); window.AuroraSession = { state, prefs }; };
  const pause = () => { if (state !== 'playing') return; state = 'paused'; pauseLayer.classList.remove('hidden'); window.AuroraSession.state = state; KatanaMusic?.toggle?.(); };
  const resume = () => { if (state !== 'paused') return; state = 'playing'; pauseLayer.classList.add('hidden'); window.AuroraSession.state = state; if (KatanaMusic?.current && KatanaMusic.paused) KatanaMusic.toggle(); };
  const settingsBody = `<div class="menu-form-grid"><label class="menu-field">Dificuldade<select id="difficulty"><option value="easy">Fácil — mais tempo para investigar</option><option value="medium">Médio — experiência original</option><option value="hard">Difícil — maior risco de rastreamento</option></select></label><label class="menu-field">Gráficos e detalhes<select id="graphics"><option value="low">Baixo — desempenho máximo</option><option value="medium">Médio — equilíbrio</option><option value="high">Alto — detalhes completos</option></select></label><label class="menu-field">Música <input id="music-volume" type="range" min="0" max="1" step="0.05"></label><label class="menu-field">Efeitos sonoros <input id="sfx-volume" type="range" min="0" max="1" step="0.05"></label><label class="menu-field"><span><input id="mute-audio" type="checkbox"> Mutar áudio</span></label><button class="menu-button primary" data-save-settings>Salvar configurações <span class="arrow">→</span></button></div>`;
  menu.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]'); if (!button) return;
    startMusic();
    if (button.dataset.action === 'start') startGame();
    if (button.dataset.action === 'character') openModal('Escolha seu operador', `<p>Selecione o perfil que conduzirá a investigação do Projeto Aurora.</p><div class="menu-radio"><label><input type="radio" name="player" value="mira"> Mira — contato e análise</label><label><input type="radio" name="player" value="specter"> Specter — infiltração silenciosa</label></div><button class="menu-button primary" data-save-character>Confirmar operador <span class="arrow">→</span></button>`);
    if (button.dataset.action === 'settings') { openModal('Configurações do sistema', settingsBody); sync(); }
    if (button.dataset.action === 'credits') openModal('Créditos', '<p><strong>Aurora OS — Projeto Aurora</strong><br>Uma experiência narrativa de investigação digital, desenvolvida em HTML5, CSS3 e JavaScript puro.</p><p>Versão 0.9.1 · Operação offline · Conteúdo fictício e seguro.</p>');
  });
  modal.addEventListener('click', (event) => { if (event.target === modal || event.target.closest('[data-close-modal]')) return closeModal(); const saveButton = event.target.closest('[data-save-settings]'); if (saveButton) { prefs.difficulty = $('difficulty').value; prefs.graphics = $('graphics').value; prefs.music = Number($('music-volume').value); prefs.sfx = Number($('sfx-volume').value); prefs.muted = $('mute-audio').checked; save(); sync(); closeModal(); } const charButton = event.target.closest('[data-save-character]'); if (charButton) { prefs.player = modal.querySelector('[name="player"]:checked')?.value || prefs.player; save(); closeModal(); } });
  $('resume-game').addEventListener('click', resume); $('pause-menu').addEventListener('click', showMenu); $('pause-game').addEventListener('click', pause);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && state === 'playing') pause(); else if (event.key === 'Escape' && !modal.classList.contains('hidden')) closeModal(); });
  window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); deferredPrompt = event; $('install-app').classList.remove('hidden'); });
  $('install-app').addEventListener('click', async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('install-app').classList.add('hidden'); });
  window.addEventListener('appinstalled', () => $('install-app').classList.add('hidden'));
  let registration = null; let updateReady = false;
  const showUpdate = () => $('update-app').classList.remove('hidden');
  const watchUpdates = async () => {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    try {
      registration = await navigator.serviceWorker.register('./sw.js');
      if (registration.waiting) showUpdate();
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate(); });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (updateReady) location.reload(); });
    } catch { /* PWA opcional em ambientes sem Service Worker */ }
  };
  $('update-app').addEventListener('click', async () => { if (!registration) return; await registration.update(); if (!registration.waiting) return; updateReady = true; $('update-app').textContent = 'Atualizando…'; registration.waiting.postMessage({ type: 'SKIP_WAITING' }); });
  watchUpdates();
  sync(); window.AuroraSession = { state, prefs, startGame, pause, resume, showMenu };
})();

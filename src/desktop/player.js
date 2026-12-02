(() => {
  const M = KatanaMusic;
  const button = document.getElementById('music-button');
  const menu = document.getElementById('music-menu');
  const read = () => { try { return JSON.parse(localStorage.getItem('katana-music')) || {}; } catch { return {}; } };
  const saved = read();
  let choice = M.tracks[saved.track] ? saved.track : null;
  let shuffle = Boolean(saved.shuffle);
  let seeking = false;
  M.loopOne = Boolean(saved.loopOne);
  if (typeof saved.volume === 'number') M.volume = saved.volume;
  const save = () => { try { localStorage.setItem('katana-music', JSON.stringify({ track: choice, volume: M.volume, shuffle, loopOne: M.loopOne })); } catch { /* sem armazenamento */ } };

  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const icons = {
    play: svg('<path d="M7 4.500v15l13-7.500z"/>'),
    pause: svg('<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>'),
    prev: svg('<path d="M6 5h2v14H6zM20 5v14L9 12z"/>'),
    next: svg('<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>'),
    shuffle: svg('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
    repeat: svg('<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
    volume: svg('<path d="M4 9h4l5-4v14l-5-4H4zM16.500 9c1.500 1.500 1.500 4.500 0 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>')
  };
  const format = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  const label = (id) => M.tracks[id].title || `${M.tracks[id].name} (sintetizado)`;

  menu.innerHTML = `<div class="pl-now"><div class="pl-art" id="pl-art"><i></i><i></i><i></i><i></i></div><div class="pl-meta"><strong id="pl-title">Nada tocando</strong><small id="pl-genre">Escolha uma faixa</small></div></div>
    <div class="pl-time"><span id="pl-pos">0:00</span><input id="pl-seek" type="range" min="0" max="1000" value="0" aria-label="Posição da faixa" /><span id="pl-dur">0:00</span></div>
    <div class="pl-controls">
      <button id="pl-shuffle" title="Aleatório">${icons.shuffle}</button>
      <button id="pl-prev" title="Anterior">${icons.prev}</button>
      <button id="pl-play" class="big" title="Tocar / pausar">${icons.play}</button>
      <button id="pl-next" title="Próxima">${icons.next}</button>
      <button id="pl-repeat" title="Repetir a faixa">${icons.repeat}</button>
    </div>
    <label class="pl-volume">${icons.volume}<input id="pl-vol" type="range" min="0" max="1" step="0.05" value="${M.volume}" aria-label="Volume" /></label>
    <div class="pl-list">${M.order.filter((id) => M.tracks[id]).map((id) => `<button data-track="${id}"><b>${M.tracks[id].name}</b><span>${label(id)}</span></button>`).join('')}</div>`;
  const $ = (id) => menu.querySelector(`#${id}`);

  function draw() {
    const id = M.current;
    const active = Boolean(id) && !M.paused;
    button.querySelector('b').textContent = id ? (M.tracks[id].title || M.tracks[id].name) : 'Música';
    button.classList.toggle('playing', active);
    $('pl-title').textContent = id ? label(id) : 'Nada tocando';
    $('pl-genre').textContent = id ? M.tracks[id].name : 'Escolha uma faixa';
    $('pl-play').innerHTML = active ? icons.pause : icons.play;
    $('pl-art').classList.toggle('on', active);
    $('pl-shuffle').classList.toggle('active', shuffle);
    $('pl-repeat').classList.toggle('active', M.loopOne);
    menu.querySelectorAll('[data-track]').forEach((item) => item.classList.toggle('active', item.dataset.track === id));
    tick();
  }

  function tick() {
    if (seeking) return;
    const seekable = M.seekable;
    $('pl-seek').disabled = !seekable;
    $('pl-seek').value = seekable && M.duration ? (M.time / M.duration) * 1000 : 0;
    $('pl-pos').textContent = seekable ? format(M.time) : '∞';
    $('pl-dur').textContent = seekable ? format(M.duration) : M.current ? 'ao vivo' : '0:00';
  }

  function go(id) {
    choice = id;
    if (id) M.play(id); else M.stop();
    save();
    draw();
  }
  function step(direction) {
    const ids = M.order.filter((id) => M.tracks[id]);
    if (!ids.length) return;
    if (shuffle && ids.length > 1) {
      const others = ids.filter((id) => id !== M.current);
      return go(others[Math.floor(Math.random() * others.length)]);
    }
    const at = ids.indexOf(M.current);
    go(ids[(at + direction + ids.length) % ids.length]);
  }

  M.onend = () => step(1);               // tocar tudo em sequência
  M.onchange = draw;
  $('pl-play').addEventListener('click', () => { if (M.current) { M.toggle(); draw(); } else step(1); });
  $('pl-next').addEventListener('click', () => step(1));
  $('pl-prev').addEventListener('click', () => { if (M.seekable && M.time > 3) { M.seek(0); tick(); } else step(-1); });
  $('pl-shuffle').addEventListener('click', () => { shuffle = !shuffle; save(); draw(); });
  $('pl-repeat').addEventListener('click', () => { M.loopOne = !M.loopOne; save(); draw(); });
  $('pl-vol').addEventListener('input', (e) => { M.volume = Number(e.target.value); save(); });
  $('pl-seek').addEventListener('pointerdown', () => { seeking = true; });
  $('pl-seek').addEventListener('input', (e) => { $('pl-pos').textContent = format((e.target.value / 1000) * M.duration); });
  $('pl-seek').addEventListener('change', (e) => { M.seek((e.target.value / 1000) * M.duration); seeking = false; });
  menu.querySelectorAll('[data-track]').forEach((item) => item.addEventListener('click', () => go(item.dataset.track)));
  button.addEventListener('click', () => menu.classList.toggle('hidden'));
  document.addEventListener('pointerdown', (e) => { if (!menu.contains(e.target) && !button.contains(e.target)) menu.classList.add('hidden'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.classList.add('hidden'); });
  setInterval(() => { if (!menu.classList.contains('hidden')) tick(); }, 500);

  // o navegador só libera som depois de um clique: retoma a última faixa no primeiro
  if (choice) {
    document.addEventListener('click', (e) => { if (!menu.contains(e.target) && !M.current) { M.play(choice); draw(); } }, { once: true });
  }
  draw();
})();

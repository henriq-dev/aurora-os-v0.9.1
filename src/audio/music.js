// Trilhas originais sintetizadas em tempo real (Web Audio). Nenhum arquivo de áudio externo.
(() => {
  // k = bumbo, s = caixa, h = chimbal: 16 passos por compasso. roots = nota MIDI de cada compasso.
  // bass/guitar/lead: '.' é pausa; o número é o intervalo (em semitons) acima da nota do compasso.
  const tracks = {
    cyberpunk: { name: 'Cyberpunk', title: 'Neon na Chuva', file: 'audio/trilhas/Neon_na_Chuva.mp3', bpm: 104, roots: [33, 33, 29, 31], k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...xx',
      bass: [0, 0, 12, 0, 0, 12, 0, 0, 0, 0, 12, 0, 0, 12, 0, 10], lead: [24, '.', 31, '.', 36, '.', 31, '.', 27, '.', 31, '.', 34, '.', 31, '.'], pad: true },
    punk: { name: 'Punk', title: 'Sem Freio', file: 'audio/trilhas/Sem_Freio.mp3', bpm: 176, roots: [40, 45, 47, 45], k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.',
      bass: [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.'], guitar: [0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.', 0, '.'], drive: 18 },
    metal: { name: 'Metal', title: 'Aço em Brasa', file: 'audio/trilhas/Aco_em_Brasa.mp3', bpm: 148, roots: [28, 28, 31, 30], k: 'xx.xxx.xxx.xxx.x', s: '....x.......x...', h: 'x...x...x...x...',
      bass: [0, 0, '.', 0, 0, 0, '.', 0, 0, 0, '.', 1, 0, 0, 3, 1], guitar: [12, 12, '.', 12, 12, 12, '.', 12, 12, 12, '.', 13, 12, 12, 15, 13], drive: 60, mute: true },
    rock: { name: 'Rock', bpm: 118, roots: [45, 43, 38, 45], k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.',
      bass: [-12, '.', -12, '.', -12, '.', -12, -12, -12, '.', -12, '.', -5, '.', -2, '.'], guitar: [0, '.', '.', 0, '.', '.', 0, '.', 0, '.', '.', '.', 0, '.', 0, '.'], drive: 9 },
    lofi: { name: 'Lo-fi', title: 'Café às 3:17', file: 'audio/trilhas/Cafe_as_3_17.mp3', bpm: 74, roots: [50, 55, 48, 45], k: 'x......x..x.....', s: '....x.......x...', h: 'x.xxx.x.x.x.x.xx',
      bass: [-12, '.', '.', '.', '.', '.', '.', -12, '.', '.', -5, '.', '.', '.', '.', '.'], lead: ['.', '.', 19, '.', '.', '.', 22, '.', '.', 24, '.', '.', 22, '.', '.', '.'], keys: true, swing: 0.18 }
  };

  Object.assign(tracks, {
    metal2: { name: 'Metal', title: 'Aço em Brasa (estendida)', file: 'audio/trilhas/Aco_em_Brasa_Versao_Estendida.mp3' },
    lofi2: { name: 'Lo-fi', title: 'Quarto Depois da Chuva', file: 'audio/trilhas/Quarto_Depois_da_Chuva.mp3' },
    lofi3: { name: 'Lo-fi', title: 'Fita Rebobinada', file: 'audio/trilhas/Fita_Rebobinada.mp3' }
  });
  // ordem do menu: agrupa por gênero
  const order = ['cyberpunk', 'punk', 'metal', 'metal2', 'rock', 'lofi', 'lofi2', 'lofi3'];
  Object.keys(tracks).sort((a, b) => order.indexOf(a) - order.indexOf(b)).forEach((id) => { const t = tracks[id]; delete tracks[id]; tracks[id] = t; });

  const hz = (note) => 440 * 2 ** ((note - 69) / 12);

  function createRig(ctx) {
    const master = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 8;
    master.connect(limiter).connect(ctx.destination);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
    return { ctx, master, noise };
  }

  function envelope(rig, at, peak, length, out = rig.master) {
    const gain = rig.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    gain.connect(out);
    return gain;
  }

  function tone(rig, at, freq, length, peak, type, cutoff, out) {
    const osc = rig.ctx.createOscillator();
    const filter = rig.ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    osc.connect(filter).connect(envelope(rig, at, peak, length, out));
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  function hit(rig, at, length, peak, type, freq) {
    const source = rig.ctx.createBufferSource();
    const filter = rig.ctx.createBiquadFilter();
    source.buffer = rig.noise;
    filter.type = type;
    filter.frequency.value = freq;
    source.connect(filter).connect(envelope(rig, at, peak, length));
    source.start(at, Math.random() * 0.5);
    source.stop(at + length + 0.02);
  }

  function kick(rig, at) {
    const osc = rig.ctx.createOscillator();
    osc.frequency.setValueAtTime(140, at);
    osc.frequency.exponentialRampToValueAtTime(45, at + 0.12);
    osc.connect(envelope(rig, at, 0.7, 0.2));
    osc.start(at);
    osc.stop(at + 0.22);
  }

  // acorde de quinta com distorção
  function guitar(rig, at, note, length, drive) {
    const shaper = rig.ctx.createWaveShaper();
    shaper.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(drive * (i / 511.5 - 1)));
    const cab = rig.ctx.createBiquadFilter();
    cab.type = 'lowpass';
    cab.frequency.value = 3200;
    const out = envelope(rig, at, 0.11, length);
    shaper.connect(cab).connect(out);
    [0, 7, 12].forEach((interval) => {
      const osc = rig.ctx.createOscillator();
      const level = rig.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = hz(note + interval);
      level.gain.value = 0.3;
      osc.connect(level).connect(shaper);
      osc.start(at);
      osc.stop(at + length + 0.02);
    });
  }

  function playStep(rig, track, step, time) {
    const i = step % 16;
    const root = track.roots[Math.floor(step / 16) % track.roots.length];
    const unit = 60 / track.bpm / 4;
    const at = time + (i % 2 ? (track.swing || 0) * unit : 0);
    const soft = track.keys ? 0.5 : 1;
    if (track.k[i] === 'x') kick(rig, at);
    if (track.s[i] === 'x') { hit(rig, at, 0.16, 0.32 * soft, 'bandpass', track.keys ? 1400 : 2100); tone(rig, at, 185, 0.1, 0.18 * soft, 'triangle', 900); }
    if (track.h[i] === 'x') hit(rig, at, 0.045, 0.13 * soft, 'highpass', track.keys ? 5000 : 8000);
    if (track.bass && track.bass[i] !== '.') tone(rig, at, hz(root + track.bass[i]), unit * 1.7, 0.26, track.keys ? 'triangle' : 'sawtooth', track.keys ? 700 : 520);
    if (track.guitar && track.guitar[i] !== '.') guitar(rig, at, root + track.guitar[i], unit * (track.mute ? 0.9 : 1.9), track.drive);
    if (track.lead && track.lead[i] !== '.') tone(rig, at, hz(root + track.lead[i]), unit * (track.keys ? 4 : 1.6), 0.09, track.keys ? 'sine' : 'square', 2600);
    if (i === 0 && (track.pad || track.keys)) {
      const chord = track.keys ? [0, 3, 7, 10, 14] : [12, 15, 19];
      chord.forEach((interval) => tone(rig, at, hz(root + interval + (track.pad ? 12 : 0)), unit * 15, track.keys ? 0.07 : 0.035, track.keys ? 'triangle' : 'sawtooth', track.keys ? 1500 : 1100));
    }
  }

  let rig = null;
  let timer = null;
  let current = null;
  let volume = 0.6;
  let clip = null;
  let paused = false;
  let loopOne = false;

  function stop() {
    clearInterval(timer);
    if (clip) { clip.pause(); clip = null; }
    current = null;
    paused = false;
    if (rig) { rig.ctx.close(); rig = null; }
  }

  function play(id) {
    stop();
    const track = tracks[id];
    if (!track) return;
    current = id;
    if (track.file) {
      clip = new Audio(track.file);
      clip.loop = loopOne;
      clip.volume = volume;
      clip.addEventListener('ended', () => api.onend && api.onend());
      clip.play().catch(() => { paused = true; api.onchange && api.onchange(); });
      return;
    }
    rig = createRig(new AudioContext());
    rig.master.gain.value = volume;
    let step = 0;
    let next = rig.ctx.currentTime + 0.08;
    const schedule = () => {
      // agenda com folga para não falhar quando a aba fica em segundo plano
      if (next < rig.ctx.currentTime) next = rig.ctx.currentTime + 0.05;
      while (next < rig.ctx.currentTime + 1.2) {
        playStep(rig, track, step, next);
        step += 1;
        next += 60 / track.bpm / 4;
      }
    };
    schedule();
    timer = setInterval(schedule, 200);
  }

  function toggle() {
    if (!current) return;
    paused = !paused;
    if (clip) { if (paused) clip.pause(); else clip.play().catch(() => {}); }
    else if (rig) { if (paused) rig.ctx.suspend(); else rig.ctx.resume(); }
  }

  // usado nos testes: gera um trecho sem tocar nas caixas de som
  async function render(id, seconds) {
    const track = tracks[id];
    const offline = createRig(new OfflineAudioContext(1, 44100 * seconds, 44100));
    offline.master.gain.value = 0.6;
    const unit = 60 / track.bpm / 4;
    for (let step = 0; step * unit < seconds - 0.3; step += 1) playStep(offline, track, step, step * unit);
    return (await offline.ctx.startRendering()).getChannelData(0);
  }

  const api = {
    tracks, order, play, stop, toggle, render, onend: null, onchange: null,
    get current() { return current; },
    get paused() { return paused; },
    get seekable() { return Boolean(clip && isFinite(clip.duration)); },
    get time() { return clip ? clip.currentTime : 0; },
    get duration() { return clip && isFinite(clip.duration) ? clip.duration : 0; },
    seek(seconds) { if (clip) clip.currentTime = seconds; },
    get loopOne() { return loopOne; },
    set loopOne(value) { loopOne = value; if (clip) clip.loop = value; },
    get volume() { return volume; },
    set volume(value) { volume = value; if (clip) clip.volume = value; if (rig) rig.master.gain.value = value; }
  };
  window.KatanaMusic = api;
})();

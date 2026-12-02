(() => {
  const template = document.getElementById('window-template');
  const layer = document.getElementById('window-layer');
  const windows = new Map();
  let zIndex = 10;

  function notify(title, message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    const strong = document.createElement('strong');
    const span = document.createElement('span');
    strong.textContent = title;
    span.textContent = message;
    toast.append(strong, span);
    document.getElementById('toast-region').appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function highlight(appId) {
    document.querySelectorAll('.nav-item').forEach((item) => item.classList.toggle('active', item.dataset.app === (appId || 'home')));
    windows.forEach((el, id) => el.classList.toggle('is-focused', id === appId));
  }

  function focus(appId) {
    const el = windows.get(appId);
    if (!el) return;
    el.style.zIndex = ++zIndex;
    highlight(appId);
  }

  // clicar dentro dos painéis principais mantém "Inicio" marcado no menu
  const panels = ['files', 'terminal', 'evidence'];

  function render(appId) {
    const el = windows.get(appId);
    if (!el) return;
    const app = KatanaUI.apps[appId];
    const body = el.querySelector('.window-body');
    const scroller = body.querySelector('[data-scroll]');
    const scroll = scroller ? scroller.scrollTop : 0;
    body.innerHTML = app.view();
    app.bind?.(body);
    const next = body.querySelector('[data-scroll]');
    if (next) next.scrollTop = scroll;
  }

  function open(appId) {
    const app = KatanaUI.apps[appId];
    if (!app) return;
    if (windows.has(appId)) {
      windows.get(appId).classList.remove('is-minimized');
      focus(appId);
      return;
    }
    const el = template.content.firstElementChild.cloneNode(true);
    el.dataset.app = appId;
    el.querySelector('.window-title strong').textContent = app.title;
    el.style.zIndex = 1;
    el.querySelector('.window-icon').innerHTML = KatanaUI.icon(app.icon);
    windows.set(appId, el);
    layer.appendChild(el);
    wire(appId, el);
    render(appId);
    focus(appId);
  }

  function minimize(appId) {
    windows.get(appId)?.classList.add('is-minimized');
    highlight(null);
  }

  function close(appId) {
    windows.get(appId)?.remove();
    windows.delete(appId);
    highlight(null);
  }

  function wire(appId, el) {
    el.addEventListener('mousedown', (event) => {
      if (event.target.closest('.window-controls')) return;
      focus(appId);
      if (panels.includes(appId)) highlight(null);
    });
    el.querySelector('[data-action="close"]').addEventListener('click', () => close(appId));
    el.querySelector('[data-action="minimize"]').addEventListener('click', () => minimize(appId));
    el.querySelector('[data-action="maximize"]').addEventListener('click', () => { el.classList.toggle('is-maximized'); focus(appId); });
    el.querySelector('.window-titlebar').addEventListener('mousedown', (event) => {
      if (event.target.closest('.window-controls') || el.classList.contains('is-maximized')) return;
      event.preventDefault();
      const scale = window.KatanaUI.scale || 1;
      const start = { x: event.clientX / scale - el.offsetLeft, y: event.clientY / scale - el.offsetTop };
      const size = { width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px` };
      const move = (e) => {
        Object.assign(el.style, size);
        el.style.left = `${Math.min(Math.max(0, e.clientX / scale - start.x), layer.clientWidth - 120)}px`;
        el.style.top = `${Math.min(Math.max(0, e.clientY / scale - start.y), layer.clientHeight - 40)}px`;
      };
      const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });
  }

  function home() {
    [...windows.keys()].forEach(close);
    ['evidence', 'terminal', 'files'].forEach(open);
    highlight(null);
  }

  window.katanaWindowManager = { open, close, home, refresh: render, focus, notify };
})();

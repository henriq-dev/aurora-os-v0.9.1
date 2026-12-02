(() => {
  const paths = {
    logo: '<circle cx="12" cy="12" r="10"/><path d="M8 17 17 6M8 8v6"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
    check: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 12 3 3 5-6"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
    network: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="m11 7-5 9M13 7l5 9M7 18h10"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    message: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
    chart: '<path d="M4 20h17M7 17v-5M12 17V5M17 17V9"/>',
    file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6M9 17h6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',
    back: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    forward: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 1H4zM10 20h4"/>',
    exit: '<path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/>',
    clue: '<path d="M4 8h16v12H4zM9 8V4h6v4"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    delta: '<path d="M12 3 2 21h20zM12 10l-4 8h8z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c4 5 4 13 0 18M12 3c-4 5-4 13 0 18"/>',
    wifi: '<path d="M3 9c5-5 13-5 18 0M6 13c3-3 9-3 12 0M9.5 16.5c1.500-1.500 3.500-1.500 5 0M12 20h.01"/>',
    volume: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9c2 2 2 4 0 6M19.500 6.500c3.500 3.500 3.500 7.500 0 11"/>',
    chevron: '<path d="m6 15 6-6 6 6"/>',
    bars: '<path d="M5 20v-4M10 20v-8M15 20V8M20 20V4" stroke-width="3.500"/>',
    home: '<path d="m4 11 8-7 8 7v9H4z"/>'
  };
  // ícones cheios (menu, barra superior e janelas)
  Object.assign(paths, {
    'home-solid': '<path class="f" d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/>',
    'folder-solid': '<path class="f" d="M2 5h7l2 3h11v12H2z"/>',
    'terminal-solid': '<rect class="f" x="2" y="4" width="20" height="16" rx="2"/><path class="cut" d="m6 9 3 3-3 3M12 16h5"/>',
    'network-solid': '<circle class="f" cx="12" cy="12" r="10"/><path class="cut" d="M12 8v1M8 16l4-4 4 4"/><circle class="cut" cx="12" cy="7.500" r="1.500"/>',
    'clue-solid': '<path class="f" d="M3 9h18v11H3zM8 4h8v5h-3V7h-2v2H8z"/>',
    'gear-solid': '<path class="f" fill-rule="evenodd" d="M10 2h4l.5 3 1.6.7 2.5-1.8 2.8 2.8-1.8 2.5.7 1.6 3 .5v4l-3 .5-.7 1.6 1.8 2.5-2.8 2.8-2.5-1.8-1.6.7-.5 3h-4l-.5-3-1.6-.7-2.500 1.8-2.8-2.8 1.8-2.500-.7-1.6-3-.5v-4l3-.5.7-1.6-1.8-2.500 2.8-2.8 2.500 1.8L9.500 5zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z"/>',
    'exit-solid': '<path class="f" d="M3 3h11v5h-3v8h3v5H3zM13 10h4V6l6 6-6 6v-4h-4z"/>',
    'bell-solid': '<path class="f" d="M5 17v-7a7 7 0 0 1 14 0v7l2 2H3zM9.500 20h5a2.500 2.500 0 0 1-5 0z"/>',
    'lock-solid': '<rect class="f" x="4" y="10" width="16" height="12" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke-width="3"/>',
    'cube-solid': '<path fill="#6cc4ff" stroke="none" d="m12 2 9 5-9 5-9-5z"/><path fill="#1f7fe0" stroke="none" d="m3 8 8.500 5v9L3 17z"/><path fill="#1559ad" stroke="none" d="m21 8-8.500 5v9L21 17z"/>',
    'shield-solid': '<path fill="#3aa6ff" stroke="none" d="M12 2 4 5v7c0 5 3.500 8 8 10z"/><path fill="#1767c4" stroke="none" d="m12 2 8 3v7c0 5-3.500 8-8 10z"/>'
  });
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.file}</svg>`;
  const escapeHtml = (value) => String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  window.KatanaUI = { icon, escapeHtml, apps: {} };
})();

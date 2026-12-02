(() => {
  const { icon, escapeHtml, apps } = KatanaUI;
  const ROOT = '/documentos';
  let selected = `${ROOT}/mensagem_aurora.txt`;
  let opened = null;
  let query = '';
  const past = [];
  let future = [];

  function show(path) {
    selected = null;
    opened = null;
    query = '';
    KatanaCore.update({ currentPath: path });
  }
  function go(path) {
    past.push(KatanaCore.state.currentPath);
    future = [];
    show(path);
  }

  KatanaUI.openFile = (path) => {
    katanaWindowManager.open('files');
    const folder = path.split('/').slice(0, -1).join('/');
    if (folder !== KatanaCore.state.currentPath) go(folder);
    selected = path;
    opened = path;
    KatanaCore.inspectFile(path);
  };

  function summary() {
    const count = VirtualFS.list(KatanaCore.state.currentPath).length;
    const file = VirtualFS.files[selected];
    return `<span>${count} ${count === 1 ? 'item' : 'itens'}</span>${selected ? `<span>1 item selecionado${file ? ` (${file.size})` : ''}</span>` : ''}`;
  }

  function view() {
    const path = KatanaCore.state.currentPath;
    const rows = VirtualFS.list(path).map((file) => {
      const full = VirtualFS.resolve(file.name, path);
      const name = file.name.replace(/\/$/, '');
      return `<tr tabindex="0" data-path="${full}" data-name="${name.toLowerCase()}" data-dir="${file.directory}" class="${full === selected ? 'selected' : ''}">
        <td><i class="${file.directory ? 'folder-glyph' : 'file-glyph'}"></i>${escapeHtml(name)}</td><td>${file.size || ''}</td><td>${file.type || ''}</td><td>${file.modified || ''}</td></tr>`;
    }).join('');
    const file = opened && VirtualFS.files[opened];
    const preview = file ? `<section class="file-preview">
        <header><strong>${file.name}</strong><span>${file.encoded ? '<button class="button" data-cipher>Enviar ao Cipher</button>' : ''}<button class="button" data-close-preview>Fechar</button></span></header>
        <pre>${escapeHtml(file.content)}</pre></section>` : '';
    return `<div class="toolbar">
        <button class="icon-button" data-back title="Voltar" ${past.length ? '' : 'disabled'}>${icon('back')}</button>
        <button class="icon-button" data-forward title="Avançar" ${future.length ? '' : 'disabled'}>${icon('forward')}</button>
        <button class="icon-button" data-refresh title="Atualizar">${icon('refresh')}</button>
        <div class="path"><i class="folder-glyph blue"></i><span>${path}</span></div>
        <label class="search">${icon('search')}<input placeholder="Pesquisar arquivos..." value="${escapeHtml(query)}" /></label>
      </div>
      <div class="file-table" data-scroll><table><thead><tr><th>Nome</th><th>Tamanho</th><th>Tipo</th><th>Modificado</th></tr></thead><tbody>${rows}</tbody></table>
      ${rows ? '' : '<div class="empty-state">Pasta vazia.</div>'}</div>${preview}
      <footer class="statusline">${summary()}</footer>`;
  }

  function bind(el) {
    const rows = [...el.querySelectorAll('tr[data-path]')];
    const search = el.querySelector('.search input');
    const filter = () => { query = search.value; rows.forEach((row) => row.classList.toggle('hidden', !row.dataset.name.includes(query.toLowerCase()))); };
    search.addEventListener('input', filter);
    filter();
    const activate = (row) => {
      const path = row.dataset.path;
      if (row.dataset.dir === 'true') { go(path); return; }
      selected = path;
      opened = path;
      KatanaCore.inspectFile(path);
    };
    rows.forEach((row) => {
      row.addEventListener('click', () => {
        selected = row.dataset.path;
        rows.forEach((r) => r.classList.toggle('selected', r === row));
        el.querySelector('.statusline').innerHTML = summary();
      });
      row.addEventListener('dblclick', () => activate(row));
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter') activate(row); });
    });
    el.querySelector('[data-back]').addEventListener('click', () => { future.push(KatanaCore.state.currentPath); show(past.pop()); });
    el.querySelector('[data-forward]').addEventListener('click', () => { past.push(KatanaCore.state.currentPath); show(future.pop()); });
    el.querySelector('[data-refresh]').addEventListener('click', () => katanaWindowManager.refresh('files'));
    el.querySelector('[data-close-preview]')?.addEventListener('click', () => { opened = null; katanaWindowManager.refresh('files'); });
    el.querySelector('[data-cipher]')?.addEventListener('click', () => katanaWindowManager.open('cipher'));
  }

  apps.files = { title: 'Arquivos do Sistema', icon: 'cube-solid', view, bind };
})();

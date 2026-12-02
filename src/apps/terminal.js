(() => {
  const prompt = () => `user@investigacao:${KatanaCore.state.currentPath.replace('/documentos', '~')}$`;
  const shortcuts = { netmap: 'netmap', cipher: 'cipher', evidence: 'evidence', mail: 'messages' };

  const commands = [['help', 'Mostra esta ajuda'], ['scan', 'Analisa o sistema'], ['connect', 'Conecta a um servidor'], ['decrypt', 'Tenta descriptografar arquivos'], ['search', 'Busca por palavras-chave'], ['clear', 'Limpa o terminal']];
  const help = () => `<div>Comandos disponíveis:</div>${commands.map(([name, text]) => `<div class="help-row"><b>${name}</b>- ${text}</div>`).join('')}`;

  function view() {
    return `<div class="terminal">
      <div class="terminal-output" data-scroll><div><span class="who">user@investigacao</span>:<span class="tilde">~</span>$ help</div>${help()}</div>
      <form><label class="prompt">${prompt()}</label><input autocomplete="off" spellcheck="false" aria-label="Comando do terminal" /></form></div>`;
  }

  function bind(el) {
    const output = el.querySelector('.terminal-output');
    const input = el.querySelector('input');
    const label = el.querySelector('.prompt');
    const history = [];
    let cursor = 0;
    const print = (text, cls = '') => {
      const line = document.createElement('div');
      line.className = cls;
      line.textContent = text;
      output.appendChild(line);
    };

    function run(raw) {
      const [command, ...args] = raw.trim().split(/\s+/);
      if (!command) return;
      print(`${prompt()} ${raw}`, 'command');
      const path = KatanaCore.state.currentPath;
      if (command === 'help') output.insertAdjacentHTML('beforeend', help());
      else if (command === 'scan') {
        Object.values(VirtualFS.files).forEach((f) => print(`[+] ${f.name}${f.encoded ? '  (conteúdo codificado)' : ''}`));
        print(`[OK] ${Object.keys(VirtualFS.files).length} arquivos analisados · ${KatanaCore.state.discoveredNodes.length} nós de rede conhecidos.`, 'ok');
      } else if (command === 'connect') {
        print('[OK] Servidor Aurora: acesso autorizado (simulado).', 'ok');
        katanaWindowManager.open('netmap');
      } else if (command === 'decrypt') {
        print('[+] Abrindo o Cipher para analisar mensagem_aurora.txt...');
        katanaWindowManager.open('cipher');
      }
      else if (command === 'clear') output.innerHTML = '';
      else if (command === 'pwd') print(path);
      else if (command === 'ls') VirtualFS.list(path).forEach((f) => print(`${f.name.padEnd(30)}${(f.size || '—').padEnd(8)}${f.type || 'Pasta'}`));
      else if (command === 'cd') {
        const target = VirtualFS.resolve(args[0] || '/documentos', path);
        if (VirtualFS.directories.includes(target)) KatanaCore.update({ currentPath: target });
        else print('Diretório não encontrado.', 'warn');
      } else if (command === 'cat') {
        const file = VirtualFS.read(args[0], path);
        if (file) { print(file.content); KatanaCore.inspectFile(VirtualFS.resolve(args[0], path)); }
        else print(args[0] ? 'Arquivo não encontrado.' : 'Uso: cat <arquivo>', 'warn');
      } else if (command === 'search') {
        const term = args.join(' ').toLowerCase();
        if (!term) print('Uso: search <termo>', 'warn');
        else {
          const found = Object.values(VirtualFS.files).filter((f) => f.content.toLowerCase().includes(term));
          found.forEach((f) => print(`[OK] ${f.name}: ocorrência encontrada`, 'ok'));
          if (!found.length) print('Nenhuma ocorrência.');
        }
      } else if (command === 'status') {
        const objectives = KatanaCore.missions.getObjectives();
        print(`[OK] Objetivos: ${objectives.filter((o) => o.complete).length}/${objectives.length} | Evidências: ${KatanaCore.state.evidence.length} | Risco: ${KatanaCore.state.trace}%`, 'ok');
      } else if (command === 'evidence-list') {
        KatanaCore.state.evidence.forEach((e) => print(`[CONFIRMADA] ${e.title} — ${e.detail}`, 'ok'));
        if (!KatanaCore.state.evidence.length) print('Nenhuma evidência ainda.');
      } else if (shortcuts[command]) katanaWindowManager.open(shortcuts[command]);
      else if (command === 'exit') katanaWindowManager.close('terminal');
      else print(`Comando não reconhecido: ${command}. Use help.`, 'warn');
      label.textContent = prompt();
      output.scrollTop = output.scrollHeight;
    }

    el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.trim()) history.push(input.value);
      cursor = history.length;
      run(input.value);
      input.value = '';
    });
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] || '';
    });
    el.querySelector('.terminal').addEventListener('click', () => { if (!String(getSelection())) input.focus(); });
  }

  KatanaUI.apps.terminal = { title: 'Terminal de Investigação', icon: 'terminal-solid', view, bind };
})();

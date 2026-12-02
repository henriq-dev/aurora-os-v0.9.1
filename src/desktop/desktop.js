(() => {
  const $ = (id) => document.getElementById(id);
  const wm = katanaWindowManager;
  const stage = $('stage');
  document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = KatanaUI.icon(el.dataset.icon); });
  document.querySelectorAll('button[data-app]').forEach((button) => button.addEventListener('click', () => (button.dataset.app === 'home' ? wm.home() : wm.open(button.dataset.app))));

  // A tela é desenhada em 1672 x 941 e escalada para caber na janela.
  function fit() {
    const scale = Math.min(innerWidth / 1672, innerHeight / 941);
    KatanaUI.scale = scale;
    stage.style.width = `${innerWidth / scale}px`;
    stage.style.height = `${innerHeight / scale}px`;
    stage.style.transform = `scale(${scale})`;
  }
  addEventListener('resize', fit);
  fit();

  // Relógio da história: começa em 14/11/2026 21:47 e avança em tempo real.
  const started = Date.now();
  const origin = new Date(2026, 10, 14, 21, 47).getTime();
  // Mostra o que fazer agora; o clique abre o lugar certo.
  const steps = {
    receive_contact: ['Leia a mensagem de Mira (sino)', 'messages'],
    read_report: ['Abra relatorio_encerramento.txt com duplo clique', 'files'],
    inspect_log: ['Abra registro_de_acesso.log com duplo clique', 'files'],
    decode_message: ['Decodifique a mensagem no Cipher', 'cipher'],
    solve_binary: ['Resolva o código binário no Cipher', 'cipher'],
    solve_logic: ['Resolva a sequência lógica no Cipher', 'cipher'],
    connect_evidence: ['Confirme 3 relações no Mapa de Rede', 'netmap'],
    receive_mira2: ['Leia a nova mensagem de Mira (sino)', 'messages'],
    open_vault: ['Abra o cofre no Cipher; a chave está no servidor.log', 'cipher'],
    read_orders: ['Abra sistema/cofre_aberto.txt', 'files'],
    accuse: ['Registre o responsável no Cipher (Acusação)', 'cipher']
  };
  let nextApp = 'objectives';
  $('next-step').addEventListener('click', () => wm.open(nextApp));
  function updateNextStep() {
    const pending = KatanaCore.missions.getObjectives().find((o) => !o.complete);
    const [text, app] = pending ? steps[pending.id] : ['Caso Aurora resolvido, por enquanto', 'objectives'];
    nextApp = app;
    $('next-step').textContent = pending ? `Próximo passo: ${text}` : text;
  }

  function updateStatus() {
    updateNextStep();
    $('game-over').classList.toggle('hidden', KatanaCore.state.trace < 100);
    const now = new Date(origin + Date.now() - started);
    const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    $('clock').textContent = time;
    $('tray-clock').textContent = time;
    $('date').textContent = now.toLocaleDateString('pt-BR');
    const { objectives, evidence, trace } = KatanaCore.state;
    $('found').textContent = `${evidence.length} ${evidence.length === 1 ? 'pista encontrada' : 'pistas encontradas'}`;
    $('risk-value').textContent = `${trace}%`;
    $('risk-bar').style.width = `${trace}%`;
    $('goal-files').classList.toggle('done', Boolean(objectives.read_report && objectives.inspect_log && objectives.decode_message));
    $('goal-link').classList.toggle('done', Boolean(objectives.connect_evidence));
    $('goal-truth').classList.toggle('done', KatanaCore.missions.isMissionComplete());
    $('unread').classList.toggle('hidden', Boolean(KatanaCore.missions.isMissionComplete() ? objectives.receive_mira2 : objectives.receive_contact));
  }

  // Pesquisa da barra inferior: abre aplicativos e arquivos.
  const targets = { Arquivos: 'files', Terminal: 'terminal', 'Mapa de Rede': 'netmap', Pistas: 'evidence', Mensagens: 'messages', Cipher: 'cipher', Analisador: 'analyzer', Relatórios: 'reports', Objetivos: 'objectives', Configurações: 'settings' };
  [...Object.keys(targets), ...Object.values(VirtualFS.files).map((f) => f.name)].forEach((name) => {
    const option = document.createElement('option');
    option.value = name;
    $('search-list').appendChild(option);
  });
  $('search-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const term = $('search-input').value.trim().toLowerCase();
    if (!term) return;
    const app = Object.keys(targets).find((name) => name.toLowerCase().includes(term));
    const file = Object.keys(VirtualFS.files).find((path) => path.split('/').pop().includes(term));
    if (app) wm.open(targets[app]);
    else if (file) KatanaUI.openFile(file);
    else return wm.notify('Pesquisa', 'Nada encontrado.');
    $('search-input').value = '';
  });

  $('retry').addEventListener('click', () => KatanaCore.update({ trace: 34 }));

  $('quit').addEventListener('click', () => {
    const label = $('quit').querySelector('em');
    if (label.textContent !== 'Sair') {
      label.textContent = 'Sair';
      if (window.katana) return window.close();
      return wm.notify('Sair', 'No navegador, feche esta aba para sair.');
    }
    label.textContent = 'Clique para confirmar';
    setTimeout(() => { label.textContent = 'Sair'; }, 3000);
  });

  KatanaCore.subscribe(({ type }) => {
    updateStatus();
    if (type === 'objective') wm.notify('Missão atualizada', 'Novo objetivo concluído.');
    if (type === 'evidence') wm.notify('Evidência registrada', 'A investigação recebeu uma nova pista.');
    if (type === 'mission-complete') wm.notify('Missão concluída', KatanaCore.missions.allDone() ? 'O caso Aurora tem um responsável. Mais missões em breve.' : 'O Contato foi encerrado. Mira enviou uma nova mensagem.');
    // adiado: evita recriar a tela no meio do clique que gerou o evento
    if (type === 'state') queueMicrotask(() => ['files', 'evidence', 'reports', 'objectives'].forEach((id) => wm.refresh(id)));
  });

  updateStatus();
  setInterval(updateStatus, 1000);
  setTimeout(() => {
    $('boot-screen').classList.add('hidden');
    $('main-menu').classList.remove('hidden');
  }, 900);
})();

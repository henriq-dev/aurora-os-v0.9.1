(() => {
  const { icon, apps } = KatanaUI;
  const wm = () => katanaWindowManager;

  // Mensagens
  apps.messages = {
    title: 'MENSAGENS', icon: 'message',
    view: () => {
      const o = KatanaCore.state.objectives;
      const second = KatanaCore.missions.isMissionComplete() ? `<div class="box"><small>Mira &lt;contato@aurora.local&gt; · 22:05</small><h3>O cofre da Aurora</h3><p>Você conseguiu. Mas o que importa está num cofre, no arquivo sistema/cofre.txt. A chave são quatro dígitos: a hora em que o pedido de desligamento foi ignorado, sem os dois pontos. Abra o cofre e me diga quem deu a ordem.</p><p class="accent">— Mira</p></div>
        <button class="button primary" data-read2 ${o.receive_mira2 ? 'disabled' : ''}>${o.receive_mira2 ? '✓ Contato registrado' : 'Marcar como lida'}</button>` : '';
      return `<div class="content" data-scroll>${second}<div class="box"><small>Mira &lt;contato@aurora.local&gt; · 19:32</small><h3>O Projeto Aurora não terminou</h3><p>Você não me conhece, mas encontrei seu contato no arquivo de casos antigos. A Aurora afirma que a operação foi encerrada às 19:20. Os registros continuam ativos. Comece pelo relatório e compare-o com os acessos posteriores. Não confie em uma única pista.</p><p class="accent">— Mira</p></div>
      <button class="button primary" data-read ${o.receive_contact ? 'disabled' : ''}>${o.receive_contact ? '✓ Contato registrado' : 'Marcar contato como lido'}</button></div>`;
    },
    bind: (el) => {
      el.querySelector('[data-read]').addEventListener('click', () => { KatanaCore.complete('receive_contact'); wm().refresh('messages'); });
      el.querySelector('[data-read2]')?.addEventListener('click', () => { KatanaCore.complete('receive_mira2'); wm().refresh('messages'); });
    }
  };

  // NetMap
  const nodes = {
    gateway: { name: 'Gateway Aurora', desc: 'Entrada inicial da rede investigada.', file: 'relatorio_encerramento.txt', x: 16, y: 55 },
    database: { name: 'Database', desc: 'Registros de nomes e acessos citados nos documentos.', file: 'registro_de_acesso.log', x: 46, y: 32 },
    backup: { name: 'Backup', desc: 'Cópias antigas ainda não analisadas.', file: '—', x: 78, y: 68 },
    unknown: { name: 'Nó desconhecido', desc: 'Ponto indicado pela mensagem cifrada.', file: 'mensagem_aurora.txt', x: 76, y: 18 }
  };
  const links = [['gateway', 'database'], ['database', 'backup'], ['database', 'unknown']];
  let node = null;
  apps.netmap = {
    title: 'MAPA DE REDE', icon: 'network',
    view: () => {
      const { discoveredNodes: found, connectedNodes: linked } = KatanaCore.state;
      const info = node && nodes[node];
      return `<div class="map-layout"><div class="map-canvas">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">${links.map(([a, b]) => `<line class="${found.includes(b) ? 'on' : ''}" x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}"/>`).join('')}</svg>
        ${Object.entries(nodes).map(([id, n]) => `<button class="map-node ${found.includes(id) ? 'found' : ''} ${linked.includes(id) ? 'linked' : ''} ${node === id ? 'selected' : ''}" style="left:${n.x}%;top:${n.y}%" data-node="${id}">${found.includes(id) ? n.name : 'Bloqueado'}</button>`).join('')}
        </div><aside><h3>${info ? info.name : 'Selecione um nó'}</h3><p>${info ? info.desc : 'Clique em um sistema descoberto.'}</p><p><small>Arquivo associado</small><br>${info ? info.file : '—'}</p><p><small>Relações confirmadas</small><br>${linked.length} (mínimo 3)</p>
        <button class="button primary" data-connect ${!node || linked.includes(node) ? 'disabled' : ''}>${node && linked.includes(node) ? '✓ Relação confirmada' : 'Confirmar relação'}</button></aside></div>`;
    },
    bind: (el) => {
      el.querySelectorAll('[data-node]').forEach((b) => b.addEventListener('click', () => {
        if (!KatanaCore.state.discoveredNodes.includes(b.dataset.node)) return wm().notify('Mapa de Rede', 'Nó bloqueado. Colete mais pistas.');
        node = b.dataset.node;
        wm().refresh('netmap');
      }));
      el.querySelector('[data-connect]').addEventListener('click', () => { KatanaCore.connectNode(node); wm().refresh('netmap'); });
    }
  };

  // Cipher
  const encoded = () => VirtualFS.files['/documentos/mensagem_aurora.txt'];
  const puzzles = {
    message: { tab: 'Mensagem', goal: 'decode_message', text: 'O arquivo foi alterado depois do encerramento oficial. Método sugerido: Base64.', code: () => encoded().content, action: 'Interpretar mensagem', ok: 'Pista decodificada: a chave está no pôr do sol.', clue: ['aurora-message', 'Mensagem Aurora', 'A chave está no pôr do sol.'] },
    binary: { tab: 'Binário', goal: 'solve_binary', text: 'O registro aponta para o nome de um sistema. Converta cada grupo de 8 bits em texto.', code: () => '01000001 01010101 01010010 01001111 01010010 01000001', answer: 'AURORA', action: 'Validar resposta', ok: 'Código aceito.', fail: 'Resposta incorreta. Revise os grupos de 8 bits.', clue: ['binary-clue', 'Código binário', 'A sequência revela AURORA.'] },
    logic: { tab: 'Lógica', goal: 'solve_logic', text: 'Qual é o próximo valor da janela de manutenção?', code: () => '2 · 4 · 8 · 16 · ?', answer: '32', action: 'Validar resposta', ok: 'Sequência resolvida.', fail: 'Resposta incorreta. Observe a operação entre os números.', clue: ['logic-clue', 'Sequência de manutenção', 'O próximo valor da sequência é 32.'] }
  };
  puzzles.vault = { tab: 'Cofre', show: () => KatanaCore.missions.isMissionComplete(), goal: 'open_vault', text: 'O cofre da Aurora pede 4 dígitos. Procure a hora do pedido ignorado no servidor.log, sem os dois pontos.', code: () => '[ _ _ _ _ ]', answer: '1842', action: 'Abrir cofre', ok: 'Cofre aberto. Veja sistema/cofre_aberto.txt.', fail: 'Chave incorreta. O rastreamento foi ativado.', clue: ['vault', 'Cofre da Aurora', 'O cofre foi aberto com a hora do pedido ignorado.'] };
  puzzles.accuse = { tab: 'Acusação', show: () => Boolean(KatanaCore.state.objectives.open_vault), goal: 'accuse', text: 'Quem ordenou o apagamento? Digite o nome como aparece na ordem (veja cofre_aberto.txt).', code: () => 'Responsável: ________', answer: 'M. VALE', accept: ['M. VALE', 'M VALE', 'VALE', 'MVALE'], action: 'Registrar acusação', ok: 'Acusação registrada: M. Vale.', fail: 'Nome incorreto.', clue: ['culprit', 'Responsável identificado', 'M. Vale ordenou o apagamento dos registros.'] };
  let puzzle = 'message';
  apps.cipher = {
    title: 'CIPHER', icon: 'lock',
    view: () => {
      const p = puzzles[puzzle];
      const done = KatanaCore.state.objectives[p.goal];
      return `<div class="tabs">${Object.entries(puzzles).filter(([, q]) => !q.show || q.show()).map(([id, q]) => `<button class="tab ${id === puzzle ? 'active' : ''}" data-puzzle="${id}">${q.tab}</button>`).join('')}</div>
        <form class="content"><p>${p.text}</p><pre class="code">${p.code()}</pre>
        ${p.answer && !done ? '<input class="field" name="answer" placeholder="Sua resposta" autocomplete="off" />' : ''}
        <button class="button primary" ${done ? 'disabled' : ''}>${done ? '✓ Resolvido' : p.action}</button><div class="feedback ${done ? 'ok' : ''}">${done ? p.ok : ''}</div></form>`;
    },
    bind: (el) => {
      el.querySelectorAll('[data-puzzle]').forEach((b) => b.addEventListener('click', () => { puzzle = b.dataset.puzzle; wm().refresh('cipher'); }));
      el.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const p = puzzles[puzzle];
        const given = p.answer ? e.target.answer.value.trim().toUpperCase() : '';
        if (p.answer && !given) { el.querySelector('.feedback').textContent = 'Digite uma resposta.'; return; }
        if (p.answer && !(p.accept || [p.answer]).includes(given)) { KatanaCore.increaseTrace(11); el.querySelector('.feedback').textContent = `${p.fail} Risco +11%.`; return; }
        KatanaCore.complete(p.goal);
        KatanaCore.addEvidence(...p.clue);
        if (puzzle === 'message') KatanaCore.discoverNode('unknown');
        wm().refresh('cipher');
      });
    }
  };
})();

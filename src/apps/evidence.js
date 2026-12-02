(() => {
  const { icon, escapeHtml, apps } = KatanaUI;
  const clues = [
    { id: 'report', title: 'Relatório de Encerramento', file: 'relatorio_encerramento.txt', thumb: 'paper' },
    { id: 'access-log', title: 'Registro de Acesso', file: 'registro_de_acesso.log', thumb: 'city' },
    { id: 'aurora-message', title: 'Mensagem Aurora', file: 'mensagem_aurora.txt', thumb: 'screen' }
  ];
  const extras = [
    { id: 'vault', title: 'Cofre da Aurora', thumb: 'screen' },
    { id: 'orders', title: 'Ordem de apagamento', thumb: 'paper' },
    { id: 'culprit', title: 'Responsável identificado', thumb: 'paper' },
    { id: 'binary-clue', title: 'Código binário', thumb: 'screen' },
    { id: 'logic-clue', title: 'Sequência de manutenção', thumb: 'screen' }
  ];

  // miniaturas recortadas da imagem conceitual do projeto
  const thumb = (name) => `<img class="thumb" src="assets/pista-${name}.png" alt="" />`;

  function card(clue, number, found) {
    if (!found) return `<article class="clue locked"><div class="thumb">${icon('lock')}</div><div><span class="clue-tag">Pista ${number}</span><h4>Não encontrada</h4><p>Continue investigando os arquivos.</p></div></article>`;
    return `<article class="clue">${thumb(clue.thumb)}<div><span class="clue-tag">Pista ${number}</span><h4>${clue.title}</h4><p>${escapeHtml(found.detail)}</p>${clue.file ? `<small>Arquivo: ${clue.file}</small>` : ''}</div><i class="ok-ring">✓</i></article>`;
  }

  function view() {
    const found = new Map(KatanaCore.evidences.list().map((e) => [e.id, e]));
    const list = [...clues, ...extras.filter((e) => found.has(e.id))];
    return `<div class="panel-scroll" data-scroll>${list.map((clue, i) => card(clue, i + 1, found.get(clue.id))).join('')}</div>`;
  }

  apps.evidence = { title: 'Quadro de Evidências', icon: 'lock-solid', view };
})();

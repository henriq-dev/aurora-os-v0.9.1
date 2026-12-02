(() => {
  const { escapeHtml, apps } = KatanaUI;
  let target = '';

  // Analisador: só mostra arquivos que o jogador já pode ler
  apps.analyzer = {
    title: 'ANALISADOR', icon: 'chart',
    view: () => {
      const file = VirtualFS.files[target];
      const times = file ? [...new Set(file.content.match(/\b\d{2}:\d{2}\b/g) || [])] : [];
      return `<div class="content" data-scroll><select class="field"><option value="">Escolha um arquivo...</option>${Object.entries(VirtualFS.files).map(([path, f]) => `<option value="${path}" ${path === target ? 'selected' : ''}>${f.name}</option>`).join('')}</select>
        ${file ? `<div class="box"><p><small>Tipo</small> ${file.type} · <small>Linhas</small> ${file.content.split('\n').length} · <small>Caracteres</small> ${file.content.length}</p><p><small>Horários citados</small> ${times.join(', ') || 'nenhum'}</p><p><small>Codificado</small> ${file.encoded ? 'sim — use o Cipher' : 'não'}</p></div>` : ''}</div>`;
    },
    bind: (el) => el.querySelector('select').addEventListener('change', (e) => { target = e.target.value; katanaWindowManager.refresh('analyzer'); })
  };

  apps.objectives = {
    title: 'Objetivos da missão', icon: 'check',
    view: () => `<div class="content" data-scroll><h3>${KatanaCore.missions.active.title}</h3><ul class="objectives">${KatanaCore.missions.getObjectives().map((o) => `<li class="${o.complete ? 'done' : ''}"><i>${o.complete ? '✓' : '○'}</i>${o.label}</li>`).join('')}</ul></div>`
  };

  apps.reports = {
    title: 'RELATÓRIOS', icon: 'file',
    view: () => {
      const objectives = KatanaCore.missions.getObjectives();
      const evidence = KatanaCore.evidences.list();
      const text = ['PROJETO AURORA — RELATÓRIO DO INVESTIGADOR', '', `Objetivos: ${objectives.filter((o) => o.complete).length}/${objectives.length}`, '', 'Evidências:', ...(evidence.length ? evidence.map((e) => `- [${e.at}] ${e.title}: ${e.detail}`) : ['- nenhuma até agora'])].join('\n');
      return `<div class="content" data-scroll><pre class="code">${escapeHtml(text)}</pre></div>`;
    }
  };

  apps.settings = {
    title: 'CONFIGURAÇÕES', icon: 'gear',
    view: () => `<div class="content"><label class="check"><input type="checkbox" data-blur ${document.getElementById('desktop').classList.contains('soft') ? 'checked' : ''} /> Desfocar o fundo</label>
      <div class="box"><h3>Reiniciar investigação</h3><p>Apaga objetivos, evidências e o progresso salvo.</p><button class="button danger" data-reset>Reiniciar</button></div></div>`,
    bind: (el) => {
      el.querySelector('[data-blur]').addEventListener('change', (e) => document.getElementById('desktop').classList.toggle('soft', e.target.checked));
      el.querySelector('[data-reset]').addEventListener('click', (e) => {
        if (e.target.dataset.sure) { KatanaCore.reset(); location.reload(); return; }
        e.target.dataset.sure = '1';
        e.target.textContent = 'Clique de novo para confirmar';
      });
    }
  };
})();

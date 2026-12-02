(() => {
  const bus = new KatanaEventBus();
  const saveManager = new KatanaSaveManager('katana-aurora-state-v3', 3);
  const state = new KatanaGameState(saveManager);
  const missions = new KatanaMissionManager(state, bus);
  const evidences = new KatanaEvidenceManager(state, bus);
  const progress = new KatanaProgressManager(state, bus, missions);
  VirtualFS.unlocked = (rule) => (rule === 'm2' ? missions.isMissionComplete() : rule === 'vault' ? Boolean(state.data.objectives.open_vault) : false);
  function persist() { saveManager.save(state.data); bus.emit('saved', { savedAt: new Date().toISOString() }); }
  function subscribe(handler) { return bus.on('*', handler); }
  bus.on('state', persist); bus.on('objective', persist); bus.on('evidence', persist); bus.on('node', persist); bus.on('connection', persist); bus.on('trace', persist); bus.on('mission-complete', persist);
  function inspectFile(path) { const file = VirtualFS.read(path, state.data.currentPath); if (!file) return null; state.patch({ selectedFile: path }); bus.emit('state'); if (file.name === 'relatorio_encerramento.txt') { missions.completeObjective('read_report'); evidences.add('report', 'Relatório de encerramento', 'A operação foi encerrada, todos os registros devem ser apagados.'); progress.discoverNode('database'); } if (file.name === 'registro_de_acesso.log') { missions.completeObjective('inspect_log'); evidences.add('access-log', 'Registro de acesso', 'Acesso administrativo às 19:32, após o encerramento.'); progress.discoverNode('backup'); } if (file.name === 'cofre_aberto.txt') { missions.completeObjective('read_orders'); evidences.add('orders', 'Ordem de apagamento', 'M. Vale mandou apagar tudo antes das 19:20.'); } if (file.name === 'mensagem_aurora.txt') progress.discoverNode('unknown'); return file; }
  window.KatanaCore = { mission: missions.mission, missions, evidences, progress, saveManager, get state() { return state.data; }, subscribe, save: persist, update: (values) => { state.patch(values); bus.emit('state'); }, complete: (id) => missions.completeObjective(id), addEvidence: (id, title, detail) => evidences.add(id, title, detail), discoverNode: (id) => progress.discoverNode(id), connectNode: (id) => progress.connectNode(id), increaseTrace: (amount) => progress.increaseTrace(amount), inspectFile, reset: () => { state.reset(); bus.emit('reset'); bus.emit('state'); } };
})();

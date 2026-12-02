(() => {
  const missions = [
    { id: 'aurora-001', title: 'O Contato', objectives: { receive_contact: 'Ler a mensagem de Mira', read_report: 'Ler o relatório de encerramento', inspect_log: 'Analisar o registro de acesso', decode_message: 'Decodificar a mensagem Aurora', solve_binary: 'Resolver o código binário', solve_logic: 'Resolver a sequência lógica', connect_evidence: 'Relacionar as pistas no NetMap' } },
    { id: 'aurora-002', title: 'O Cofre', objectives: { receive_mira2: 'Ler a nova mensagem de Mira', open_vault: 'Abrir o cofre da Aurora', read_orders: 'Ler a ordem de apagamento', accuse: 'Identificar o responsável' } }
  ];
  class MissionManager {
    constructor(state, bus) { this.state = state; this.bus = bus; this.missions = missions; }
    done(mission) { return Object.keys(mission.objectives).every((id) => this.state.data.objectives[id]); }
    // missão em andamento: a primeira não concluída (ou a última, quando tudo acabou)
    get active() { return this.missions.find((m) => !this.done(m)) || this.missions[this.missions.length - 1]; }
    get mission() { return this.missions[0]; }
    completeObjective(id) {
      const mission = this.missions.find((m) => m.objectives[id]);
      if (!mission || this.state.data.objectives[id]) return false;
      this.state.mutate((data) => { data.objectives[id] = true; });
      this.bus.emit('objective', { id, label: mission.objectives[id] });
      this.bus.emit('state');
      if (this.done(mission)) this.bus.emit('mission-complete', { missionId: mission.id, title: mission.title });
      return true;
    }
    isComplete(id) { return Boolean(this.state.data.objectives[id]); }
    getObjectives() { return Object.entries(this.active.objectives).map(([id, label]) => ({ id, label, complete: this.isComplete(id) })); }
    // "Revelar a verdade" na lateral = missão 1; allDone = caso inteiro
    isMissionComplete() { return this.done(this.missions[0]); }
    allDone() { return this.missions.every((m) => this.done(m)); }
  }
  window.KatanaMissionManager = MissionManager;
})();

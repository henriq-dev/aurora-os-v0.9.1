(() => {
  class EvidenceManager {
    constructor(state, bus) { this.state = state; this.bus = bus; }
    add(id, title, detail) { if (this.state.data.evidence.some((item) => item.id === id)) return false; const evidence = { id, title, detail, at: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }; this.state.data.evidence.push(evidence); this.bus.emit('evidence', evidence); this.bus.emit('state'); return true; }
    list() { return [...this.state.data.evidence]; }
    has(id) { return this.state.data.evidence.some((item) => item.id === id); }
  }
  window.KatanaEvidenceManager = EvidenceManager;
})();

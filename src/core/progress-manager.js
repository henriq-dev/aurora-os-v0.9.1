(() => {
  class ProgressManager {
    constructor(state, bus, missionManager) { this.state = state; this.bus = bus; this.missionManager = missionManager; }
    discoverNode(id) { if (this.state.data.discoveredNodes.includes(id)) return false; this.state.data.discoveredNodes.push(id); this.bus.emit('node', { id }); this.bus.emit('state'); return true; }
    connectNode(id) { if (this.state.data.connectedNodes.includes(id)) return false; this.state.data.connectedNodes.push(id); if (this.state.data.connectedNodes.length >= 3) this.missionManager.completeObjective('connect_evidence'); this.bus.emit('connection', { id }); this.bus.emit('state'); return true; }
    increaseTrace(amount) { this.state.data.trace = Math.min(100, this.state.data.trace + amount); this.bus.emit('trace', { value: this.state.data.trace }); this.bus.emit('state'); }
  }
  window.KatanaProgressManager = ProgressManager;
})();

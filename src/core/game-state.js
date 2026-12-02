(() => {
  class GameState {
    constructor(saveManager) { this.saveManager = saveManager; this.defaults = { currentPath: '/documentos', objectives: {}, evidence: [], discoveredNodes: ['gateway'], connectedNodes: [], selectedFile: null, trace: 34 }; this.data = saveManager.load(structuredClone(this.defaults)); }
    patch(values) { this.data = { ...this.data, ...values }; return this.data; }
    mutate(callback) { callback(this.data); return this.data; }
    reset() { this.data = structuredClone(this.defaults); this.saveManager.clear(); return this.data; }
  }
  window.KatanaGameState = GameState;
})();

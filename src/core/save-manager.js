(() => {
  class SaveManager {
    constructor(key = 'katana-aurora-state', version = 1) { this.key = key; this.version = version; }
    load(fallback) { try { const raw = localStorage.getItem(this.key); if (!raw) return fallback; const parsed = JSON.parse(raw); if (parsed.version === this.version && parsed.data) return { ...fallback, ...parsed.data }; if (parsed.objectives || parsed.evidence || parsed.currentPath) return { ...fallback, ...parsed }; return fallback; } catch { return fallback; } }
    save(data) { const payload = { version: this.version, savedAt: new Date().toISOString(), data }; localStorage.setItem(this.key, JSON.stringify(payload)); return payload; }
    clear() { localStorage.removeItem(this.key); }
  }
  window.KatanaSaveManager = SaveManager;
})();

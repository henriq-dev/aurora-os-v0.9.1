(() => {
  class EventBus {
    constructor() { this.listeners = new Map(); }
    on(type, handler) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(handler); return () => this.off(type, handler); }
    off(type, handler) { this.listeners.get(type)?.delete(handler); }
    emit(type, payload = {}) { const handlers = this.listeners.get(type) || []; handlers.forEach((handler) => handler(payload)); const all = this.listeners.get('*') || []; all.forEach((handler) => handler({ type, payload })); }
  }
  window.KatanaEventBus = EventBus;
})();

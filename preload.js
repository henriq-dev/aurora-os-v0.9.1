const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('katana', Object.freeze({
  version: '0.9.1',
  platform: 'desktop-simulation'
}));

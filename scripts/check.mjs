import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const required = ['src/index.html', 'src/manifest.json', 'src/sw.js', 'src/styles/menu.css', 'src/ui-start-menu.js', 'src/icons/icon-192.png', 'src/icons/icon-512.png'];
const missing = required.filter((file) => !existsSync(file));
if (missing.length) throw new Error(`Arquivos ausentes: ${missing.join(', ')}`);
const html = readFileSync('src/index.html', 'utf8');
for (const token of ['main-menu', 'pause-layer', 'manifest.json', 'ui-start-menu.js']) if (!html.includes(token)) throw new Error(`HTML sem ${token}`);
const js = ['src/ui-start-menu.js', 'src/desktop/desktop.js', 'src/core/game-core.js', 'src/audio/music.js'];
for (const file of js) { const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' }); if (result.status !== 0) throw new Error(`${file}: ${result.stderr}`); }
const manifest = JSON.parse(readFileSync('src/manifest.json', 'utf8'));
if (manifest.display !== 'fullscreen' || manifest.icons.length < 2) throw new Error('Manifesto PWA incompleto');
console.log(`OK: ${required.length} recursos, ${js.length} scripts e manifesto PWA validados.`);

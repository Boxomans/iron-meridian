// Runs tools/arenagen.js inside the game page in Electron and writes js/arenas.js.
// Usage (from the game folder): npx electron tools/run-arenagen.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
app.whenReady().then(async () => {
  try {
    const win = new BrowserWindow({ show: false, webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false } });
    await win.loadFile(path.join(root, 'index.html'));
    await new Promise(r => setTimeout(r, 1500));
    const src = fs.readFileSync(path.join(__dirname, 'arenagen.js'), 'utf8');
    const t0 = Date.now();
    const out = await win.webContents.executeJavaScript(src);
    fs.writeFileSync(path.join(root, 'js', 'arenas.js'), out);
    console.log('wrote js/arenas.js', out.length, 'bytes in', Date.now() - t0, 'ms');
  } catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
  app.quit();
});

// Renders the screenshots listed in shots.json (Node 22+, no packages): serves game/ with
// serve.ts, starts headless Chrome on a private DevTools port, opens each ?shot= query at
// 1280x720, waits for window.__shotReady and saves a PNG to the folder given (default
// screenshots-png/); tools/to-jpeg.py turns those into the JPEGs in screenshots/.
//
//   node tools/shoot.mjs [out-dir]
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = process.argv[2] ?? join(root, 'screenshots-png');
const GAME_PORT = 8731;
const CDP_PORT = 9471;
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(GAME_PORT)], { stdio: 'ignore' });
const profile = mkdtempSync(join(tmpdir(), 'bias-cut-shoot-'));
const chrome = spawn('google-chrome', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  `--user-data-dir=${profile}`, `--remote-debugging-port=${CDP_PORT}`, '--window-size=1280,720', 'about:blank',
], { stdio: 'ignore' });

async function pageSocket() {
  for (let i = 0; i < 50; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // Chrome is still starting.
    }
    await wait(200);
  }
  throw new Error('Chrome did not open a DevTools page');
}

function connect(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };
  const ready = new Promise((r) => (ws.onopen = r));
  return {
    ready,
    send(method, params = {}) {
      id += 1;
      ws.send(JSON.stringify({ id, method, params }));
      return new Promise((r) => pending.set(id, r));
    },
    close: () => ws.close(),
  };
}

try {
  mkdirSync(outDir, { recursive: true });
  const cdp = connect(await pageSocket());
  await cdp.ready;
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  for (const shot of shots) {
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${GAME_PORT}/${shot.query}` });
    let ready = false;
    for (let i = 0; i < 100 && !ready; i += 1) {
      await wait(100);
      const r = await cdp.send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
      ready = r.result?.result?.value === true;
    }
    if (!ready) throw new Error(`${shot.query} never set __shotReady`);
    await wait(150);
    const r = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const file = join(outDir, shot.name.replace(/\.jpe?g$/, '.png'));
    writeFileSync(file, Buffer.from(r.result.data, 'base64'));
    console.log(file);
  }
  cdp.close();
} finally {
  chrome.kill();
  server.kill();
}

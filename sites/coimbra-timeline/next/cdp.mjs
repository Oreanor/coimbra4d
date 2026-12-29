// One long-lived test Chrome (port 9341) and short steps against it.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function launch() {
  spawn('C:/Users/orean/AppData/Local/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9341', '--user-data-dir=C:/Users/orean/AppData/Local/Temp/claude/s/661726666710/scratchpad/chrome-profile', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--window-size=1280,800', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore', detached: true }).unref();
}
export async function connect() {
  let target;
  for (let i = 0; i < 40 && !target; i++) { try { target = (await (await fetch('http://127.0.0.1:9341/json')).json()).find((q) => q.type === 'page'); } catch {} if (!target) await sleep(300); }
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map(), errors = [];
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 400)); });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
  const until = async (e, ms, label) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(e)) return true; } catch {} await sleep(300); } throw new Error('timeout ' + label); };
  const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(file, Buffer.from(r.result.data, 'base64')); };
  await send('Runtime.enable'); await send('Page.enable');
  return { send, ev, until, shot, errors, close: () => ws.close() };
}

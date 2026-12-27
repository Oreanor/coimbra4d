// Clean pictures, no names nor panels, 1600x900. argv: name=lng,lat,height,heading,tilt …
import { connect, sleep } from './cdp.mjs';
const c = await connect(); await c.send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await c.ev(`(() => { const s = document.createElement('style'); s.id = 'bare'; s.textContent = 'main > button, main > aside, main > nav, main > div:not(:first-child) { display: none !important }'; document.head.append(s); return 1; })()`);
for (const a of process.argv.slice(2)) { const [name, v] = a.split('='), [lng, lat, height, heading, tilt] = v.split(',').map(Number);
  await c.ev(`window.__coimbra.eye.go({ id: 'x', at: [${lng}, ${lat}], height: ${height}, heading: ${heading}, tilt: ${tilt} })`); await sleep(3500); await c.shot(`shots/${name}.jpg`); }
await c.ev(`document.getElementById('bare')?.remove(); 1`); await c.send('Emulation.clearDeviceMetricsOverride'); console.log(c.errors.slice(0, 3)); c.close();

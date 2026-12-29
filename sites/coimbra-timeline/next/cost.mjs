// What each part of the picture costs the graphics card: its own timer round every drawn picture, with one part after another hidden. 1920x1080, whole sharpness.
// argv: view=lng,lat,height,heading,tilt … (the app is open already at the level to be measured)
import { connect, sleep } from './cdp.mjs';
const c = await connect(); await c.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
console.log(await c.ev(`(() => { const m = window.__coimbra.map, gl = m.renderer.getContext(), x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!x) return 'no timer';
  const p = m.pace; Object.defineProperty(p, 'scale', { get: () => 1, set: () => {}, configurable: true }); m.renderScale = 1;
  const T = window.__cost = { list: [], open: [], cpu: [] }, was = m.render.bind(m);
  m.render = () => { for (const q of [...T.open]) if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(x.GPU_DISJOINT_EXT)) T.list.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); T.open.splice(T.open.indexOf(q), 1); }
    const q = gl.createQuery(), t = performance.now(); let on = false; try { gl.beginQuery(x.TIME_ELAPSED_EXT, q); on = gl.getError() === 0; } catch {} was(); T.cpu.push(performance.now() - t); if (on) { gl.endQuery(x.TIME_ELAPSED_EXT); T.open.push(q); } };
  const kids = window.__kids = m.scene.children.map((o, i) => ({ o, name: i + ':' + (o.name || o.constructor.name) + (o.isMesh ? '/' + (o.material.name || o.material.type) + '/' + Math.round((o.geometry.index?.count ?? o.geometry.attributes.position?.count ?? 0) / 3 * (o.isInstancedMesh ? o.count : 1)) : '(' + o.children.length + ')') }));
  return kids.map((k) => k.name).join('  '); })()`));
// frames one right after another, each waited for: the card stays at its full speed, and the time is what a picture takes from first to last
const measure = async (frames = 14) => JSON.parse(await c.ev(`(() => { const m = window.__coimbra.map, gl = m.renderer.getContext(), px = new Uint8Array(4), t = [], u = []; for (let i = 0; i < ${frames}; i++) { m.renderScale = 1; const a = performance.now(); m.render(); const b = performance.now(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(5, 5, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i > 2) { t.push(performance.now() - a); u.push(b - a); } } t.sort((a, b) => a - b); u.sort((a, b) => a - b); return JSON.stringify([t[t.length >> 1], u[u.length >> 1], window.__draws ?? 0, window.__tris ?? 0]); })()`));
for (const said of process.argv.slice(2)) {
  const [name, at] = said.split('='), [lng, lat, height, heading, tilt] = at.split(',').map(Number);
  await c.ev(`window.__coimbra.eye.go({ id: 'x', at: [${lng}, ${lat}], height: ${height}, heading: ${heading}, tilt: ${tilt} })`); await sleep(2500);
  const all = await measure(24); console.log(`== ${name}: whole picture ${all[0].toFixed(1)} ms, page ${all[1].toFixed(1)} ms, `+``);
  const n = await c.ev('window.__kids.length'), out = [];
  for (let i = 0; i < n; i++) { if (!await c.ev(`window.__kids[${i}].o.visible`)) continue; await c.ev(`(() => { const o = window.__kids[${i}].o; o.__l = o.layers.mask; o.traverse((q) => { q.__l = q.layers.mask; q.layers.mask = 0; }); return 1; })()`); const m = await measure(); await c.ev(`(() => { window.__kids[${i}].o.traverse((q) => { q.layers.mask = q.__l ?? 1; }); return 1; })()`); out.push([all[0] - m[0], all[1] - m[1], await c.ev(`window.__kids[${i}].name`)]); }
  out.sort((a, b) => b[0] - a[0]); for (const [g, p, k] of out) if (g > 0.25 || p > 0.25) console.log('  ', g.toFixed(1), 'ms of the whole,', p.toFixed(1), 'of it the page:', k);
}
console.log(c.errors.slice(0, 3)); await c.send('Emulation.clearDeviceMetricsOverride'); c.close();

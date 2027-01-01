// A picture of triangles without a browser: flat colours, a sun, a depth buffer. For looking at what is built (scripts/town/look.mjs).
import './turn.mjs';
import sharp from 'sharp';

const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** `eye` and `aim` [x, y, z] (y up, z south); `fov` degrees up and down. `see(triangles, colour)`: a flat list of 9 numbers a triangle; `both`: seen from behind too, in magenta when false and turned away. */
export function camera({ eye, aim, fov = 40, width = 960, height = 640, sun = [-0.55, 0.72, 0.42], haze = 5000 }) {
  const f = norm(less(aim, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), s = norm(sun), k = height / 2 / Math.tan(fov * Math.PI / 360), W = width, H = height;
  const depth = new Float32Array(W * H), out = new Uint8ClampedArray(W * H * 3); let count = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = y / H; out.set([176 + 40 * t, 200 + 22 * t, 222 + 8 * t], (y * W + x) * 3); }
  function draw(p, colour) {
    // p: 3 or 4 points in the eye's frame, all before it
    const q = p.map(([x, y, z]) => [W / 2 + x * k / z, H / 2 - y * k / z, 1 / z]);
    for (let n = 1; n + 1 < q.length; n++) {
      const [a, b, c] = [q[0], q[n], q[n + 1]], area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-9) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const X = x + 0.5, Y = y + 0.5, wb = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / area, wc = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / area;
        if (wb < 0 || wc < 0 || wb + wc > 1) continue;
        const d = a[2] + (b[2] - a[2]) * wb + (c[2] - a[2]) * wc, m = y * W + x;
        if (d > depth[m]) { depth[m] = d; out[m * 3] = colour[0]; out[m * 3 + 1] = colour[1]; out[m * 3 + 2] = colour[2]; }
      }
    }
  }
  return {
    see(list, colour, both = false) {
      const near = 0.3;
      for (let i = 0; i + 8 < list.length; i += 9) {
        const A = [list[i], list[i + 1], list[i + 2]], B = [list[i + 3], list[i + 4], list[i + 5]], C = [list[i + 6], list[i + 7], list[i + 8]];
        const n = norm(cross(less(B, A), less(C, A))), away = dot(n, less(eye, A)) < 0;
        if (away && !both) continue;
        count++;
        const side = away ? -1 : 1, light = 0.5 + 0.18 * n[1] * side + 0.55 * Math.max(0, dot(n, s) * side), pts = [A, B, C].map((p) => { const d = less(p, eye); return [dot(d, r), dot(d, u), dot(d, f)]; });
        let p = pts;
        if (pts.some((q) => q[2] < near)) { // cut at the near plane
          p = [];
          for (let e = 0; e < 3; e++) { const a = pts[e], b = pts[(e + 1) % 3]; if (a[2] >= near) p.push(a); if ((a[2] >= near) !== (b[2] >= near)) { const t = (near - a[2]) / (b[2] - a[2]); p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]); } }
          if (p.length < 3) continue;
        }
        const far = 1 - Math.exp(-Math.min(...p.map((q) => q[2])) / haze), c = colour.map((v, j) => v * light * (1 - far) + [200, 214, 224][j] * far);
        draw(p, c);
      }
    },
    get triangles() { return count; },
    save: (file) => sharp(Buffer.from(out.buffer), { raw: { width: W, height: H, channels: 3 } }).toFile(file),
    pixels: out, width: W, height: H,
  };
}

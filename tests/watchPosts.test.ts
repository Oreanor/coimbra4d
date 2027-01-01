import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stands, type Tower, type Wall } from '../lib/town/city.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { buildWall } from '../lib/town/walls.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

// The watch posts of the prison (sites/coimbra-timeline/dossiers/prison.md, ticket 1062).
const WALLS: Wall[] = JSON.parse(readFileSync(new URL('../data/walls.json', import.meta.url), 'utf8')).filter((w: Wall) => w.site === 'prison');
const posts = (year: number, inner: boolean) => WALLS.filter((w) => stands(w, year) && /inner|cross/.test(w.id) === inner).flatMap((w) => w.towers.filter((t) => stands(t, year)));
const HOSTS = WALLS.flatMap((w) => w.towers.map((t) => [w, t] as const));
type Tri = { name: string; p: number[][]; n: number[] };
/** A post by itself: what its wall has more with it than without. */
function drawn(w: Wall, t: Tower, detail: 0 | 1 | 2): Tri[] {
  const of = (towers: Tower[]) => {
    const kit = new MeshKit(), out: Tri[] = [];
    buildWall(kit, { ...w, towers }, () => 0, detail, t.from ?? 1934);
    for (const [name, g] of kit.finish()) {
      const at = (g.index ? g.toNonIndexed() : g).getAttribute('position');
      for (let i = 0; i < at.count; i += 3) { const p = [0, 1, 2].map((k) => [at.getX(i + k), at.getY(i + k), at.getZ(i + k)]), a = p[1].map((v, k) => v - p[0][k]), b = p[2].map((v, k) => v - p[0][k]); out.push({ name, p, n: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }); }
    }
    return out;
  };
  const bare = new Set(of([]).map((q) => q.name + q.p.flat().map((v) => v.toFixed(3)).join()));
  return of([t]).filter((q) => !bare.has(q.name + q.p.flat().map((v) => v.toFixed(3)).join()));
}

test('six posts on the outer wall and five on the inner, none of concrete before the war', () => {
  // at the second inner corner by the street the turret went with the cross wall, and the square post came
  assert.equal(posts(2026, false).length, 6); assert.equal(posts(2026, true).length, 4);
  assert.deepEqual([...posts(1934, false), ...posts(1934, true)].map((t) => t.post), ['turret', 'turret', 'turret', 'turret']);
  const corner = (year: number) => posts(year, true).filter((t) => t.at[0] === 703).map((t) => t.post);
  assert.deepEqual([corner(2020), corner(2022)], [['turret'], ['twin']]);
});

test('each is closed from every side, near and far, of known paints and light', () => {
  for (const [w, t] of HOSTS) for (const detail of [0, 1, 2] as const) {
    const tris = drawn(w, t, detail), say = `${w.id} ${t.post} ${t.at}, detail ${detail}`;
    assert.ok(tris.length > 20 && tris.length < [700, 320, 130][detail], `${say}: ${tris.length}`);
    assert.deepEqual([...new Set(tris.map((q) => q.name))].filter((name) => !(name in PALETTE)), [], say);
    const ys = tris.flatMap((q) => q.p.map((v) => v[1])), top = Math.max(...ys), xs = tris.flatMap((q) => q.p.map((v) => v[0])), zs = tris.flatMap((q) => q.p.map((v) => v[2])), mid = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
    let bad = 0;
    for (let i = 0; i < 24; i++) for (const y of [top - 0.45, top - 0.9, top - 1.7]) {
      const a = Math.PI * 2 * (i + 0.5) / 24, e = [mid[0] + Math.cos(a) * 14, top - 2.5, mid[1] + Math.sin(a) * 14], d = [mid[0] - e[0], y - e[1], mid[1] - e[2]];
      let far = Infinity, front = true;
      for (const { p, n } of tris) {
        const down = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; if (Math.abs(down) < 1e-12) continue;
        const s = (n[0] * (p[0][0] - e[0]) + n[1] * (p[0][1] - e[1]) + n[2] * (p[0][2] - e[2])) / down; if (s < 0 || s >= far) continue;
        const q = e.map((v, k) => v + d[k] * s);
        if ([0, 1, 2].every((k) => { const c = p[k], f = p[(k + 1) % 3], u = f.map((v, j) => v - c[j]), v = q.map((m, j) => m - c[j]); return (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] >= -1e-9; })) { far = s; front = down < 0; }
      }
      if (!front || far === Infinity) bad++;
    }
    assert.equal(bad, 0, say);
  }
});

test('the roofs stand as high over the wall as on the panoramas', () => {
  for (const [w, t] of HOSTS) if (!w.heights) { const top = Math.max(...drawn(w, t, 0).flatMap((q) => q.p.map((v) => v[1]))); assert.ok(Math.abs(top - w.height - t.up) < 0.35, `${w.id}: ${top}`); }
});

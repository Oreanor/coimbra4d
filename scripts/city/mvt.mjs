import { PbfWriter } from 'pbf';

export const areaOf = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a / 2; };

export function clip(shape) {
  for (const [axis, bound, sign] of [[0, -64, 1], [0, 4160, -1], [1, -64, 1], [1, 4160, -1]]) {
    const kept = [];
    shape.forEach((p, i) => {
      const q = shape[(i + 1) % shape.length], a = (p[axis] - bound) * sign, b = (q[axis] - bound) * sign;
      if (a >= 0) kept.push(p);
      if (a * b < 0) kept.push([p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]);
    });
    shape = kept;
    if (shape.length < 3) return null;
  }
  shape = shape.map((p) => p.map(Math.round));
  return areaOf(shape) < 0 ? shape.reverse() : shape;
}

export function encode(layers) {
  const pbf = new PbfWriter(), zig = (v) => (v << 1) ^ (v >> 31);
  for (const [name, features] of Object.entries(layers)) if (features.length) pbf.writeMessage(3, (_, layer) => {
    layer.writeStringField(1, name); layer.writeVarintField(5, 4096); layer.writeVarintField(15, 2);
    const keys = [], values = [], find = (list, value) => { const i = list.indexOf(value); return i < 0 ? list.push(value) - 1 : i; };
    features.forEach(({ props, rings, lines }, id) => layer.writeMessage(2, (_, f) => {
      const way = [], tags = []; let x = 0, y = 0;
      for (const line of rings ?? lines) {
        line.forEach(([a, b], i) => { if (i < 2) way.push(i ? (line.length - 1) << 3 | 2 : 9); way.push(zig(a - x), zig(b - y)); x = a; y = b; });
        if (rings) way.push(15);
      }
      for (const [k, v] of Object.entries(props)) tags.push(find(keys, k), find(values, v));
      f.writeVarintField(1, id + 1); f.writePackedVarint(2, tags); f.writeVarintField(3, rings ? 3 : 2); f.writePackedVarint(4, way);
    }, undefined));
    for (const k of keys) layer.writeStringField(3, k);
    for (const v of values) layer.writeMessage(4, (_, w) => w.writeStringField(1, v), undefined);
  }, undefined);
  return Buffer.from(pbf.finish());
}

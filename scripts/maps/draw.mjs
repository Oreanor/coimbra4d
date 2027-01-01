import { Builder, plotsOf, whole } from '../../lib/town/squares.ts';
import { groundOn } from '../../lib/town/relief.ts';
import { geometryBytes } from '../../lib/maps/format.ts';
import { join } from '../../lib/maps/join.ts';
import { LEAST, SHARED } from './shared.mjs';

// Each worker owns a strip of the city. Street pieces and dependencies are
// shared inside a strip, never the transient height samplers of two streets.
export function drawing(town, relief, plots = plotsOf(town)) {
  const touched = new Set(), shared = new Map();
  const track = set => {
    let lastX, lastY;
    return groundOn(relief, (x,y) => {
      if (x === lastX && y === lastY && set.size) return;
      lastX = x; lastY = y;
      set.add(x + '/' + y);
    });
  };
  const builder = new Builder(town, track(touched), plots, (n,d) => {
    const set = new Set();
    shared.set(d + '/' + n, set);
    return track(set);
  });
  return key => {
    touched.clear();
    const plot = plots.get(key), { houses, monuments } = town;
    const figures = plot.detail ? [] : plot.items.filter(n => SHARED.has(monuments[n - houses.length]?.kind));
    let built, pieces = [];
    if (figures.length) {
      // The same builder and the same square, with only some of what stands in it.
      const part = (items, lines) => {
        plots.set(key, { ...plot, items, lines });
        try { return whole(builder.build(key)); } finally { plots.set(key, plot); }
      };
      built = part(plot.items.filter(n => !figures.includes(n)), plot.lines);
      pieces = figures.map(n => part([n], []));
      const small = pieces.filter(it => geometryBytes(it) < LEAST);
      if (small.length) { built = join([built, ...small]); pieces = pieces.filter(it => !small.includes(it)); }
    } else built = whole(builder.build(key));
    if (builder.troubles.size) throw new Error([...builder.troubles].join('\n'));
    for (const line of plot.lines) for (const k of shared.get(plot.detail + '/' + line)) touched.add(k);
    return { built, pieces, land: [...touched].sort() };
  };
}

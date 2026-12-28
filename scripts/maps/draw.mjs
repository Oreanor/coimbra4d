import { Builder, plotsOf, whole } from '../../lib/town/squares.ts';
import { groundOn } from '../../lib/town/relief.ts';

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
    const built = whole(builder.build(key));
    if (builder.troubles.size) throw new Error([...builder.troubles].join('\n'));
    const plot = plots.get(key);
    for (const line of plot.lines) for (const k of shared.get(plot.detail + '/' + line)) touched.add(k);
    return { built, land: [...touched].sort() };
  };
}

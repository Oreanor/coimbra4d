import type { Plot } from './plots.ts';

type Owner = { hand: number; rank: number };

/** A line is built once per detail. Its first request sets both its worker
 * and its place in the serial builder's insertion order. */
export class RoadPlan {
  private readonly owners = [0, 1, 2].map(() => new Map<number, Owner>());
  private readonly plots: ReadonlyMap<string, Plot>;
  private readonly hands: number;
  constructor(plots: ReadonlyMap<string, Plot>, hands: number) {
    this.plots = plots;
    this.hands = hands;
  }

  split(key: string, hand: number) {
    const plot = this.plots.get(key);
    if (!plot?.lines.length) return;
    const owners = this.owners[plot.detail], lines = plot.lines;
    const groups = Array.from({ length: this.hands }, (): number[] => []);
    const fresh = lines.filter(n => !owners.has(n));
    // Keep small jobs local. At a dense junction split the first pass
    // into contiguous batches, so adjacent approaches can share their net.
    const batch = Math.max(plot.detail === 2 ? 12 : 24, Math.ceil(fresh.length / this.hands));
    for (let i = 0; i < fresh.length; i++) {
      const owner = (hand + Math.floor(i / batch)) % this.hands;
      owners.set(fresh[i], { hand: owner, rank: owners.size });
    }
    for (const n of lines) groups[owners.get(n)!.hand].push(n);
    const order = [...lines].sort((a, b) => owners.get(a)!.rank - owners.get(b)!.rank);
    return { groups, order };
  }

  farDone() {
    this.owners[1].clear();
    this.owners[2].clear();
  }
}

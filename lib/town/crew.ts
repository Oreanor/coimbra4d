import type { Relief } from './relief.ts';
import type { Plot } from './plots.ts';
import { RoadPlan } from './roadPlan.ts';
import type { Built } from './squares.ts';
import type { Town } from './city.ts';
import type { Yards } from './yards.ts';

// Each worker builds one square at a time. While the page is starting up it
// can also hold one more job, so a busy main thread needn't stall the worker.

export type ToWorker = { town: Uint8Array } | { snapshot: true } | { yards: 'wanted' } | { land: Relief; plots?: ReadonlyMap<string, Plot> } | { far: 'done' }
  | { peer: number; port: MessagePort }
  | { send: string; to: number; lines: number[]; job: number }
  | { build: string; roads?: { job: number; lines: number[]; order: number[]; wait: number } };
export type FromWorker = { key: string; built: Built; troubles: string[] } | { snapshot: Town } | { waiting: string } | { yards: Yards } | { failed: string };
export type Hand = { readonly n: number; busy: boolean; pending: number };

/** How many: the page, the card's own process and whatever else the machine is at keep two cores and more to themselves. */
function count() {
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return cores >= 12 && (memory ?? 0) >= 8 ? 3 : cores >= 6 ? 2 : 1;
}

export class Crew {
  readonly hands: Hand[] = [];
  /** a square has come */
  onBuilt: (key: string, built: Built, troubles: string[]) => void = () => {};
  /** A worker can take another square while its peers return road fragments. */
  onAvailable: () => void = () => {};
  /** they cannot do it: the page has to */
  onFail: (why: string) => void = () => {};
  /** … and why, if that was before anybody asked */
  failed: string | null = null;
  private workers: Worker[] = [];
  private awaiting?: { done: (data: Town) => void; fail: (why: unknown) => void };
  snapshot() {
    return new Promise<Town>((done, fail) => {
      if (!this.workers.length) { fail(this.failed); return; }
      this.awaiting = { done, fail };
      this.tell(0, { snapshot: true });
    });
  }
  private roads?: RoadPlan;
  private job = 0;
  private charted: { done: (yards: Yards) => void; fail: (why: string) => void } | null = null;

  /** `file`: the snapshot's town.json.gz: each unpacks it for itself, which takes the page nothing. */
  constructor(file: Uint8Array, hands = count()) {
    try {
      for (let n = 0; n < hands; n++) {
        const worker = new Worker(new URL('./town.worker.ts', import.meta.url), { type: 'module' }), hand: Hand = { n, busy: false, pending: 0 };
        this.workers.push(worker); this.hands.push(hand);
        const waiting = new Set<string>();
        // A pending packet holds only the local road pieces. Cap this
        // backlog separately from the one active construction job.
        const occupied = () => hand.pending > waiting.size || hand.pending >= 2 * hands;
        worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
          if ('failed' in data) this.fail(data.failed);
          else if ('snapshot' in data) { this.awaiting?.done(data.snapshot); this.awaiting = undefined; }
          else if ('yards' in data) this.charted?.done(data.yards);
          else if ('waiting' in data) {
            waiting.add(data.waiting);
            hand.busy = occupied();
            if (!hand.busy) this.onAvailable();
          } else {
            waiting.delete(data.key);
            hand.pending--;
            hand.busy = occupied();
            this.onBuilt(data.key, data.built, data.troubles);
          }
        };
        worker.onerror = (event) => { event.preventDefault(); this.fail(event.message || 'the worker did not start'); };
        worker.onmessageerror = () => this.fail('an unreadable message');
        this.tell(n, { town: file });
      }
    } catch (error) { this.fail(String(error)); }
  }
  private tell(n: number, message: ToWorker) { this.workers[n]?.postMessage(message); }
  private fail(why: string) { if (this.failed != null) return; this.failed = why; this.end(); console.warn('[town] built by the page itself:', why); this.charted?.fail(why); this.onFail(why); }

  /** The ground between the houses: asked for once, before the land is there. */
  yards() { return new Promise<Yards>((done, fail) => { if (this.failed != null) { fail(this.failed); return; } this.charted = { done, fail }; this.tell(0, { yards: 'wanted' }); }); }
  land(relief: Relief, plots?: ReadonlyMap<string, Plot>) {
    try {
      if (plots && this.workers.length > 1 && typeof MessageChannel !== 'undefined') {
        this.roads = new RoadPlan(plots, this.workers.length);
        for (let i = 0; i < this.workers.length; i++) for (let j = 0; j < i; j++) {
          const { port1, port2 } = new MessageChannel();
          this.workers[i].postMessage({ peer: j, port: port1 } satisfies ToWorker, [port1]);
          this.workers[j].postMessage({ peer: i, port: port2 } satisfies ToWorker, [port2]);
        }
      }
      this.workers.forEach((_, n) => this.tell(n, { land: relief, plots }));
    } catch (error) { this.fail(String(error)); }
  }
  build(hand: Hand, key: string) {
    hand.pending++; hand.busy = true;
    const split = this.roads?.split(key, hand.n);
    if (!split) return this.tell(hand.n, { build: key });
    const { groups, order } = split, job = ++this.job;
    let wait = 0;
    for (let i = 0; i < groups.length; i++) {
      if (i === hand.n || !groups[i].length) continue;
      this.tell(i, { send: key, to: hand.n, lines: groups[i], job });
      wait++;
    }
    this.tell(hand.n, { build: key, roads: { job, lines: groups[hand.n], order, wait } });
  }
  farDone() {
    this.roads?.farDone();
    this.workers.forEach((_, n) => this.tell(n, { far: 'done' }));
  }

  /** Nothing is heard of them after this. */
  end() {
    this.awaiting?.fail(this.failed ?? 'town closed'); this.awaiting = undefined;
    this.charted?.fail(this.failed ?? 'town closed'); this.charted = null;
    for (const worker of this.workers) { worker.onmessage = worker.onerror = worker.onmessageerror = null; worker.terminate(); }
    this.workers = []; this.hands.length = 0; this.roads = undefined;
  }
}

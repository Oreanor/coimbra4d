import type { Relief } from './relief.ts';
import type { Built } from './squares.ts';
import type { Yards } from './yards.ts';

// The workers that build the town's squares (town.worker.ts), as Town.ts sees them: each builds one square at a time and is given the next as soon
// as it has done, so that nothing that is no longer wanted waits in a line.

export type ToWorker = { town: Uint8Array } | { yards: 'wanted' } | { land: Relief } | { build: string } | { far: 'done' };
export type FromWorker = { key: string; built: Built; troubles: string[] } | { yards: Yards } | { failed: string };
export type Hand = { readonly n: number; busy: boolean };

/** How many: the page, the card's own process and whatever else the machine is at keep two cores and more to themselves. */
const COUNT = () => (navigator.hardwareConcurrency || 4) >= 6 ? 2 : 1;

export class Crew {
  readonly hands: Hand[] = [];
  /** a square has come */
  onBuilt: (key: string, built: Built, troubles: string[]) => void = () => {};
  /** they cannot do it: the page has to */
  onFail: (why: string) => void = () => {};
  /** … and why, if that was before anybody asked */
  failed: string | null = null;
  private workers: Worker[] = [];
  private charted: { done: (yards: Yards) => void; fail: (why: string) => void } | null = null;

  /** `file`: the snapshot's town.json.gz: each unpacks it for itself, which takes the page nothing. */
  constructor(file: Uint8Array) {
    try {
      for (let n = 0; n < COUNT(); n++) {
        const worker = new Worker(new URL('./town.worker.ts', import.meta.url), { type: 'module' }), hand: Hand = { n, busy: false };
        this.workers.push(worker); this.hands.push(hand);
        worker.onmessage = ({ data }: MessageEvent<FromWorker>) => { if ('failed' in data) this.fail(data.failed); else if ('yards' in data) this.charted?.done(data.yards); else { hand.busy = false; this.onBuilt(data.key, data.built, data.troubles); } };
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
  land(relief: Relief) { this.workers.forEach((_, n) => this.tell(n, { land: relief })); }
  build(hand: Hand, key: string) { hand.busy = true; this.tell(hand.n, { build: key }); }
  farDone() { this.workers.forEach((_, n) => this.tell(n, { far: 'done' })); }

  /** Nothing is heard of them after this. */
  end() { for (const worker of this.workers) { worker.onmessage = worker.onerror = worker.onmessageerror = null; worker.terminate(); } this.workers = []; this.hands.length = 0; }
}

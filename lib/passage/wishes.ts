// Which year is wanted, while one is shown and another may be on its way. The last wish wins: what was begun for the one before is dropped.
// A wave that runs is let run to its end, and the wish waits for it. The year that is shown, wished for again, takes the wish back.

export type Doing<Y> = {
  /** set about a year, beside the one that is shown */
  make: (year: Y) => void;
  /** … and let go of what was made of it */
  drop: (year: Y) => void;
  /** it is ready: the wave runs to it */
  run: (year: Y) => void;
};

export class Wishes<Y> {
  shown: Y;
  /** being made ready */
  making: Y | null = null;
  /** the wave runs to it */
  passing: Y | null = null;
  /** asked for while the wave runs */
  next: Y | null = null;
  /** the last one that did not come, until another is wished for */
  failed: Y | null = null;
  private readonly doing: Doing<Y>;
  constructor(shown: Y, doing: Doing<Y>) { this.shown = shown; this.doing = doing; }

  /** what the visitor has asked for last */
  get wish() { return this.next ?? this.passing ?? this.making ?? this.shown; }

  ask(year: Y) {
    this.failed = null;
    if (this.passing != null) { this.next = year === this.passing ? null : year; return; }
    if (year === this.making) return;
    if (this.making != null) { const old = this.making; this.making = null; this.doing.drop(old); }
    if (year === this.shown) return;
    this.making = year;
    this.doing.make(year);
  }
  ready(year: Y) {
    if (this.making !== year || this.passing != null) return;
    this.making = null; this.passing = year;
    this.doing.run(year);
  }
  fail(year: Y) {
    if (this.making !== year) return;
    this.making = null; this.failed = year;
    this.doing.drop(year);
  }
  /** The wave has run out: its year is the one that is shown. */
  passed() {
    if (this.passing == null) return;
    this.shown = this.passing; this.passing = null;
    const { next } = this;
    this.next = null;
    if (next != null) this.ask(next);
  }
}

/** Which year is to be made ready next beside the one that is shown, before anybody asks: the next one the way one goes, the one before, then those behind them; none when the nearest `most` are there. */
export function nextToKeep(shown: number, way: 1 | -1, all: number, most: number, there: (year: number) => boolean): number | null {
  let seen = 0;
  for (let d = 1; d < all; d++) for (const year of [shown + way * d, shown - way * d]) {
    if (year < 0 || year >= all) continue;
    if (seen++ === most) return null;
    if (!there(year)) return year;
  }
  return null;
}

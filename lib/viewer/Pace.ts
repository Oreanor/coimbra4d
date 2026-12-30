/** no picture is asked for sooner after the last than this, ms, nor later, if the machine can do it */
const SOONEST = 12,
  LATEST = 34.5;
/** … or than this, where even the fewest points are too many for that */
const LAST = 40;
/** the pace is looked at anew after so many pictures, or after a few late ones; and while the eye rests after so many */
const LOOK = 30,
  FEW_LATE = 4,
  REST = 8;
/** … and not at the first ones after it was given fewer points: they still wait behind those with more */
const BEHIND = 8;

/**
 * When the next picture is due. The eye minds uneven steps more than slow ones: pictures that come one tick of the screen after the
 * last, then three, jerk, though there are thirty of them a second. So each is drawn a set number of ticks after the last: at every
 * tick where the card is done long before, at every other one (thirty a second) where it is not; and where even that is too much for
 * it, the picture is drawn with somewhat fewer points, down to `least` of each side. While the eye rests nobody sees one come late: it is
 * then given as many as the card can do, and goes on with those it went with before.
 */
export class Pace {
  /** the share a map begins with: what the last one of the page came to, or a middling one, so that its first seconds are even too */
  static usual = 0.86;
  readonly least: number;
  /** each side's share of its points the picture is drawn with */
  scale: number;
  /** ticks from picture to picture */
  steps = 2;
  /** the eye rests: time for what is only made ready */
  calm = false;
  /** there is work to be done in the ticks between */
  sparing = false;
  /** the screen's own beat, ms */
  beat = 1000 / 60;
  private last = NaN;
  /** when the last picture was given to the card, and whether the next one's turn has been seen to come */
  private at = -Infinity;
  private met = true;
  private gaps: number[] = [];
  /** when the next one's turn was seen to come */
  private turn = Infinity;
  // of the pictures since the pace was last looked at: how many; drawn a tick or more after their turn, the card being full; two behind on the card at
  // their turn (that alone is no lateness: the browser tells of a picture done a tick or two after it is); after a tick missed; done by the next one's turn; done a tick after they were given
  private count = 0;
  private late = 0;
  private crowded = 0;
  private missed = 0;
  private done = 0;
  private quick = 0;
  /** no try at more before this time, and how long to wait after the next one that fails */
  private notBefore = 3000;
  private wait = 5000;
  private tried = -Infinity;
  private stood = 0;
  private behind = 0;
  /** the scale the eye came to rest with; the most it is tried with while it rests, and until when that holds */
  private held = 1;
  private top = 1;
  private topUntil = 0;
  private seen = [NaN, NaN, NaN, NaN, NaN];

  constructor(least = 1) {
    this.least = least;
    this.scale = Math.max(least, Math.min(1, Pace.usual));
  }

  /** what the card holds while the eye moves (at rest it draws more) */
  get moving() {
    return this.calm ? Math.min(this.scale, this.held) : this.scale;
  }
  /** the fewest and the most ticks from picture to picture on this screen */
  get few() {
    return Math.max(1, Math.ceil(SOONEST / this.beat - 0.1));
  }
  get many() {
    return Math.max(this.few, Math.floor(LATEST / this.beat));
  }
  get most() {
    return Math.max(this.many, Math.floor(LAST / this.beat));
  }

  /** Once a tick: `waiting` pictures the card has not done yet, `view` where the eye is. True if `scale` has changed. */
  tick(now: number, waiting: number, view: readonly number[]) {
    if (now === this.last) return false;
    const gap = now - this.last;
    this.last = now;
    this.stood = view.every((v, i) => v === this.seen[i]) ? this.stood + 1 : 0;
    view.forEach((v, i) => {
      this.seen[i] = v;
    });
    const scale = this.scale,
      calm = this.stood > 20;
    if (calm !== this.calm) {
      this.calm = calm;
      this.start();
      if (calm) {
        this.held = scale;
        this.top = 1;
      } else this.scale = Math.min(scale, this.held);
    }
    if (!(gap < 250)) {
      this.start();
      return this.scale !== scale;
    } // (the page was away)
    // the beat: the usual gap, not those where the page was held up
    this.gaps.push(gap);
    if (this.gaps.length === 40) {
      this.beat = Math.max(4, this.gaps.sort((a, b) => a - b)[12]);
      this.gaps = [];
      this.steps = Math.min(this.scale > this.least ? this.many : this.most, Math.max(this.few, this.steps));
    }
    const since = (now - this.at) / this.beat;
    if (since < 1.5 && waiting === 0) this.quick++;
    if (this.met || !this.due(now)) return this.scale !== scale;
    this.met = true;
    this.turn = now;
    if (this.behind > 0) {
      this.behind--;
      return this.scale !== scale;
    }
    this.count++;
    if (waiting >= 2) this.crowded++;
    if (waiting === 0) this.done++;
    if (since > this.steps + 0.5) this.missed++;
    if (this.count >= (this.calm ? REST : LOOK) || this.late >= FEW_LATE) this.judge(now);
    return this.scale !== scale;
  }

  private judge(now: number) {
    const [late, crowded, missed, done, quick] = [
        this.late,
        this.crowded,
        this.missed,
        this.done,
        this.quick,
      ].map((n) => n / this.count),
      { scale } = this,
      slower = this.steps < this.many;
    this.start();
    if (this.calm && !slower && !(scale === 1 && quick > 0.95)) {
      if (now > this.topUntil) this.top = 1;
      if (late) {
        this.top = this.scale = Math.max(this.least, scale - 0.05);
        this.topUntil = now + 30_000;
        this.behind = BEHIND;
      } else this.scale = Math.max(scale, Math.min(this.top, scale + 0.1));
      return;
    }
    // (a card only a little too slow is late with one in many: then it always has two behind)
    if (late > 0.15 || (late > 0.02 && crowded > 0.5) || (slower && missed > 0.2)) {
      // was it a try, and too much?
      if (now - this.tried < 6000) {
        this.notBefore = now + this.wait;
        this.wait = Math.min(20_000, this.wait * 2);
      }
      if (slower) this.steps++;
      else if (scale > this.least) this.scale = Math.max(this.least, scale - 0.05);
      else if (this.steps < this.most) this.steps++;
      this.behind = BEHIND;
      this.notBefore = Math.max(this.notBefore, now + 4000);
      return;
    }
    if (now - this.tried > 30_000) this.wait = 5000;
    if (now < this.notBefore || late || missed > 0.05) return;
    // slower than thirty a second was only for need: that is given up first, before any point is asked back
    if (this.steps > this.many) {
      this.steps--;
      this.tried = now;
      this.notBefore = now + 2500;
      return;
    }
    // more points are tried for as soon as nothing is late: a card with little to do slows its clock, and what it takes for a picture says
    // nothing of what it could do. That it was too much shows (two pictures behind) before the eye sees any of it
    if (scale < 1) {
      this.scale = Math.min(1, quick > 0.95 ? scale * 1.3 : scale + 0.05);
      this.tried = now;
      this.notBefore = now + (done > 0.9 ? 1200 : 2500);
    } else if (this.steps > this.few && quick > 0.95) {
      this.steps--;
      this.tried = now;
    }
  }
  private start() {
    this.count = this.late = this.crowded = this.missed = this.done = this.quick = 0;
  }

  /** Whether a picture is to be drawn in this tick. */
  due(now: number) {
    return now - this.at > ((this.sparing ? Math.max(this.steps, this.many) : this.steps) - 0.5) * this.beat;
  }
  drawn(now: number) {
    if (this.met && this.behind === 0 && now - this.turn > this.beat * 0.5) this.late++;
    this.at = now;
    this.met = false;
  }
}

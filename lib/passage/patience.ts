/** how long a year may stand still on its way before it is given up, ms */
const STILL = 60_000;
/** A worker may still be compiling and constructing its first square while the UI keeps drawing. */
const BUILDING = 240_000;
/** what one look counts for at most, ms: a page that was hidden, or a machine that was busy, has not waited */
const LOOK = 250;

/** Whether what is being made ready still comes on. Counted from the last step forward, so a slow machine is given all the time it takes. */
export class Patience {
  private share = -1;
  private completed = 0;
  private last = NaN;
  private still = 0;
  // A tile contributes to the visible share only after a worker has assembled it.
  // New inputs count while that is pending. Re-reading one file must not extend the wait.
  over(share: number, now: number, completed = 0, building = false) {
    if (share > this.share + 1e-4 || completed > this.completed) {
      this.share = Math.max(this.share, share);
      this.completed = Math.max(this.completed, completed);
      this.still = 0;
    } else if (share < 1 && !Number.isNaN(this.last)) this.still += Math.min(LOOK, Math.max(0, now - this.last));
    this.last = now;
    return this.still > (building ? BUILDING : STILL);
  }
}

// The course of the change of year: as if the town were seen in a tray of water that someone has nudged. The picture sways as soon as a year is
// asked for, lightly, for as long as that year is made ready; then the old year fades into the new one under it, and the water comes to rest.

/** the whole of it, s */
export const WAVE = 3;
/** the nudge is at its height after so long, s */
const NUDGE = 0.22;
/** the old year fades into the new from here to there, s: while the water is at its liveliest */
const FADES = [0.25, 1.45] as const;
/** the last of it is taken to nothing from here on, s */
const RESTS = 1.9;

/** how lively it is while a year is waited for, and how soon it is that, s */
const WAITS = 0.45, WAKES = 0.5;
/** how old its small waves are then, s: they have died down a little */
export const AGE = 0.7;

const smooth = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How much the water moves, 0 … 1, `share` of its way in. */
export const stirAt = (share: number) => { const s = share * WAVE; return smooth(0, NUDGE, s) * Math.exp(-Math.max(0, s - NUDGE) * 0.8) * (1 - smooth(RESTS, WAVE, s)); };
/** … and `seconds` after a year was asked for that is not there yet; `calmed`: so long after it was not wanted any more, s. */
export const swayAt = (seconds: number, calmed = 0) => WAITS * smooth(0, WAKES, seconds) * (1 - smooth(0, WAKES, calmed));
/** … and when the wave comes on water that sways already, by as much as `sway`. */
export const stirFrom = (share: number, sway: number) => sway * (1 - smooth(0, NUDGE * 2, share * WAVE)) + stirAt(share) * (sway ? smooth(0, NUDGE * 2, share * WAVE) : 1);
/** How much of the new year is seen, 0 … 1. */
export const freshAt = (share: number) => smooth(FADES[0], FADES[1], share * WAVE);

/**
 * The waves that stand in the tray: how many half waves across and up, how strong (as a share of the picture's height that it shifts by), how
 * quick, 1/s, and how soon each is gone, 1/s. Small ones are quicker and die sooner, as in water. They stand against the picture's four edges, so nothing is ever drawn in from beyond them.
 */
export const WAVES = ([[2, 1, 0.005], [6, 5, 0.005], [9, 13, 0.0045], [19, 10, 0.0033], [14, 24, 0.0028], [31, 21, 0.0017]] as const).map(([across, up, high]) => {
  const k = Math.hypot(across / 1.6, up);
  return { across, up, high, quick: 4.2 * Math.sqrt(k), dies: 0.05 * k };
});

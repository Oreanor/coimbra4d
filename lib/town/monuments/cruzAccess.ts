// Bounds in the common Santa Cruz frame, absolute heights. The survey
// shows the later door from the nave. The earlier passages are hypotheses
// (see sites/coimbra-timeline/dossiers/santa-cruz-access.md).
export type Cut = readonly [left:number, east:number, right:number, west:number, ceiling:number];
export const west: Cut = [-14.18,-37.4,-12.64,-34.96,22.72];
export const porch: Cut = [-24.1,-7.55,-22.4,-5.05,22.94];
export const parlour: Cut = [-33.06,-37.42,-30.96,-29.03,23.5];
export const rise: Cut = [-39.55,-83.66,-37.25,-69.88,27.12];
export const stair: Cut = [-15.6,-37.32,-11.8,-30.8,28.55];
export const portal: Cut = [-.96,-3.45,1.94,.45,24.05];
export const nave: Cut = [-5.98,-39.8,6.96,-3.36,35.65];
export const side: Cut = [-9.16,-39.8,-5.86,-37.54,23.58];

export const routes: [number,number,Cut,number][] = [
  [1160,1517,west,20.32],
  [1530,1876,porch,20.45], [1530,1876,parlour,20.3],
  [1535,1876,rise,20.3], [1522,3000,stair,20.3],
  [1876,3000,portal,19.34], [1876,3000,nave,19.34], [1876,3000,side,19.34],
];
export function cuts(year:number) {
  return routes.filter(([from,to]) => year >= from && year < to).map(([, ,c]) => c);
}
// North garden entrance on the open side of the former dormitory.
// Interpolate the lost apron between street paving and the pool bridge.
export function gardenSteps(year:number) {
  const end=year<1957?-38.85:-34.9;
  if (year>=1957) return Array.from({length:12},(_,i) => [
    i===0?-57.05:-56.5+(i-1)*.49,
    i===11?end+.05:-56.5+i*.49,
    24.16+(11-i)*.172,
  ] as const);
  return Array.from({length:10},(_,i) => [
    i===0?-55.42:i===9?-47.4:-54.8+(i-1)*.52,
    i===9?end+.05:i===8?-47.4:-54.8+i*.52,
    24.16+(9-i)*.17,
  ] as const);
}
export function threshold(c: Cut,x:number,z:number,base:number) {
  if (c === stair) {
    const n=Math.max(0,Math.min(15,Math.ceil((z+36.9)/.3)));
    return 20.3 + .175 * (x < -13.7 ? n : 30-n);
  }
  if (c === rise) return 20.3 + Math.max(0, Math.min(20, Math.ceil((-z - 72.6) / .42))) * 3.775 / 20;
  if (c === side) return 19.34 + Math.max(0, Math.min(6, Math.ceil((-x - 6.8) / .36))) * .16;
  if (c === porch) return z < -6.3 ? 20.45 : 20.62;
  if (c === parlour) return z < -36.57 ? 20.3 : 20.45;
  return base;
}

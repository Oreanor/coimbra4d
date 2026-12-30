export const box = ({ at, turn, w, d }) => {
  const a = (turn * Math.PI) / 180,
    ox = Math.sin(a),
    oy = -Math.cos(a),
    p = (u, v) => [at[0] - oy * u - ox * v, at[1] + ox * u - oy * v];
  return [p(-w / 2, 0), p(w / 2, 0), p(w / 2, d), p(-w / 2, d)];
};
/** a building's true outline where it has one: a school round its yards, a bent wall and a stadium fill half their box or less, and trees stand in the rest of it */
export const planOf = (m) => m.outline ?? box({ ...m, w: m.size[0], d: m.size[1] });

export function inside2(x, y, r) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (
      r[i][1] > y !== r[j][1] > y &&
      x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]
    )
      c = !c;
  return c;
}
/** Things sorted into squares of 64 m, `of` giving the box of each: only those whose box comes into a place's square are to be asked there (the town has thousands of houses and streets). */
export function bySquares(things, of) {
  const all = new Map(),
    at = (v) => Math.floor(v / 64);
  for (const o of things) {
    const [x0, y0, x1, y1] = of(o);
    for (let j = at(y0); j <= at(y1); j++)
      for (let i = at(x0); i <= at(x1); i++) {
        const k = `${i},${j}`,
          list = all.get(k);
        if (list) list.push(o);
        else all.set(k, [o]);
      }
  }
  return (x, y) => all.get(`${at(x)},${at(y)}`) ?? [];
}
/** … and the pieces of lines, [from, to, how far from it is still on it]. */
export function piecesBy(ways, far) {
  return bySquares(
    ways.flatMap((way) => {
      const f = far(way);
      return way.line.slice(1).map((q, i) => [way.line[i], q, f]);
    }),
    ([p, q, f]) => [
      Math.min(p[0], q[0]) - f,
      Math.min(p[1], q[1]) - f,
      Math.max(p[0], q[0]) + f,
      Math.max(p[1], q[1]) + f,
    ],
  );
}
export function offLine(x, y, p, q) {
  const dx = q[0] - p[0],
    dy = q[1] - p[1],
    t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - p[0] - dx * t, y - p[1] - dy * t);
}

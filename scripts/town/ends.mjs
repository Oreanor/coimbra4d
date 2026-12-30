// The ends of the streets, set right before the town is built: one that stands out a little beyond the way it joins is drawn back to it, one that stops a step short is led up to it.
import { prazeresLane } from './prazeres.mjs';
import { becoLoureiroLane } from './becoLoureiro.mjs';
import { endsAmiss, waysOf } from './wayChecks.mjs';

/** what is mended by itself, m; anything more is a mistake in the line, to be mended in data/streets.json */
const MOST = 3;
export function joined(streets, year) {
  const { gaps, stubs } = endsAmiss(waysOf(streets, year)), lines = new Map();
  const of = (id) => { if (!lines.has(id)) lines.set(id, streets.find((s) => s.id === id).line.map((p) => [...p])); return lines.get(id); }, round = (p) => p.map((v) => Math.round(v * 10) / 10);
  const ending = (line, [x, z]) => Math.hypot(line[0][0] - x, line[0][1] - z) < Math.hypot(line.at(-1)[0] - x, line.at(-1)[1] - z) ? [0, 1] : [line.length - 1, line.length - 2];
  for (const { id, off, at } of stubs) if (off < MOST) {
    const line = of(id), [e, b] = ending(line, at), dx = line[b][0] - line[e][0], dz = line[b][1] - line[e][1], long = Math.hypot(dx, dz), by = off + 0.1;
    if (long > by + 1) line[e] = round([line[e][0] + dx * by / long, line[e][1] + dz * by / long]);
  }
  for (const { id, off, at, to } of gaps) if (off < MOST) { const line = of(id), [e] = ending(line, at); if (e) line.push(round(to)); else line.unshift(round(to)); }
  // Both ends meet below the corner of plot 7530, not inside it.
  // CMC 2021/24, dossiers/today/travessa-de-montarroio.
  if (year===2026) {
    const upper='rua-de-montarroio', lower='rua-de-montarroio-low-1935';
    const line=id=>lines.get(id) ?? streets.find(s=>s.id===id)?.line;
    if (JSON.stringify(line(upper)?.at(-1))==='[-178,-302.3]' &&
        JSON.stringify(line(lower)?.slice(0,2))==='[[-178,-302.3],[-197.8,-303.5]]') {
      of(upper).splice(-1,1,[-178,-299.2]);
      of(lower).splice(0,1,[-178,-299.2],[-188,-301.1]);
    }
    // CMC 2021/24: the carriageway skirts the tiled wedge of 7451
    // and meets Travessa at its surveyed endpoint (Rua de Montarroio, #56).
    if (JSON.stringify(line(upper)?.slice(-4,-1))==='[[-60.1,-336.3],[-154.4,-304],[-168.8,-300.4]]') {
      of(upper).splice(-3,2,[-105,-320.92],[-125,-313.6],[-154.4,-301.7],[-168.6,-299.4]);
    }
  }
  return streets.map((s) => {
    // CMC 2021/24: the 13 m court is at the upper end only. The approach
    // beside 8390 and 3653 is a narrow lane. See pass-124.md.
    if (year===2026 && s.id==='rua-particular-a-travessa-de-montarroio' &&
        s.width===13 && !lines.has(s.id) &&
        JSON.stringify(s.line)==='[[-209.6,-345.4],[-229.2,-363.7],[-265.3,-424.3],[-276.7,-438.9]]') {
      return {...s,kind:'lane',width:3.2,line:[s.line[0],[-224,-358],[-229,-363],[-247,-393],...s.line.slice(-2)]};
    }
    const way=lines.has(s.id) ? { ...s, line: lines.get(s.id) } : s;
    // The source doubles back from the square, then cuts across both
    // tiled roofs. Traverse the passage once, between 5336 and 5060.
    if(year===2026 && way.id==='travessa-do-romal' &&
       JSON.stringify(way.line)==='[[-371.5,49],[-377.5,30.8],[-372,64.5],[-386.1,72.3]]')
      return {...way,line:[way.line[1],[-373.95,40.4],way.line[0],...way.line.slice(2)]};
    return becoLoureiroLane(prazeresLane(way,year),year);
  });
}

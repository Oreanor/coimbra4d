// Keep the public strip along the garden free of generated frontages.
// Alarcão 2022, fig. 75, path 4. End at the first road junction in each phase.
const lane = 'estrada-baixa-da-ribela';
export function ribelaRoad(streets, walls, year) {
  if (year < 1451 || year >= 1867) return streets;
  const upper = streets.find(s => s.id === 'rua-da-fonte-nova-1213');
  const gate = walls.find(w => w.id.startsWith('horta-da-ribela-'))?.gates[0]?.at;
  if (!gate || !upper) return streets;
  const crossing = streets.find(s => s.id === 'estrada-de-entre-muros-1600-alem');
  const [x,z] = upper.line[0];
  const distance = ([a,b]) => Math.hypot(a-x,b-z);
  const end = crossing?.line.reduce((a,b) => distance(a) < distance(b) ? a : b) ?? upper.line[0];
  const line = [gate, [-120.42,-282.9],[-114,-284.4],[-92,-288],[-60,-291.5],[-16,-291],[21,-289],[49,-285],[65,-280],[78,-273],[92,-265], end];
  return [...streets.filter(s => s.id !== lane), {
    id:lane, from:1451, to:1867, kind:'lane', width:2.65, line, trust:'guess',
    source:'Lower road between the garden and the Ribela, public access in the 1520 settlement, route 4 on Alarcão 2022 fig. 75. Width, end towards the convent and continuity between surveys conjectural.',
  }];
}

// The shore approach is conjectural. Keep the junction and the stretch
// through the gate fixed. Only the 1570 relief needs the inland bend.
export function couracaBank(town) {
  if (town.year !== 1570) return;
  const path = town.streets.find(s => s.id === 'couraca-water-path');
  if (path?.line[1]?.[0] !== -139.3 || path.line[1][1] !== 338 ||
      path.line[0][0] !== -133.5 || path.line[2]?.[1] !== 352) return;
  path.line.splice(1, 1, [-142,333], [-135,340]);
}

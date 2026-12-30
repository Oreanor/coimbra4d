// CMC survey sheets, odd numbers 1–7 and 9 (December 2006).
// Roofs: CMC 2021/24 + DGT LO-174361. No edits to the college opposite.
const plots = new Map([
  [2597, [3,[[-147.2,-146.6],[-149.4,-150.7],[-148.5,-152.1],[-150.4,-155.3],[-163.6,-125.2],[-158.6,-122.9],[-154,-126.5],[-156.7,-128.4],[-150.8,-142]]]],
  [3746, [1,[[-162.7,-99.6],[-170.9,-103.3],[-175.9,-90.1],[-169,-87.8]]]],
]);

function surveyed(n,r) {
  const [a,b]=r,d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const x=(b[0]-a[0])/d,z=(b[1]-a[1])/d;
  const point=(s,t)=>[a[0]+x*s+z*t,a[1]+z*s-x*t];
  const slope=(u,v,y)=>[x*u+z*v,z*u-x*v,y];
  const panel=(s,t,w,h)=>({kind:'skylight',corner:point(s-w/2,t-h/2),
    across:[x*w,z*w],up:[z*h,-x*h]});
  const stack=(s,t,w,h,y)=>({chimney:true,plane:[0,0,y],ring:[
    point(s-w/2,t-h/2),point(s+w/2,t-h/2),point(s+w/2,t+h/2),point(s-w/2,t+h/2)]});
  const profile=(eaves,ridge,slopes,caps,panels)=>({fullDepth:true,eaves,ridge,
    measured:{outline:r,roof:{slopes,groups:[slopes.map((_,i)=>i)],caps,panels}}});
  if (n===2597) {
    // A second narrow gable rises over the last eight metres of the ridge.
    const top={ring:[point(24.96,.68),point(32.8,.68),point(32.8,4.14),point(24.96,4.14)],
      plane:[0,0,72.22],gable:.74,tiled:true};
    return {from:2026,wall:'yellow',pane:'casement',frame:'white',storeyWeights:[4.97,3.04],
      ground:'ddwwwwwwwdwwwwwd',entryHeads:'ff.......f.....f',pairedDoors:[1,2,10,16],
      rows:['llwlwlwlwlwlwlll'],rails:'iron',transomRows:[2],upperTop:2.55,
      oculusSides:4,roundLights:[[1,.037,0,.73],[1,.099,0,.73]],
      profile:profile(70.06,72.96,[slope(0,.49,71),slope(0,-.33,72.82)],
        [top,stack(21.02,1.36,.37,.45,72.16),stack(1.76,.56,.45,.52,71.88)])};
  }
  // The return of no. 9 is on Rua do Loureiro. Edge 2 is the party wall
  // with 4013, including the two upper rows.
  return {from:2026,wall:'white',pane:'casement',frame:'white',blindEdges:[2],
    ground:'digdw',groundWeights:[1,.8,1.76,1,1],entryHeads:'f..f.',pairedDoors:[1,4],
    entryWidths:{3:3.18},entryHeights:{3:2.27},rows:['wwwwjww','jjlllll'],
    storeyWeights:[3.59,3.17,3.26],rails:'iron',transomRows:[2,3],oculusSides:4,
    roundLights:[[1,.428,0,.84],[1,.485,0,.84],[1,.542,0,.84]],
    profile:profile(76.32,78.77,[[.2467,.108,76.34],slope(-.39,.06,81.89)],
      [stack(.98,2.1,.68,1.21,78.78)],[panel(2.31,6.6,.59,.78)])};
}

export function colegioNovoFronts(outlines) {
  for (const [n,[edge,expected]] of plots) {
    const o=outlines[n],r=o?.ring;
    if (!r || o.cleared || o.front || o.seen || r.length!==expected.length ||
        !expected.every(([x,z],i)=>r[i][0]===x && r[i][1]===z)) continue;
    const front=surveyed(n,[...r.slice(edge),...r.slice(0,edge)]);
    outlines[n]={...o,edge,use:o.use ?? 'house',floors:o.sure ? o.floors : n===2597 ? 2 : 3,front};
  }
}

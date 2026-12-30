// Travessa de Santa Isabel, CMC 2021/2024 and DGT 2024. See dossier 143.
const shapes = [
  [4321,1,[[-870.9,776],[-863.6,773.7],[-867.3,762.3],[-874.6,764.6]]],
  [4380,1,[[-861.8,781],[-850.8,778.3],[-855.4,770.1],[-864.1,772.8]]],
  [4454,2,[[-855.9,752.3],[-865,748.2],[-866.8,752.3],[-857.2,764.1]]]
];

const stack = (x,z,w,d,y) => ({chimney:true,plane:[0,0,y],
  ring:[[x,z],[x+w,z],[x+w,z-d],[x,z-d]]});
const light = (x,z) => ({kind:'skylight',corner:[x,z],across:[1.08,.34],up:[.16,-.51]});

export function santaIsabelRoofs(plots) {
  for (const [id,edge,expected] of shapes) {
    const o=plots[id];
    if (!o || o.front || o.seen || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(expected)) continue;
    const ring=o.ring.slice();
    // The wedge beside 4120 is at 36 m, below the 41 m tiled eaves.
    if (id===4454) ring[3]=[-859.1,761.8];
    const outline=[...ring.slice(edge),...ring.slice(0,edge)];
    const fit=(eaves,ridge,slopes,caps,panels,adjoining)=>({
      from:2026,profile:{eaves,ridge,fullDepth:true,measured:{outline,adjoining,
        roof:{slopes,groups:[slopes.map((_,i)=>i)],caps,panels}}}
    });
    let front;
    if (id===4321) {
      // Only the southern end of the facade meets 4380. Keep the top row.
      front=fit(46.78,49.57,[[-.5174,.1316,46.79],[.5312,-.1157,52.35],[-.42,-1.34,47.02]],
        undefined,undefined,{edge:0,start:0,end:1.55,top:43.76,entry:-2.3});
      // The balcony slab must also clear the rising slope beyond that corner.
      front.storeyWeights=[3.17,3.04,2.96,2.33];
    } else if (id===4380) {
      front=fit(43.6,46.2,[[.1469,.5145,48.49],[-.1319,-.5116,43.89]],
        [stack(-860.75,776.94,.76,.76,47.32),stack(-862.05,780.56,1.66,.47,46.55)]);
    } else {
      front=fit(41.38,44.08,[[.5018,.1838,41.59],[-.4221,-.1184,46.05]],
        [stack(-859.89,760.8,.7,.64,44.56)],[light(-865.49,750.24),light(-866,752.16)]);
    }
    plots[id]={...o,ring,edge,front};
  }
}

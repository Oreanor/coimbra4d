// CMC 2021/24 + DGT LO-174361. No street visit or verified storey count.
// sites/coimbra-timeline/dossiers/today/rua-da-sofia/ruao.md
export function ruaoRoof(plot) {
  const footprint = [[-474.1,-452.2],[-465.9,-458.1],[-481.4,-478.2],[-488.3,-473.6]];
  if (plot.front || plot.seen || plot.cleared || plot.sure || plot.ring.length !== 4 ||
      !footprint.every(([x,z],i) => x === plot.ring[i][0] && z === plot.ring[i][1])) return plot;

  const [a,b,c,d] = plot.ring;
  // The tiled strip rises against no. 655 between 7.5 and 13.45 m from b.
  const p = [-470.47997,-464.03918], q = [-472.75269,-462.28658];
  const s = [-474.11341,-468.75094], r = [-476.38614,-466.99833];
  const m = [-480.1895,-476.63025], n = [-486.88479,-471.46722];
  const parts = [
    { ring:[a,b,p,q,r,s,m,n], edges:[0,1,-1,-1,-1,1,-1,3],
      eaves:27.31, ridge:27.31, planes:[[0,0,27.31]], finish:'gravel' },
    { ring:[q,p,s,r], edges:[-1,1,-1,-1],
      eaves:30.5, ridge:30.75, planes:[[.06898,-.0532,30.5]] },
    // The short back wall abuts no. 1446 below its eaves. Keep it blind.
    { ring:[n,m,c,d], edges:[-1,1,-1,3],
      eaves:25.91, ridge:25.91, planes:[[0,0,25.91]], finish:'gravel' },
  ];
  return { ...plot, floors:2, edge:0, front:{ from:2026, roof:'flat',
    profile:{ eaves:27.31, ridge:27.31, fullDepth:true, parts } } };
}

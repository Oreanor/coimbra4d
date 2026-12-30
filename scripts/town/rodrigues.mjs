// Largo Doutor José Rodrigues, dossier 150. The higher returns at the
// north boundary belong to the neighbour, not an attic over this frontage.
export function rodriguesRoof(plots) {
  const o=plots[6864];
  const ring=[[40.3,-58.6],[41.2,-55.4],[48,-57.2],[47.1,-60.9],[38.5,-61.3],[38.9,-58.1]];
  if (!o || o.front || o.seen || o.cleared || o.sure || JSON.stringify(o.ring)!==JSON.stringify(ring)) return;
  const outline=[...o.ring.slice(2),...o.ring.slice(0,2)];
  const roof={slopes:[[.0494,.2829,100.36]],groups:[[0]]};
  const blindEdges=plots[7605]?.front?.profile?.eaves===98.12 ? [2,4] : [4];
  plots[6864]={...o,edge:2,floors:2,front:{from:2026,blindEdges,
    profile:{eaves:99.14,ridge:100.54,fullDepth:true,measured:{outline,roof}}}};
}

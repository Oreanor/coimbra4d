// CMC 2021/24, DGT LO-174361. See dossiers/today/rua-do-paco-do-conde.
// The front of a dormer is the last edge of its cap, parallel to the street.
function dormer(outline,edge,offset,inset,length,level) {
  const [x,z]=outline[edge], [a,b]=outline[edge+1], l=Math.hypot(a-x,b-z);
  const dx=(a-x)/l,dz=(b-z)/l;
  const at=(u,v)=>[x+dx*(offset+u)+dz*v,z+dz*(offset+u)-dx*v];
  return {ring:[at(.68,inset),at(.68,length),at(-.68,length),at(-.68,inset)],
    plane:[0,0,level],tiled:true,dormer:true,gable:.34};
}

function measured(plots,id,outline,eaves,ridge,slopes,details={},adjoining) {
  const o=plots[id];
  if (!o || o.cleared || o.front?.profile?.measured || o.front?.profile?.parts ||
      (id!==7154 && !o.front) || (id===7154 && (o.seen || o.sure || o.front))) return;
  const edge=o.edge ?? (id===7154 ? 2 : undefined);
  if (edge==null || JSON.stringify([...o.ring.slice(edge),...o.ring.slice(0,edge)])!==JSON.stringify(outline)) return;
  const roof={slopes,groups:[slopes.map((_,i)=>i)],...details};
  // 7154 had its three levels from the automatic lidar fit, which does not
  // run on an outline once a present-day survey is supplied.
  const floors=id===7154 ? 3 : o.floors;
  const front={...o.front,from:2026,profile:{...o.front?.profile,eaves,ridge,measured:{outline,roof,adjoining}}};
  if (id===6209 && !front.partialWindows) {
    // Keep the two inferred lights in the uncovered 2.17 m of the rear wall.
    front.partialWindows=[2,3].map(level=>({edge:2,level,span:[.69,.95],count:1}));
  }
  plots[id]={...o,edge,floors,front};
}

export function pacoCondeRoofs(plots) {
  const corner=[[-410.8,-73.6],[-418.1,-70.4],[-415.8,-65],[-419.4,-63.6],[-418.5,-57.2],[-405.3,-62.7],[-409.4,-72.7]];
  measured(plots,3174,corner,31.02,34.5,
    [[-.1877,-.4784,38],[-.418,.167,31.48],[.1668,.4639,31.022]],
    {caps:[dormer(corner,4,5.25,.48,2.4,32.96),dormer(corner,4,8.35,.48,2.36,32.97),
      dormer(corner,5,6.12,1,3.8,33.05),
      {ring:[[-416.91,-67.76],[-416.68,-67.19],[-416.25,-67.36],[-416.48,-67.93]],plane:[0,0,35.12],chimney:true}]},
    [{edge:4,start:0,end:11.4,top:30.3},{edge:4,start:11.4,end:14.3,top:28.2}]);
  measured(plots,5630,[[-402.5,-77.3],[-408,-74.6],[-404.4,-66.3],[-398,-69.1]],28.81,30.72,
    [[.4721,-.1915,32.201],[-.4557,.2282,29.009],[.1695,.3939,28.812]],
    {panels:[{kind:'skylight',corner:[-402.11,-71.14],across:[.86,-.33],up:[.34,.86]}]});
  measured(plots,7154,[[-404.4,-66.3],[-402.5,-61.8],[-396.2,-64.5],[-398,-69.1]],
    26.95,28.94,[[.2608,-.1116,26.956]],{},{edge:2,start:0,end:4.95,top:33.9});
  // A step half-way up this slope; the two roofs do not meet at a ridge.
  measured(plots,7363,[[-402.5,-61.8],[-401.2,-57.7],[-394.3,-60.9],[-396.2,-64.5]],
    27.09,30.22,[[.2404,-.1017,27.199]],
    {caps:[{ring:[[-399.85,-62.936],[-397.7,-59.323],[-394.3,-60.9],[-396.2,-64.5]],
      plane:[.2104,-.0795,28.565],tiled:true}]},
    {edge:2,start:0,end:4.08,top:31});
  measured(plots,7235,[[-401.2,-57.7],[-398.9,-51.7],[-393.4,-53.6],[-397.5,-59.5]],
    28.57,30.2,[[-.4266,.2395,30.917],[.3888,-.1832,29.32],[-.296,-.5644,33.455]]);
  measured(plots,3740,[[-398.9,-45.8],[-403,-55.4],[-413.5,-49.9],[-410.3,-42.2]],
    26.05,28.46,[[-.3101,.1237,26.053],[.3672,-.11,31.248]],{},
    {edge:2,start:0,end:8.34,top:21.8});
  const o=plots[4553], profile=o?.front?.profile, existing=profile?.measured;
  if (existing && !existing.roof.caps && existing.outline[0][0]===-396.2 &&
      existing.outline[2]?.[0]===-410.3 && !o.cleared) {
    const stack={ring:[[-409.84,-41.43],[-409.63,-40.85],[-409.06,-41.06],[-409.27,-41.64]],
      plane:[0,0,28.56],chimney:true};
    const roof={...existing.roof,caps:[stack]};
    const adjoining={edge:2,start:0,end:2.9,top:21.8};
    plots[4553]={...o,front:{...o.front,profile:{...profile,measured:{...existing,roof,adjoining}}}};
  }
  measured(plots,6209,[[-396.6,-44.5],[-395.2,-39.9],[-386.6,-41.3],[-388.4,-47.2],[-389.8,-47.2]],
    26.13,28.03,[[-.3177,.1141,29.041],[.336,-.1079,26.82]],{},
    {edge:2,start:0,end:4,top:26.4});
  measured(plots,6979,[[-395.2,-33.1],[-396.2,-38.5],[-403.5,-36.7],[-403,-32.6]],
    26.01,28.43,[[-.3061,.0331,26.008]]);
  measured(plots,3295,[[-393.4,-34.4],[-378.4,-35.3],[-378.4,-36.2],[-372,-36.2],[-371.5,-41.3],[-386.6,-41.3],[-395.2,-39.9]],
    28.82,30.3,[[.0236,.3911,31.354],[-.015,-.3792,29.169],[.34,-.11,29.36]],{},
    {edge:4,start:0,end:15.1,top:24.8});
}

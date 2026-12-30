import { becoRoofs } from './becoMontarroio.mjs';

// CMC 2021/24 + DGT 2024. The two isolated Rua plots and the connecting
// Travessa are documented in dossiers/today/{rua,travessa}-de-montarroio.
const shapes = new Map([
  [8101, [0,[[-185.9,-348.6],[-183.2,-349.1],[-183.2,-354.6],[-184.6,-355.9],[-185.9,-355]]]],
  [4079, [4,[[-168.1,-349.1],[-166.8,-352.3],[-171.8,-360],[-180,-354.1],[-179.1,-348.6]]]],
  [3780, [3,[[-140.8,-353.2],[-140.3,-355],[-149.9,-355.5],[-150.8,-347.7],[-135.3,-346.8],[-134.8,-352.7]]]],
  [8470, [2,[[-134.8,-350.9],[-129.8,-350],[-129.4,-352.7],[-134.8,-352.7]]]],
  [7385, [3,[[-119.3,-346.4],[-119.8,-351.8],[-125.3,-351.8],[-124.8,-346.4]]]],
  [5202, [0,[[-149.4,-336.8],[-140.3,-336.3],[-140.3,-344.1],[-149,-344.5]]]],
  [5618, [0,[[-140.3,-336.3],[-132.6,-336.3],[-132.1,-343.6],[-140.3,-344.1]]]],
  [2420, [5,[[-208.7,-324.9],[-208.7,-317.6],[-198.7,-315.8],[-192.3,-315.8],[-191.9,-318.5],[-196.9,-325.4],[-206.9,-332.2]]]],
  [6824, [3,[[-206.9,-332.2],[-208.3,-333.6],[-209.2,-332.7],[-211.5,-334],[-213.7,-326.3],[-208.7,-324.9]]]],
  [2974, [5,[[-180,-327.7],[-185,-333.1],[-187.3,-331.3],[-191.9,-335.9],[-193.7,-335.4],[-198.2,-331.8],[-188.7,-319.9]]]],
  [4441, [4,[[-193.7,-335.4],[-191.9,-335.9],[-194.6,-342.7],[-205.1,-342.3],[-206,-341.8],[-198.2,-331.8]]]],
  [5680, [3,[[-191.9,-335.9],[-187.7,-336.8],[-183.2,-339.5],[-183.2,-343.2],[-194.6,-342.7]]]],
  [3167, [3,[[-175.4,-331.8],[-176.8,-334.5],[-173.2,-337.2],[-175.4,-343.6],[-183.2,-343.2],[-183.2,-339.5],[-187.7,-336.8],[-179.5,-327.2],[-175.9,-329.9]]]],
  [7638, [6,[[-176.8,-334.5],[-175.4,-331.8],[-175.9,-329.9],[-174.5,-327.7],[-172.2,-329.5],[-173.2,-330.9],[-171.8,-331.8],[-173.2,-335],[-173.2,-337.2]]]],
  [2623, [7,[[-175,-343.2],[-173.6,-338.6],[-171.3,-339.5],[-170.9,-336.3],[-158.1,-336.8],[-158.1,-334.5],[-153.1,-334.5],[-151.7,-344.5]]]],
  [7923, [3,[[-155.4,-319.9],[-154.5,-322.6],[-161.3,-324.5],[-162.2,-321.7]]]],
  [5950, [3,[[-28.6,-348.2],[-29,-355],[-36.8,-354.1],[-35.9,-346.8]]]],
  [7576, [3,[[-188.2,-312.6],[-189.6,-305.3],[-185.9,-304.4],[-184.1,-309]]]],
  [7530, [3,[[-178.6,-302.1],[-178.6,-305.3],[-184.1,-309],[-185.9,-304.4]]]],
  [7111, [2,[[-172.2,-311.2],[-174.5,-312.2],[-178.2,-309],[-173.2,-304.9],[-169,-308.5]]]],
  [7708, [0,[[-173.2,-304.9],[-168.1,-302.1],[-165.9,-306.2],[-169,-308.5]]]],
  [7572, [1,[[-172.2,-311.2],[-169,-308.5],[-167.7,-310.3],[-170.4,-313.1],[-167.7,-315.8],[-169.5,-317.6],[-174.5,-312.2]]]],
]);

// Local distances along and into a facade. Absolute heights in metres.
function axes([a,b]) {
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]), x=(b[0]-a[0])/d, z=(b[1]-a[1])/d;
  return {plane:(s,t,y)=>[x*s+z*t,z*s-x*t,y],
    point:(s,t)=>[a[0]+x*s+z*t,a[1]+z*s-x*t]};
}

function roof(ring,eaves,ridge,slopes,caps,groups=[slopes.map((_,i)=>i)]) {
  return {profile:{fullDepth:true,eaves,ridge,measured:{outline:ring,roof:{slopes,groups,caps}}}};
}
const stack=(x,z,w,d,y)=>({chimney:true,plane:[0,0,y],
  ring:[[x,z],[x+w,z],[x+w,z-d],[x,z-d]]});

function volumes(eaves,ridge,parts) {
  return {profile:{fullDepth:true,eaves,ridge,parts}};
}


function cap(r,s,t,w,d,y) {
  const {point}=axes(r);
  return {chimney:true,plane:[0,0,y],ring:[point(s-w/2,t-d/2),point(s+w/2,t-d/2),
    point(s+w/2,t+d/2),point(s-w/2,t+d/2)]};
}
function light(r,s,t,w,d) {
  const {point}=axes(r),corner=point(s-w/2,t-d/2);
  const vector=(a,b)=>point(s-w/2+a,t-d/2+b).map((v,i)=>v-corner[i]);
  return {kind:'skylight',corner,across:vector(w,0),up:vector(0,d)};
}

// Photo fit already provides all seven dormers at 2244. Add only the
// remaining skylight and the two stacks after the fit has completed.
export function travessaLights(houses) {
  const h=houses.find(h=>h.seed===1332248533),r=h?.outline,roof=h?.lidar?.compound;
  if (!r || r.length!==6 || h.front || !roof?.photo || roof.panels?.length ||
      ![[-188.7,-319.9],[-178.2,-309],[-169.5,-317.6],[-178.6,-328.1],[-179.5,-327.2],[-180,-327.7]].every(([x,z],i)=>r[i][0]===x && r[i][1]===z) ||
      roof.caps?.length!==7 || !roof.caps.every(c=>c.dormer)) return;
  h.lidar.compound={...roof,panels:[light(r,7.55,8.7,.65,.82)],
    caps:[...roof.caps,cap(r,7.65,.7,.45,.48,50.36),cap(r,14.53,8.44,.64,.65,53.46)]};
  h.lidar.ridge=Math.max(h.lidar.ridge,53.46);
}

function fronts(n,r) {
  const {plane:p}=axes(r);


  if (n===8101) return {roof:'flat',...roof(r,51.94,52.07,[p(0,.018,51.94)])};
  if (n===4079) {
    // The small tiled strip beyond edge 3 belongs to house-1299595420.
    const f=roof(r,59.02,61.57,[p(0,.52,59.24),p(.43,-.057,59.81),
      p(-.39,-.24,64.78),p(.27,-.42,61.79)],[cap(r,3.22,.57,1.08,.72,61.19)]);
    f.profile.measured.adjoining={edge:3,start:1.75,end:8.43,top:56.85};
    return f;
  }
  if (n===3780) {
    // Rear returns abut house-356170477, including the short step.
    const f=roof(r,60.89,63.32,[[.2875,.018,61.21],[-.282,-.0284,65.29]],
      [cap(r,13.93,5.27,1.23,.57,63.68)]);
    f.blindEdges=[2,3,4];
    f.profile.measured.adjoining={edge:1,start:4.08,end:5.93,top:60.95};
    return f;
  }
  if (n===8470) {
    const [a,b,c,d]=r,high=[-132.1,-352.7],low=[-132.1,-350.414];
    return volumes(56.56,60.89,[
      {ring:[high,low,d,a],edges:[-1,2,3,0],eaves:56.56,ridge:56.7,planes:[[0,-.05,56.7]],finish:'gravel'},
      {ring:[b,c,low,high],edges:[-1,2,-1,0],eaves:60.87,ridge:60.87,planes:[[0,0,60.87]],finish:'gravel'},
    ]);
  }
  if (n===7385) {
    // The full first bay is occupied by 7715. The door side is unknown.
    return volumes(54.29,55.4,[{ring:r,edges:[-1,1,2,3],eaves:54.29,ridge:55.4,planes:[[.18,-.015,54.38]]}]);
  }
  if (n===5202) return roof(r,55.69,57.78,[[-.0276,.4512,59.24],[.036,-.4611,56.21]],
    [cap(r,5.76,.59,.56,.52,57.55),cap(r,8.22,.63,.89,.73,57.55)]);
  if (n===5618) return roof(r,55.68,57.81,[[-.0198,.4641,59.3],[.0254,-.4682,56.25]],
    [cap(r,1.86,.57,.53,.49,57.49)]);
  if (n===2420) {
    // Main street pitch, rear pitch and the oblique return toward the corner.
    const f=roof(r,46.6,49.46,[p(0,.39,46.73),[.068,-.397,50.57],p(.28,.29,48.45),p(0,0,49.39)],
      [cap(r,2.52,1.42,.84,.83,49.4),cap(r,5.94,1.17,.54,.66,48.26),cap(r,-3.65,3.2,.7,.76,49.04)]);
    const rear=(x,z,w,d)=>({kind:'skylight',corner:[x-w/2,z+d/2],across:[w,.13*w],up:[.13*d,-d]});
    f.profile.measured.roof.panels=[light(r,9.43,2.67,.62,.97),light(r,5.61,2.24,.6,.98),
      light(r,1.43,4.48,.43,.55),light(r,-2.65,4.25,.48,.54),
      rear(-207.8,-319.1,1.14,1.12),rear(-204.8,-318.4,1.08,1.13),
      rear(-200.6,-318.7,.58,.77),rear(-198.5,-318.4,.61,.8)];
    return f;
  }
  if (n===6824) {
    const f=roof(r,48.32,50.31,
      [p(.025,.35,48.44),p(.41,.1,48.36)],[cap(r,4.98,.39,1.03,.63,49.24)]);
    f.blindEdges=[2];
    f.profile.measured.adjoining=[
      {edge:0,start:0,end:2.36,top:45.9},
      {edge:0,start:4.82,end:8.02,top:44.7},
    ];
    return f;
  }
  if (n===2974) {
    const f=roof(r,48.51,50.2,[p(.012,.28,49.08),p(.04,-.23,50.79)],
      [cap(r,9.73,.52,.54,.56,50.94)]);
    f.profile.measured.adjoining={edge:2,start:0,end:3.34,top:51.23};
    return f;
  }
  if (n===4441) return {blindEdges:[3],...roof(r,52.28,54.17,
    [[.0268,.3774,52.45],[.2877,-.2312,52.76],[-.1802,-.3057,56.84]],
    [cap(r,8.56,.31,.89,.55,53.86),cap(r,1.55,.63,.42,.49,53.38)])};
  if (n===5680) {
    const f=roof(r,55.5,57.82,[p(0,.45,56),p(.48,-.17,56.08),p(-.51,-.14,61.91),p(-.04,-.5,60.09)]);
    f.profile.measured.adjoining={edge:3,start:0,end:5.26,top:53.67};
    return f;
  }
  if (n===3167) {
    // Two connected ridges meet in the interior of the L-shaped footprint.
    const f=roof(r,50.25,53.62,[p(0,.52,50.59),p(.39,-.07,51.47),p(.01,-.44,55.72),
      p(.44,.26,49.43),p(-.41,-.32,58.51),p(.19,-.37,55.95),p(0,.5,50.45),p(.105,0,52.94)],
      undefined,[[0,1,2,7],[3,4,5,6,7]]);
    f.blindEdges=[2];
    f.profile.measured.adjoining={edge:7,start:0,end:4.51,top:48.6};
    return f;
  }
  if (n===7638) return volumes(46.75,48.62,[
    {ring:r,edges:[-1,1,-1,-1,-1,5,6,7,8],eaves:46.75,ridge:48.62,planes:[p(.22,.024,47.36)]},
  ]);
  if (n===2623) {
    const [a,b,c,d,e,f,g,h]=r;
    const k=[-152.7,-336.9],u=[-165.9,-336.5];
    // Grey roof below the long tiled slope and a short tiled wing at the east end.
    return volumes(49.02,51.25,[
      {ring:[a,b,c,d,e,u,f,k],edges:[-1,1,2,3,-1,4,-1,7],eaves:50.03,ridge:51.25,planes:[p(0,-.15,51.22)]},
      {ring:[e,[-171.3,-332.74],[-166,-332.95],u],edges:[3,4,5,-1],eaves:48.97,ridge:50.08,planes:[[0,-.28,50.08]],finish:'gravel'},
      {ring:[f,g,h,k],edges:[5,6,7,-1],eaves:49.12,ridge:50.1,planes:[[0,-.36,50.1]]},
    ]);
  }
  if (n===7923) return roof(r,45.11,45.84,[p(0,.248,45.11)],
    [stack(-161.14,-323.21,.43,.43,46.19)]);
  if (n===5950) return roof(r,63.84,65.82,[
    p(.5,0,64.04),p(-.46,0,67.49),p(0,.49,63.96),p(0,-.52,67.75)]);
  if (n===7530) return {blindEdges:[3],...roof(r,40.5,41.68,[
    [-.1502,.2252,42.084],[.1013,-.3118,41.081],[-.2818,-.0734,42.724]])};
  if (n===7576) {
    const f=roof(r,43.46,44.8,[p(0,.37,43.46),p(-.13,-.43,46.47)],
    [stack(-188.22,-310.65,.46,.47,44.46)]);
    // The full edge remains visible above 7530. Keep the existing upper bays.
    f.sides={3:{span:[0,1],ground:'',rows:[]}};
    f.profile.measured.adjoining={edge:3,start:0,end:4.94,top:41.78};
    return f;
  }
  if (n===7111) return {blindEdges:[2,3],...roof(r,45.65,46.98,[p(0,.43,45.83),p(0,-.42,48.08)],
    [stack(-171.78,-306.59,.55,.57,49.88)])};
  if (n===7708) {
    // A lower strip on the street and a higher shallow pitch behind it.
    const [a,b,c,d]=r,cut=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t);
    const e=cut(b,c,.4),f=cut(a,d,.36);
    return volumes(43.55,46.13,[
      {ring:[a,b,e,f],edges:[0,-1,-1,-1],eaves:43.55,ridge:44.41,planes:[p(0,.43,43.55)]},
      {ring:[f,e,c,d],edges:[-1,1,2,-1],eaves:45.7,ridge:46.13,planes:[p(0,.13,45.7)]},
    ]);
  }
  if (n===7572) {
    const [a,b,c,d,e,f,g]=r;
    return volumes(48,52.4,[
      {ring:[a,b,c,g],edges:[0,1,-1,-1],eaves:48,ridge:48.74,planes:[p(-.23,0,48.7)]},
      {ring:[g,c,d,e,f],edges:[-1,2,3,-1,-1],eaves:51.55,ridge:52.4,planes:[p(.03,.24,51.74)]},
    ]);
  }
}

export function travessaRoofs(plots) {
  becoRoofs(plots,{axes,roof,volumes,light,cap});
  for (const [n,[edge,expected]] of shapes) {
    const o=plots[n];
    if (!o?.ring || o.cleared || o.front || o.seen || o.ring.length!==expected.length ||
        !expected.every(([x,z],i)=>o.ring[i][0]===x && o.ring[i][1]===z)) continue;
    const boundary=o.ring.slice();
    if (n===5950) boundary[1]=[-29.4,-355]; // align to house-860266228
    const ring=[...boundary.slice(edge),...boundary.slice(0,edge)];
    const front=fronts(n,ring);
    if (!front) continue;
    const floors=({7530:2,7572:3,2974:3,3167:1,7638:1,2623:1})[n];
    plots[n]={...o,...(n===3780 && !o.use ? {use:'house'} : {}),ring:boundary,edge,floors:!o.sure && floors ? floors : o.floors,front:{from:2026,...front}};
  }
}

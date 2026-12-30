// CMC 2021/24, DGT LO-175361. See dossiers/today/rua-da-manutencao-militar.
// Profiles apply to the unaltered 2026 footprint only. There is no survey
// of the door locations; do not override a more recent street observation.
function fit(plots,id,edge,outline,floors,eaves,ridge,slopes,items={}) {
  const o=plots[id];
  if (!o || o.front || o.seen || o.cleared || o.edge!=null ||
      JSON.stringify([...o.ring.slice(edge),...o.ring.slice(0,edge)])!==JSON.stringify(outline)) return;
  const {parts,adjoining,...details}=items;
  const profile={eaves,ridge,fullDepth:true};
  if (parts) profile.parts=parts;
  else profile.measured={outline,adjoining,roof:{slopes,groups:[slopes.map((_,i)=>i)],...details}};
  plots[id]={...o,edge,floors,front:{from:2026,profile}};
}

function dormers(ring,edge,centres,level,half=.72,depth=2.59,gable=.33) {
  const [x,z]=ring[edge],[a,b]=ring[(edge+1)%ring.length],l=Math.hypot(a-x,b-z);
  const dx=(a-x)/l,dz=(b-z)/l;
  const p=(u,v)=>[x+dx*u+dz*v,z+dz*u-dx*v];
  return centres.map(u=>({ring:[p(u+half,.21),p(u+half,depth),p(u-half,depth),p(u-half,.21)],
    plane:[0,0,level],tiled:true,dormer:true,gable}));
}
const panel=(x,z,w=.57,d=.77)=>({kind:'skylight',corner:[x,z],across:[w,-.15*w],up:[.15*d,d]});
const flue=(x,z,y,w=.51)=>({ring:[[x,z],[x,z+w],[x+w,z+w],[x+w,z]],plane:[0,0,y],chimney:true});

function corner(plots) {
  const ring=[[93.2,-329.5],[68.6,-337.2],[65.4,-326.7],[71.7,-324.5],[72.2,-325.8],[80.9,-323.6],[81.3,-324.9],[91.4,-322.2]];
  const [a,b,c,d,e,f,g,h]=ring;
  const cut=(s)=>[a[0]+s*(b[0]-a[0]),a[1]+s*(b[1]-a[1])];
  const tiled=cut(.386), flat=cut(.28), back=[84.13,g[1]+(h[1]-g[1])*(84.13-g[0])/(h[0]-g[0])];
  const main=[tiled,b,c,d,e,f,g];
  const plane=(u,v,y)=>[u,v,y+u*(tiled[0]-a[0])+v*(tiled[1]-a[1])];
  const parts=[
    {ring:main,edges:[0,1,2,3,4,5,-1],eaves:53.26,ridge:56.95,
      planes:[plane(-.2045,.664,53.518),plane(.1955,-.6379,60.318),plane(-.3958,-.1316,49.189),[.627,.191,64.12]],
      caps:[...dormers(main,0,[8.6],55.9,1.37,3.18,.53),
        ...dormers(main,4,[3.96],55.85,.85,2.1,.42),
        ...dormers(main,6,[3.25],55.52,1.06,2.86,.42),flue(66.42,-328.95,56.92)]},
    {ring:[back,flat,tiled,g],edges:[-1,0,-1,6],eaves:52.14,ridge:53.38,
      planes:[[-.3958,-.1316,49.189-.3958*(back[0]-a[0])-.1316*(back[1]-a[1])]]},
    {ring:[flat,back,h,a],edges:[-1,6,7,0],eaves:48.03,ridge:48.03,planes:[[0,0,48.03]],finish:'gravel'},
  ];
  fit(plots,1571,6,ring,2,53.26,56.95,null,{parts});
}

export function manutencaoRoofs(plots) {
  corner(plots);
  const west=[[28,-347.3],[17.5,-345.4],[19.3,-335],[29.3,-336.8]];
  fit(plots,3764,2,west,3,59.62,63.02,[[.1063,.5792,59.639],[-.123,-.607,66.315]],
    {caps:[...dormers(west,0,[2.39,8.05],61.5,.84,3.13),...dormers(west,2,[2.47,7.88],61.67,.88,2.83)],
      panels:[panel(21.3,-345.2,.46,.66),panel(22.39,-345.4,.46,.66)]});
  const bend=[[36.6,-346.8],[28,-347.3],[29.3,-336.8],[33.9,-336.3]];
  fit(plots,5175,0,bend,2,58.56,62.15,[[-.009,.602,58.788],[.103,-.6353,66.343]],
    {caps:[...dormers(bend,0,[1.6,4.42,7.12],60.73,.69,3.08),...dormers(bend,2,[2.42],60.63,.69,2.12),
      flue(33.81,-342.21,62.65,.43)]});
  const pair=[[44.8,-344.5],[36.6,-346.8],[33.9,-336.3],[41.6,-333.6]];
  fit(plots,4277,0,pair,2,57.96,61.64,[[-.162,.563,57.96],[.1362,-.5534,65.02]],
    {caps:[...dormers(pair,0,[1.88,4.68,7.54],60.04,.7,3.02,.294),
      ...dormers(pair,2,[1.18,3.77,6.36],60.29,.72,2.62)],
      adjoining:[{edge:2,start:1.55,end:8.16,top:53.16}]});
  const east=[[52.6,-342.3],[44.8,-344.5],[41.6,-333.6],[49.4,-331.3]];
  fit(plots,4308,0,east,2,57.06,60.65,[[-.1613,.546,57.063],[.142,-.5793,64.32]],
    {caps:[...dormers(east,0,[1.3,4.02,6.73],59.3),...dormers(east,2,[1.35,4.02,6.65],59.38)]});
  fit(plots,4572,2,[[59.4,-340],[52.6,-342.3],[49.4,-330.4],[55.8,-328.6]],3,58.08,61.55,
    [[-.1499,.494,58.2],[.1533,-.485,64.84]],{panels:[panel(51.96,-335.02,.6,.7)]});
  fit(plots,4288,0,[[65.8,-338.1],[59.4,-340],[55.8,-328.6],[64.4,-326.3]],3,58.01,61.6,
    [[.1494,-.4772,64.76],[-.1358,.5258,58.14]],{panels:[panel(62.14,-330.25,.62,.75)]});

  const attic=[[56.2,-351.4],[64.9,-348.6],[65.8,-351.4],[65.4,-357.3],[57.6,-356.4]];
  fit(plots,5610,3,attic,6,68.16,70.54,[[.0672,-.5519,69.144],[-.003,.5735,71.139]],
    {caps:[...dormers(attic,0,[3.03,6.16],69.9,1.18,2.19,.47),
      ...dormers(attic,3,[2.44,5.86],69.67,1.11,2.14,.47)]});
  fit(plots,3959,5,[[77.2,-345.9],[85.9,-347.3],[83.6,-360],[79,-359.6],[79,-357.3],[75.9,-356.8]],
    6,66.59,71.24,[[-.1149,-.6092,68.12],[.1108,.5595,74.06]],
    {panels:[panel(79.4,-355.9),panel(79.9,-349.5),panel(81.93,-351.15,.62,.88)],
      adjoining:[{edge:0,start:0,end:8.82,top:57.52}]});
  fit(plots,7570,1,[[77.2,-345],[86.8,-342.3],[85.9,-347.3],[77.2,-345.9]],2,57.26,57.58,
    [[.0259,-.0434,57.27]],{finish:'gravel',
      caps:[{ring:[[77.29,-345.05],[80.71,-344.09],[80.28,-346.31],[77.29,-345.83]],plane:[0,-.27,57.61],tiled:true}]});
  // Only the rear strip is high. Returns along the east edge form a
  // vertical wall with the neighbour, not a rising roof over the passage.
  fit(plots,6586,0,[[85,-350.9],[86.8,-342.3],[88.6,-341.8],[92.3,-352.3]],1,54.95,65.95,
    [[0,0,54.95]],{finish:'gravel',
      caps:[{ring:[[85,-350.9],[85.29,-349.5],[91.78,-350.83],[92.3,-352.3]],plane:[-.018,-.068,65.95]}],
      adjoining:[{edge:0,start:0,end:4.15,top:66.59},{edge:0,start:4.15,end:8.79,top:57.52},
        {edge:2,start:0,end:11.14,top:61},{edge:3,start:0,end:7.44,top:65.08}]});
  const right=[[98.2,-338.6],[108.2,-335.4],[111.9,-347.3],[101.8,-350.5]];
  fit(plots,3296,3,right,3,59.97,63.9,[[-.1272,.4637,66.32],[.2009,-.6868,60.16]],
    {caps:[...dormers(right,0,[5.45],61.88,.89,2.58,.44),flue(109.14,-343.88,65.08,.72)]});
  const left=[[88.6,-341.8],[98.2,-338.6],[102.8,-353.2],[91.8,-356.4],[92.3,-352.3]];
  fit(plots,2816,3,left,4,60.99,64.1,[[-.0787,.2936,65.53],[.1052,-.3491,62.25]],
    {caps:dormers(left,4,[4.31],64.02,1.18,2.88,.51)});

  // Low courtyard roofs. The front of the sheds is on the terraced side.
  fit(plots,5902,1,[[32.1,-318.1],[32.5,-325.8],[25.2,-326.3],[25.2,-318.5]],1,44.96,46.32,null,
    {parts:[{ring:[[32.1,-318.1],[32.5,-325.8],[25.2,-326.3],[25.2,-318.5]],edges:[0,1,2,3],
      planes:[[-.0157,.285,47.452],[.0309,-.328,45.044]],finish:'white',eaves:44.96,ridge:46.32}]});
  fit(plots,6516,0,[[32.5,-326.3],[38.5,-324],[39.8,-327.2],[33,-329.9],[27.5,-330.4],[27.1,-326.7]],
    1,47.48,48.28,[[-.0455,.1657,48.1]],{finish:'gravel'});
  const shed=[[93.2,-313.5],[93.6,-317.6],[83.1,-318.5],[82.7,-314.4]];
  fit(plots,6572,0,shed,1,42.82,42.87,null,{parts:[{ring:[shed[3],...shed.slice(0,3)],edges:[3,0,1,2],
    eaves:42.82,ridge:42.87,planes:[[-.0012,.0138,42.874]],finish:'gravel'}]});
  fit(plots,7994,2,[[63.1,-319.9],[62.6,-314.9],[66.3,-314.4],[66.7,-319.9]],1,44.82,44.91,
    [[.0047,.0123,44.823]],{finish:'gravel'});
  fit(plots,8389,0,[[21.6,-331.8],[21.1,-335.4],[17,-334.5],[17.5,-331.8]],1,51.22,51.62,
    [[-.024,-.1084,51.221]]);
  fit(plots,8013,4,[[29.8,-332.2],[34.8,-330.9],[35.7,-335.9],[33.9,-336.3],[33,-334],[30.2,-335]],
    1,50.22,50.93,[[.0189,-.1335,50.306]],{adjoining:[{edge:1,start:2.6,end:5.1,top:53.14}]});
  fit(plots,8398,2,[[35.3,-333.6],[41.2,-331.8],[41.6,-333.6],[35.7,-335.9]],1,52.76,53.16,
    [[.0546,-.1595,52.768]],{finish:'gravel',adjoining:[{edge:2,start:0,end:6.34,top:58}]});
}

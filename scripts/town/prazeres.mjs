// Beco dos Prazeres, 2026. CMC 2021/24 and DGT LO-174361, see
// dossiers/today/beco-dos-prazeres. The straight segment ran through 6225.
// Keep both junctions, the outline and the adjoining square unchanged.
export function prazeresLane(s,year) {
  if (year!==2026 || s.id!=='beco-dos-prazeres' ||
      JSON.stringify(s.line?.slice(-2))!=='[[-346,64],[-371,65]]') return s;
  return {...s,line:[...s.line.slice(0,-1),[-356.5,62.35],[-367,63.25],s.line.at(-1)]};
}

export function prazeresPlots(plots) {
  const lot=plots[6225];
  if (!lot || lot.front || lot.seen || lot.cleared ||
      JSON.stringify(lot.ring)!=='[[-365.6,70],[-356,68.6],[-356.5,64.1],[-367,65]]') return;
  const [a,b,c,d]=lot.ring,outline=[c,d,a,b];
  const len=Math.hypot(d[0]-c[0],d[1]-c[1]),x=(d[0]-c[0])/len,z=(d[1]-c[1])/len;
  const point=(u,v)=>[c[0]+u*x+v*z,c[1]+u*z-v*x];
  const flue=(u,v,w,h)=>({chimney:true,inferred:true,plane:[0,0,h],
    ring:[point(u-w,v-w),point(u+w,v-w),point(u+w,v+w),point(u-w,v+w)]});
  const roof={slopes:[[z*.29,-x*.29,28.42],[-z*.34,x*.34,30.18]],
    groups:[[0,1]],caps:[flue(9.71,1.77,.21,29.52),flue(6.89,2.25,.25,29.76)]};
  plots[6225]={...lot,edge:2,floors:3,front:{from:2026,profile:{
    eaves:28.42,ridge:29.24,fullDepth:true,measured:{outline,roof,
      adjoining:{edge:2,start:7.25,end:9.71,top:26.24}}}}};

  // The old generated entrance of 8145 was inside 6225. Face the courtyard.
  const wing=plots[8145];
  if (!wing || wing.front || wing.seen || wing.cleared ||
      JSON.stringify(wing.ring)!=='[[-358.3,69.1],[-355.6,76.9],[-353.7,76.4],[-356,68.6]]') return;
  plots[8145]={...wing,use:wing.use??'house',edge:0,floors:2,front:{from:2026,profile:{
    eaves:25.8,ridge:26.18,fullDepth:true,measured:{outline:wing.ring,
      roof:{slopes:[[.14,-.05,25.86]],groups:[[0]]},
      adjoining:[{edge:1,start:0,end:2,top:32},{edge:2,start:3,end:8.2,top:30.54},
        {edge:3,start:0,end:2.36,top:29.24}]}}}};
}

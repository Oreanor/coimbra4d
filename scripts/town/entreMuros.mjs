// CMC 2021/24 and DGT LO-175361. See dossiers/today/rua-de-entre-muros.
// The front of Banco runs from south to north. Set out its cross walls
// perpendicular to that front, intersecting the actual sides of the plot.
const banco = [[273.8,44.9],[285.2,-17.5],[276.5,-18.5],[251.4,69.1],[256.4,70],[264.7,42.7]];
const low = [[336.3,58.2],[336.7,50.4],[330.3,50],[331.2,58.6]];
const laundry = [[331.2,58.6],[331.7,63.2],[334,62.7],[334.9,70.5],[341.7,70],[340.8,57.7]];
const untouched = (o,ring) => o && !o.cleared && !o.sure && !o.front && !o.seen &&
  JSON.stringify(o.ring) === JSON.stringify(ring);

function bancoParts() {
  // The cut against the named college in plots.mjs trims the west edge.
  const [a,b,,e,f,g] = banco, c=[280,-18.1], d=[274.3,-5.5];
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/length, dz=(b[1]-a[1])/length;
  const along = ([x,z]) => (x-a[0])*dx + (z-a[1])*dz;
  const cut = (p,q,s) => {
    const t=(s-along(p))/(along(q)-along(p));
    return p.map((v,i)=>v+t*(q[i]-v));
  };
  const south=cut(a,b,13), north=cut(a,b,53.4);
  const backSouth=cut(d,e,13), backNorth=cut(c,d,53.4), backEnd=cut(d,e,along(g));
  // Heights of the four slopes relative to the south-east corner.
  const slope=(u,v,h)=>[dx*u+dz*v,dz*u-dx*v,h];
  return [
    {ring:[south,north,backNorth,d,backSouth],edges:[0,-1,2,3,-1],
      eaves:112.22,ridge:112.52,planes:[slope(0,-.024,112.52)],finish:'white'},
    {ring:[a,south,backSouth,backEnd,g],edges:[0,-1,3,-1,6],eaves:110.4,ridge:112.43,
      storeys:[4,4,3.99],finish:'white',
      planes:[slope(.3,0,110.53),slope(-.3,0,114.43),slope(0,.32,110.35),slope(0,-.31,114.52)]},
    {ring:[b,c,backNorth,north],edges:[1,2,-1,0],
      eaves:108.22,ridge:108.22,planes:[[0,0,108.22]],finish:'gravel'},
    {ring:[backEnd,e,f,g],edges:[3,4,5,-1],
      eaves:104.64,ridge:104.64,planes:[[0,0,104.64]],finish:'gravel'}
  ];
}

export function entreMurosRoofs(plots) {
  if (untouched(plots[216],banco)) {
    const parts=bancoParts();
    plots[216]={...plots[216],edge:0,floors:3,front:{from:2026,
      profile:{eaves:parts[0].eaves,ridge:parts[0].ridge,fullDepth:true,parts}}};
  }
  if (untouched(plots[6351],low)) {
    const parts=[{ring:low,edges:[0,1,2,3],eaves:75.96,ridge:75.96,
      planes:[[0,0,75.96]],finish:'gravel'}];
    plots[6351]={...plots[6351],edge:0,floors:1,front:{from:2026,roof:'flat',blindEdges:[2,3],
      profile:{eaves:75.96,ridge:75.96,fullDepth:true,parts}}};
  }
  // 4127: ribbon windows under a flat roof, two glazed doors below. Street View, September 2026 (FeQHeurNK5j2Az_8Hw2aXA,
  // nKCJp29wzi1ySiuV_4piUw, j5EK_e_IRrZzUTsBpdGwww). Lettering left out. Ticket 515.
  if (untouched(plots[4127],laundry)) plots[4127]={...plots[4127],edge:4,floors:2,front:{from:2026,wall:'limeAsh',
    ground:'-ss',rows:['rrr'],roof:'flat',plinth:'concrete',plinthHeight:1.2,
    entryHalf:1.2,entryColours:{2:'lead',3:'lead'},pairedDoors:[2],
// Sides are counted from the street wall: 1 above the low roof of 6351, 5 on the south.
    shopCanopies:[[0,2,3,'concrete']],
    sides:{1:{ground:'---',rows:['-r-']},2:{ground:'-',rows:['-']},3:{ground:'-',rows:['-']},4:{ground:'-',rows:['-']},5:{ground:'--',rows:['-r']}},
    profile:{eaves:79.6,ridge:79.6,fullDepth:true}}};
}

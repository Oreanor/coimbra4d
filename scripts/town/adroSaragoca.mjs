// Local 2026 measurements. See dossiers/today/adro-de-baixo and
// dossiers/today/rua-de-saragoca. Never override an independent survey.
const plots=new Map([
  [5425, [0,[[-356,91.5],[-351.5,88.7],[-356,77.3],[-360.6,78.7]]]],
  [4577, [0,[[-351.5,88.7],[-344.6,83.7],[-349.6,75],[-356,77.3]]]],
  [5485, [0,[[-344.6,83.7],[-341,81.4],[-345.5,70.9],[-351.5,72.8]]]],
  [5996, [1,[[-345.5,70.9],[-341,81.4],[-336.9,80],[-341,69.1]]]],
  [2789, [0,[[-331.4,77.8],[-316.8,76.9],[-318.6,65.5],[-333.2,68.6]]]],
  [7270, [1,[[-338.2,114.7],[-340.5,110.6],[-346.5,112.4],[-344.2,117.4]]]],
  [7272, [2,[[-344.2,117.4],[-341.4,122],[-336,118.8],[-338.2,114.7]]]],
  [2909, [0,[[-45.9,-361],[-59.1,-361.9],[-54.1,-347.7],[-44.5,-349.5]]]],
  [3570, [0,[[-36.8,-360.5],[-45.9,-361],[-43.6,-345.9],[-35.9,-346.8],[-36.8,-354.1]]]],
  [2214, [1,[[-9,-351.4],[-9.4,-358.2],[-30,-360],[-28.6,-348.2]]]],
  [5395, [1,[[2.4,-352.7],[2,-357.3],[-9.4,-358.2],[-9,-351.4]]]],
]);

function measured(n,r) {
  const [a,b]=r,d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const x=(b[0]-a[0])/d,z=(b[1]-a[1])/d;
  const point=(s,t)=>[a[0]+x*s+z*t,a[1]+z*s-x*t];
  const p=(u,v,y)=>[x*u+z*v,z*u-x*v,y];
  const light=(s,t,w,h)=>({kind:'skylight',corner:point(s-w/2,t-h/2),
    across:[x*w,z*w],up:[z*h,-x*h]});
  const dormer=(s,t,w,h,y,gable)=>({dormer:true,tiled:true,gable,plane:[0,0,y],
    ring:[point(s+w/2,t),point(s+w/2,t+h),point(s-w/2,t+h),point(s-w/2,t)]});
  const stack=(s,t,w,h,y)=>({chimney:true,plane:[0,0,y],ring:[
    point(s-w/2,t-h/2),point(s+w/2,t-h/2),point(s+w/2,t+h/2),point(s-w/2,t+h/2)]});
  const profile=(eaves,ridge,slopes,caps,panels,adjoining)=>({
    fullDepth:true,eaves,ridge,measured:{outline:r,adjoining,
      roof:{slopes,groups:[slopes.map((_,i)=>i)],caps,panels}}});
  const back=top=>({edge:2,start:0,end:24,top});

  // Adro de Baixo, north side. The two small gables on 5425 and the broad
  // one on 5485 are distinct from the flush glazing on the intervening roof.
  if (n===5425) return {wall:'white',rows:['www','www','www'],ground:'ds',
    profile:profile(31.39,35.34,[[-.1684,-.55331,31.39925],[.13981,.45937,38.59654]],
      [{"ring":[[-352.513,89.099],[-352.959,87.632],[-354.507,88.103],[-354.06,89.57]],"plane":[0,0,33.3537],"dormer":true,"gable":0.4691,"tiled":true},
        dormer(1.43,.5,1.51,1.67,33.41,.46),stack(3.08,10.82,.72,.72,34.49)],
      [light(2.78,5.25,1.18,.79)])};
  if (n===4577) return {wall:'white',rows:['wwwww','wwwww','wwwww'],
    profile:profile(31.66,33.83,[[-.1826,-.2442,31.98],[.1624,.3232,36.08]],
      [],[light(3.25,4.31,.58,.67),light(2.5,7.2,.51,.62),light(7.66,7.17,.54,.67)])};
  if (n===5485) return {wall:'white',rows:['ww','ww','ww'],
    profile:profile(30.17,33.89,[p(0,.52,30.23),p(0,-.42,36.51)],
      [dormer(1.78,.26,3.2,3.16,32.46,.52),stack(.53,10.32,.82,.95,34.07)],
      [],back(30.5))};
  if (n===5996) return {wall:'white',rows:['ww','ww'],blindEdges:[1,2],
    profile:profile(27.5,30.22,[p(0,.31,28.46),p(.02,-.44,32.64)])};
  if (n===2789) return {wall:'yellow',rows:['wwwww','wwwww','wwwww'],blindEdges:[2],
    sides:{1:{ground:'dwwww',rows:['wwwww','wwwww','wwwww']}},
    profile:profile(37.99,40.97,[[.38965,-.07261,38.66745],[-.31963,.05677,42.7784]],
      [stack(.86,8.48,1.29,1.21,42.33)])};

  // South pair. The white house to the east has its own measured attic.
  if (n===7270) return {blindEdges:[2],profile:profile(31.47,33.35,
    [p(0,.295,31.81),p(.39,.016,31.84)])};
  if (n===7272) return {profile:profile(31.94,33.93,[p(-.024,.28,32.08)])};

  // Rua de Saragoça. Storeys are counted from the upper street.
  if (n===2909) return {profile:profile(69.71,72.4,
    [[-.0202,.356,70.04],[-.0433,-.3086,73.78]],
    [stack(2.65,5.85,.69,.79,75.08),stack(6.42,9.83,.8,.86,74.18),
      stack(8.61,9.22,.55,.63,72.61),stack(8.16,10.34,.66,.72,72.53)],
    [light(9.43,7.37,.78,.74)],back(58.33))};
  // 216 class 6 returns over the hip. The two long eaves are not parallel.
  if (n===3570) return {profile:profile(63.5,65.94,[
    [-.03369,.45196,63.5153],[-.47683,.04688,63.7708],
    [.5085,-.07052,68.3401],[-.0582,-.40324,69.5481]])};
  if (n===2214) return {profile:profile(60.43,63.53,
    [p(-.013,.48,60.9),p(.105,-.55,65.11)],
    [stack(11.46,.75,.49,.79,62.97),
      ...[2,7.28,13.13,18.86].map(s=>dormer(s,.33,1.61,2.52,62.32,.34))],
    [[2.26,6.32],[5.73,6.82],[11.42,8.33],[13.57,9.02],[16.74,9.49]].map(
      ([s,t])=>light(s,t,.45,.65)))};
  if (n===5395) return {roof:'flat',profile:profile(66.3,66.3,
    [[0,0,66.3]],[],[light(5.93,4.81,.81,.65)])};
}

export function adroSaragoca(lands) {
  for (const [n,[edge,expected]] of plots) {
    const o=lands[n],r=o?.ring;
    if (!r || o.cleared || o.front || o.seen || r.length!==expected.length ||
        !expected.every(([x,z],i)=>r[i][0]===x && r[i][1]===z)) continue;
    // Keep the low passage beside 3570 open to the corner of 5950.
    const ring=n===3570 ? [[-37.7,-360.5],...r.slice(1)] : r;
    const front=measured(n,[...ring.slice(edge),...ring.slice(0,edge)]);
    if (!front) continue;
    // At 3570 and 2214 the recorded totals include levels below the street.
    const floors=({5485:4,5996:3,3570:3,2214:2})[n] ?? o.floors;
    lands[n]={...o,ring,edge,floors,front:{from:2026,...front}};
  }
}

// Only the reverse faces of four shared walls in Beco dos Prazeres.
// Leave independent window surveys and all openings clear of the roof intact.
export function adroJoins(lots) {
  for (const [seed,neighbor,start,end,top] of [
    [746848057,409262452,[-351.5,72.8],[-345.5,70.9],32],
    [865276122,1155274655,[-339.2,74.6],[-336.9,80],30.22],
    [2069885017,1155274655,[-345.5,70.9],[-341,69.1],27.72],
    [926070876,1155274655,[-340.1,70.9],[-339.2,74.6],30.22],
  ]) {
    const h=lots.get(seed),other=lots.get(neighbor);
    if (!h || h.adjoining || h.front || h.streetWalls?.length || !other?.front?.profile?.measured ||
        JSON.stringify(h.outline?.slice(2,4))!==JSON.stringify([start,end])) continue;
    h.adjoining=[{edge:2,start:0,end:Math.hypot(end[0]-start[0],end[1]-start[1]),top}];
  }
}

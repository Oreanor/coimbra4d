// CMC 2021/24 + DGT LO-174361. No street observations inferred here.
// sites/coimbra-timeline/dossiers/today/rua-de-montarroio/README.md
import { travessaRoofs, travessaLights } from './travessaMontarroio.mjs';

const outlines = new Map([
  [6563, [[-160.4,-305.3],[-155.4,-304.9],[-154.9,-312.2],[-159.5,-312.2],[-159.9,-310.3],[-162.2,-310.8],[-162.7,-307.1],[-160.4,-306.7]]],
  [3019, [[-155.4,-307.1],[-142.1,-312.2],[-146.7,-325.4],[-150.4,-323.6],[-149.9,-321.7],[-154,-320.4]]],
  [3422, [[-142.1,-312.2],[-132.6,-315.3],[-137.6,-328.6],[-141.7,-327.2],[-140.8,-324.9],[-145.8,-323.1]]],
  [3508, [[-132.6,-315.3],[-123.9,-318.5],[-127.5,-329.9],[-130.3,-330.9],[-133.5,-329.9],[-133,-327.7],[-136.7,-326.7]]],
]);

// Metres along the row and back from the kerb, then absolute height.
const along = [.943,-.333], back = [-.333,-.943];
const point = (s,t) => [-163+s*along[0]+t*back[0], -304.7+s*along[1]+t*back[1]];
const stack = (s,top) => ({
  ring:[point(s-.43,7.04),point(s+.43,7.04),point(s+.43,8.06),point(s-.43,8.06)],
  plane:[0,0,top], chimney:true,
});

function roof(no, outline) {
  const [x,z] = outline[0];
  const plane = (axis,pitch,level) => [axis[0]*pitch,axis[1]*pitch,
    level+pitch*(axis[0]*(x+163)+axis[1]*(z+304.7))];
  if (no===6563) {
    // Small house below the party wall. A slightly higher rear strip.
    return {eaves:43.32,ridge:45.05,fullDepth:true,measured:{outline,
      adjoining:{edge:0,start:0,end:5.02,top:41.45},roof:{
      slopes:[plane(along,.25,43.68),plane(along,-.225,45.16),plane(back,.10,44.39),
        plane(back,.82,42.08),plane(back,-.13,45.58),plane(along,.65,41.73)],
      groups:[[0,1,2],[3,4,5]],
    }}};
  }
  if (no===3508) {
    // The light-coloured terrace is a full storey below the pitched roof.
    const cut = (a,b) => {
      const t = p => back[0]*(p[0]+163)+back[1]*(p[1]+304.7);
      const f = (2.1*(back[0]**2+back[1]**2)-t(a))/(t(b)-t(a));
      return a.map((v,i)=>v+f*(b[i]-v));
    };
    const inset = [cut(outline[0],outline.at(-1)),cut(outline[1],outline[2]),...outline.slice(2)];
    const origin = back[0]*(inset[0][0]+163)+back[1]*(inset[0][1]+304.7);
    const slope = (pitch,base) => [pitch*back[0],pitch*back[1],base+pitch*origin];
    return {eaves:54.44,ridge:56.44,fullDepth:true,
      measured:{outline:inset,roof:{slopes:[slope(.417,53.51),slope(-.42,59.39),slope(-.025,54.86)],
        groups:[[0,1],[0,2]],caps:[stack(36.4,57.08)]}},
      ledge:{level:51.43,line:[point(32,2.1),point(42,2.1)]}};
  }
  const first = no===3019, delta = first ? 0 : .79;
  // Shallow grey front strip, two main pitches and a short rear return.
  return {eaves:52.29+delta,ridge:54.91+delta,fullDepth:true,measured:{outline,
    ...(first ? {adjoining:{edge:5,start:8.05,end:13.39,top:45.1}} : {}),
    roof:{slopes:[plane(back,.073,52.4+delta),plane(back,.432,51.83+delta),
      plane(back,-.426,57.96+delta),plane(back,-.038,53.51+delta)],
      groups:[[0,2],[1,2],[1,3]],caps:[first ? stack(17.23,55.53) : stack(26.92,56.32)]},
  }};
}

export function montarroioRoofs(plots) {
  travessaRoofs(plots);
  bendProfiles(plots);
  const wedge=plots[7451];
  if (wedge && !wedge.front && !wedge.seen && !wedge.cleared &&
      JSON.stringify(wedge.ring)==='[[-165.9,-306.2],[-168.1,-302.1],[-155.4,-303.9],[-155.4,-304.9]]') {
    // The shallow lean-to meets the corner of 6563. Class 6, 38 interior returns.
    const [a,b,c,d]=wedge.ring, corner=outlines.get(6563)[0];
    const measured={outline:[b,c,d,corner,a],roof:{slopes:[[-.0432,-.25485,40.942]],groups:[[0]]}};
    plots[7451]={...wedge,ring:[a,b,c,d,corner],edge:1,
      front:{from:2026,blindSides:true,profile:{eaves:40.94,ridge:41.9,fullDepth:true,measured}}};
  }
  for (const [no,outline] of [...outlines,...middle,...upper,...yard,...courts,...opposite]) {
    const o=plots[no], edge=({6563:7,4477:4,3265:3,3949:2,3505:6,7023:2,8445:1,4674:2,411:5,7387:2,7715:2,7631:3,8442:2})[no] ?? 0;
    if (!o?.ring || o.cleared || o.front || o.seen || o.ring.length!==outline.length ||
        !outline.every(([x,z],i)=>{
          const p=o.ring[(edge+i)%outline.length];
          return x===p[0] && z===p[1];
        })) continue;
    if (opposite.has(no)) {
      plots[no]={...o,edge,front:{from:2026,profile:oppositeProfile(no,outline)}};
      continue;
    }
    if (courts.has(no)) {
      // The first rear bay needs room for the corner of 7715 up to 54.05 m.
      const rear = no===5005 ? {sides:{2:{span:[.095,.272],ground:'',rows:['','Q']}}} : {};
      plots[no]={...o,edge,front:{from:2026,...rear,profile:courtProfile(no,outline)}};
      continue;
    }
    if (yard.has(no)) {
      plots[no]={...o,edge,floors:no===4674 && !o.sure ? 1 : o.floors,
        front:{from:2026,profile:yardProfile(no,outline)}};
      continue;
    }
    if (upper.has(no)) {
      const replacement = no===3505 ? [[-61.8,-339.5],[-52.3,-342.7]]
        : no===7023 ? [[-52.4,-341.9],[-43.2,-343.7]] : null;
      const ring = o.ring.slice();
      if (replacement) ring.splice(edge,2,...replacement);
      const measured = [...ring.slice(edge),...ring.slice(0,edge)];
      plots[no]={...o,ring,edge,front:{from:2026,...upperFront(no,measured)}};
      continue;
    }
    const inset = no===3882 ? {roof:'eaves',setback:true,setbackDepth:2.1,ledgeHeight:.95}
      : no===3508 ? {roof:'eaves',setback:true,setbackDepth:2.1,ledgeHeight:1.04} : {};
    plots[no]={...o,edge,floors:no===6563 && !o.sure ? 2 : o.floors,
      front:{from:2026, ...inset, profile:middle.has(no) ? middleProfile(no,outline) : roof(no,outline)}};
  }
}

// Continuation uphill. Origins follow the unexpanded survey footprints so the
// three party walls on the straight flight have precisely shared endpoints.
const middle = new Map([
  [4477, [[-123.4,-317.2],[-113.9,-320.4],[-116.1,-328.1],[-122.1,-328.6],[-122.1,-327.7],[-124.4,-328.6]]],
  [3265, [[-113.9,-320.4],[-107,-322.6],[-110.2,-335],[-110.7,-339.5],[-118,-338.6],[-117.5,-333.6]]],
  [4100, [[-107.5,-324.5],[-98.4,-327.7],[-102,-337.7],[-110.2,-335]]],
  [3884, [[-98.4,-327.7],[-88.8,-331.3],[-92.4,-340.9],[-102,-337.7]]],
  [3882, [[-88.8,-331.3],[-79.2,-334.5],[-82.9,-344.5],[-92.4,-340.9]]],
]);

// Measure perpendicular to the individual frontage, not the whole uphill row.
function streetFrame([[x,z],[u,v]]) {
  const length=Math.hypot(u-x,v-z), c=(u-x)/length, s=(v-z)/length;
  return {
    at:(a,b)=>[x+c*a+s*b,z+s*a-c*b],
    depth:([px,pz])=>s*(px-x)-c*(pz-z),
  };
}

function terrace(outline) {
  const {depth}=streetFrame(outline);
  const cut=(a,b)=>a.map((v,k)=>v+(b[k]-v)*2.1/depth(b));
  return [cut(outline[0],outline[3]),cut(outline[1],outline[2]),...outline.slice(2)];
}

function middleProfile(no,outline) {
  const x = Math.cos(.34), z = -Math.sin(.34);
  const position = (s,t) => [-123.4+x*s+z*t,-317.2+z*s-x*t];
  const depth = p => (p[0]+123.4)*z-(p[1]+317.2)*x;
  const rectangle = (s,t,w,d) => [position(s,t),position(s+w,t),position(s+w,t+d),position(s,t+d)];
  const panel = (s,t,w=.91,d=1) => ({kind:'skylight',corner:position(s,t),across:[w*x,w*z],up:[z*d,-x*d]});
  const roof = {slopes:[],groups:[[0,1]]};
  const measured = {outline,roof};
  const base = (eaves,ridge) => ({eaves,ridge,fullDepth:true,measured});
  const plane = (slope,h) => [z*slope,-x*slope,h+slope*depth(measured.outline[0])];

  if (no===4477) {
    measured.adjoining={edge:4,start:0,end:2.48,top:49.9}; // 7387
    roof.slopes=[plane(.39,45.46),plane(-.34,48.76)];
    roof.caps=[{ring:rectangle(3.28,2.1,1.56,1.68),plane:[0,0,47.78],tiled:true}];
    return base(45.06,47.23);
  }
  if (no===3265) {
    roof.slopes=[plane(.405,53.79),plane(-.301,58.74)];
    roof.panels=[panel(12.12,1.47),panel(14.98,1.46),panel(15.96,14.18,.75,.81)];
    measured.adjoining={edge:5,start:5.54,end:13.69,top:47.8};
    return base(53.22,56.63);
  }

  const i = [4100,3884,3882].indexOf(no);
  const offset = [0,.87,1.66][i];
  const centre = [20.03,29.8,39.82][i];
  const cap = (s,t,w,d,top,chimney) => ({ring:rectangle(s,t,w,d),plane:[0,0,top+offset],chimney});
  roof.caps=[cap(centre-.42,8.52,.84,.97,58.74,true),
    cap(centre+3.99,9.17,1.04,.36,58.81,false)];
  if (no===3882) {
    measured.outline=terrace(outline);
    roof.slopes=[plane(.43,56.47),plane(-.45,63.65)];
    return {...base(58.14,59.98),ledge:{level:55.74,line:measured.outline.slice(0,2)}};
  }
  roof.slopes=[plane(i===0 ? .11 : .072,56.08+offset),plane(.432,54.74+offset),plane(-.45,61.93+offset)];
  roof.groups=[[0,2],[1,2]];
  return base(56.24+offset,58.26+offset);
}

// Upper row. The street edge of the two short plots retains the extension
// already present in the city cut. Replace only the roof above that footprint.
const upper = new Map([
  [3796, [[-79.2,-334.5],[-69.6,-338.1],[-73.3,-348.2],[-82.9,-344.5]]],
  [3949, [[-69.6,-338.1],[-62.3,-340.9],[-66.4,-353.2],[-74.2,-350]]],
  [3505, [[-62.3,-340.9],[-52.8,-344.1],[-56.9,-354.1],[-59.1,-353.2],[-59.1,-354.1],[-63.2,-352.7],[-64.6,-355.9],[-67.3,-355]]],
  [7023, [[-52.8,-344.1],[-43.6,-345.9],[-44.5,-349.5],[-54.1,-347.7]]],
]);

function upperFront(no,outline) {
  const x = Math.cos(.31), z = -Math.sin(.31);
  const position = (s,t) => [-78.9+x*s+z*t,-333.8+z*s-x*t];
  const depth = p => (p[0]+78.9)*z-(p[1]+333.8)*x;
  const rectangle = (s,t,w,d) => [position(s,t),position(s+w,t),position(s+w,t+d),position(s,t+d)];
  const panel = (s,t,w,d,kind='skylight') => ({kind,corner:position(s,t),across:[w*x,w*z],up:[z*d,-x*d]});
  const roof = {slopes:[],groups:[[0,1]]};
  const measured = {outline,roof};
  const base = (eaves,ridge) => ({eaves,ridge,fullDepth:true,measured});
  const plane = (pitch,h) => [z*pitch,-x*pitch,h+pitch*depth(measured.outline[0])];
  const cap = (s,t,w,d,y,chimney) => ({ring:rectangle(s,t,w,d),plane:[0,0,y],chimney});

  if (no===3796) {
    measured.outline=terrace(outline);
    roof.slopes=[plane(.435,57.56),plane(-.44,64.04)];
    roof.caps=[cap(1.98,7.92,.86,1,61.35,true),cap(5.99,8.82,1.08,.38,61.55,false)];
    return {roof:'eaves',setback:true,setbackDepth:2.1,ledgeHeight:.97,
      profile:{...base(58.96,60.78),ledge:{level:56.73,line:measured.outline.slice(0,2)}}};
  }
  if (no===3949) {
    roof.slopes=[plane(.102,60.5),plane(.455,59.72),plane(-.42,67.07)];
    roof.groups=[[0,2],[1,2]];
    roof.panels=[panel(12.37,5.08,1.01,1.15),panel(14.55,7.77,1.48,.46,'solar'),
      panel(14.55,8.44,1.48,.46,'solar')];
    roof.caps=[cap(10.43,5.87,.76,.82,65.93,true),cap(10.02,10.32,.82,.96,64,true)];
    return {profile:base(60.49,63.54)};
  }
  if (no===3505) {
    // The red roof in DGT 2025 postdates the July 2024 construction site.
    // Approximate pitches. The slot on the street slope remains visible.
    roof.slopes=[plane(.345,55.76),plane(-.34,60.47),plane(-.01,55.85)];
    roof.groups=[[0,1],[0,2]];
    roof.panels=[panel(22.13,4.23,.86,.91)];
    return {profile:base(55.68,58.13)};
  }
  // No. 7023 abuts house-538619500 over the full back edge.
  roof.slopes=[[0,0,58.32]];
  roof.groups=[[0]];
  const {at}=streetFrame(outline);
  roof.caps=[{ring:[at(.32,1.4),at(8.1,1.4),at(8.1,2.24),at(.32,2.24)],plane:[0,0,61.2]}];
  return {blindEdges:[2],roof:'flat',profile:base(58.32,58.32)};
}

// The measured step between 4466 and 3637 is west of the cadastral line.
// Retain the six repeated-fit dormers in world space and keep the short
// return over 8445. Only the lower pair of planes changes local origin.
function bendProfiles(plots) {
  const low=plots[4466], high=plots[3637];
  if ([low,high].some(o=>!o || o.front || o.seen || o.cleared) ||
      JSON.stringify(low.ring)!=='[[7.9,-344.1],[-0.8,-342.7],[-1.7,-334],[7.4,-333.1]]' ||
      JSON.stringify(high.ring)!=='[[17.5,-345.4],[7.9,-344.1],[7.4,-333.1],[19.3,-335]]') return;
  const a=[7.2,-344.7], b=[6.6,-333.2];
  const dormer=(top,gable,ring)=>({plane:[0,0,top],gable,ring,dormer:true,tiled:true});
  const add=(no,ring,eaves,ridge,roof)=>{
    const adjoining={edge:2,start:no===4466 ? 2.31 : 0,end:no===4466 ? 8.34 : .81,top:51.14,below:true};
    const measured={outline:ring,roof:{...roof,groups:[[0,1]]},adjoining};
    plots[no]={...plots[no],ring,edge:0,front:{from:2026,profile:{eaves,ridge,fullDepth:true,measured}}};
  };
  add(4466,[a,[-.9,-343.4],low.ring[2],b],56.34,59.46,{
    slopes:[[.0425,.4575,56.36025],[-.0125,-.5323,63.04427]],
    panels:rearLights(),
    caps:[
      dormer(58.1205,.3995,[[.052,-342.016],[.179,-340.648],[1.872,-340.806],[1.745,-342.174]]),
      dormer(58.1281,.3995,[[3.718,-342.558],[3.865,-340.974],[5.558,-341.131],[5.411,-342.715]]),
    ],
  });
  add(3637,[high.ring[0],a,b,...high.ring.slice(2)],58.45,62.03,{
    slopes:[[-.1107,-.5888,65.26],[.0868,.5924,58.52]],
    caps:[
      dormer(60.6814,.3465,[[16.508,-334.819],[16.096,-337.012],[14.72,-336.753],[15.132,-334.56]]),
      dormer(60.7579,.3465,[[10.535,-333.848],[10.126,-336.019],[8.75,-335.761],[9.159,-333.59]]),
      dormer(60.7208,.3337,[[9.061,-343.644],[9.47,-340.854],[10.954,-341.072],[10.545,-343.861]]),
      dormer(60.6634,.3337,[[14.206,-344.397],[14.601,-341.703],[16.085,-341.921],[15.69,-344.615]]),
    ],
  });
}

function bendLight(s,t,w,d) {
  const x = Math.cos(2.99), z = Math.sin(2.99);
  return {kind:'skylight',corner:[17.5+x*s+z*t,-345.4+z*s-x*t],across:[w*x,w*z],up:[z*d,-x*d]};
}
const rearLights=()=>[bendLight(14.64,7.99,.64,.98),bendLight(16,7.91,.64,.98)];

// Older snapshots have a street line adjusted by plots.mjs.
// Preserve the six fitted dormers at 3637 and 4466, including the rear pair.
// Only add the four glazed lights and the cross-pitch visible on 5179.
export function montarroioLights(houses) {
  travessaLights(houses);
  const x = Math.cos(2.99), z = Math.sin(2.99);
  for (const h of houses) {
    if (h.seed!==697821159 && h.seed!==423154749) continue;
    if (!h.lidar || h.courts || h.front || h.streetWalls || h.lidar.parts || h.lidar.compound?.panels?.length) continue;
    const second = h.seed===697821159;
    const ring = second ? [[7.8,-344.8],[-0.9,-343.4],[-1.7,-334],[7.4,-333.1]] : [[-0.8,-342.9],[-10.3,-341.1],[-11.3,-335],[-1.7,-334]];
    if (!h.outline || h.outline.length!==ring.length ||
        !h.outline.every(([a,b],i)=>a===ring[i][0] && b===ring[i][1])) continue;
    if (second) {
      const roof = h.lidar.compound;
      if (roof?.caps?.length===2 && roof.caps.every(c=>c.dormer)) {
        h.lidar.compound={...roof,panels:rearLights()};
      }
    } else if (!h.lidar.planes && !h.lidar.compound && h.lidar.eaves===57.7 && h.lidar.ridge===59.6) {
      const [a,b] = ring[0];
      const side = x*(a-17.5)+z*(b+345.4), back = z*(a-17.5)-x*(b+345.4);
      const pitch = (k,y) => [z*k,-x*k,y+k*back];
      const cross = (k,y) => [x*k,z*k,y+k*side];
      // Three guessed storeys do not fit the 7 m between the entrance and
      // these eaves. Like no. 4466 beside it, two stand above the basement.
      if (h.floors===3) { h.lidar.previous=3; h.floors=2; }
      h.lidar = {...h.lidar,eaves:57.01,ridge:59.55,compound:{
        slopes:[pitch(.49,57.16),pitch(-.51,61.78),cross(.42,50.55),cross(-.42,68.54)],
        groups:[[0,1],[0,2,3]], panels:[bendLight(21.57,1.34,.83,.97),bendLight(25.47,5.88,.9,.95)],
      }};
    }
  }
}

// Lower yard, LO-175361. s increases westwards, t towards the lower court.
// Fit each pitch separately so the joint between the two halls stays visible.
const yard = new Map([
  [1623, [[-0.3,-317.2],[20.2,-315.8],[21.1,-327.2],[0.6,-328.6]]],
  [8445, [[0.6,-332.2],[7.4,-331.3],[7.4,-333.1],[0.6,-334]]],
  [4674, [[0.6,-329.5],[-11.3,-330.4],[-11.7,-323.6],[0.1,-322.6]]],
  [411, [[-27.7,-331.8],[-60.5,-329.9],[-60.1,-319.5],[-36.3,-319.9],[-36.3,-319],[-14.9,-318.5],[-14.9,-330.4]]],
]);

function yardProfile(no,outline) {
  const part=(ring,edges,eaves,ridge,slopes,finish) => {
    const [x,z]=ring[0];
    const planes=slopes.map(([a,b,c])=>[-a,b,c+a*(21-x)+b*(332+z)]);
    return {ring,edges,eaves,ridge,planes,finish};
  };
  const volumes=(eaves,ridge,...parts)=>({fullDepth:true,eaves,ridge,parts});
  if (no===1623) return volumes(44.6,46.8,
    part(outline,[0,1,-1,-1],44.6,46.8,[[.019,.295,43.776],[-.021,-.325,49.957]],'white'));
  if (no===8445) return volumes(51.14,51.14,
    // Trim the last corner to the surveyed rear wall of 4466.
    part([...outline.slice(0,3),[6.6,-333.2],[.6,-334+.8*2.3/8.3]],[0,1,-1,-1,3],51.14,51.14,[[0,0,51.14]],'gravel'));
  if (no===4674) {
    // The lower lean-to continues the light roof of 1623 down the court.
    const [a,b,c,d]=outline;
    return volumes(50.45,50.45,
      part([a,b,c,d],[0,1,-1,-1],50.45,50.45,[[0,0,50.45]],'gravel'),
      part([d,c,[-11.7,-317.2],[-.3,-317.2]],[-1,1,2,-1],44.9,45.75,[[-.009,-.125,47.082]],'white'));
  }
  const [a,b,c,d,e,f,g]=outline;
  const join=[d[0],a[1]+(b[1]-a[1])*(d[0]-a[0])/(b[0]-a[0])];
  // Uphill retaining wall. The two lower roofs sit below street level.
  const end=[-60.1,-316.85],step=[-36.3,-316.55],tail=[-14.9,-316.1];
  return volumes(45.44,49.62,
    part([a,join,e,f,g],[-1,-1,-1,5,-1],45.44,49.22,[[.02,.535,44.377],[-.018,-.531,53.738]]),
    part([join,b,c,d],[-1,1,-1,-1],45.93,49.62,[[-.032,.603,47.389],[.017,-.576,52.424]]),
    part([e,step,tail,f],[-1,4,5,-1],43.4,43.55,[[-.005,0,43.72]],'white'),
    part([d,c,end,step],[-1,1,2,-1],43.28,43.28,[[0,0,43.28]],'white'));
}

// Rear courts between 3508 and 3265. Measurements use the LO-174361 tile.
const courts = new Map([
  [5005, [[-132.6,-336.3],[-122.5,-335.9],[-122.1,-343.2],[-132.1,-343.6]]],
  [7387, [[-127.5,-334],[-128.9,-330.4],[-122.1,-327.7],[-120.7,-331.8]]],
  [7715, [[-118.4,-340.4],[-118.9,-346.4],[-123,-346.4],[-123,-343.2],[-122.1,-343.2],[-122.5,-340.4]]],
  [7631, [[-105.7,-344.1],[-112.5,-344.1],[-112,-339.5],[-107.5,-339.5],[-107.9,-341.8],[-105.7,-341.8]]],
]);

function courtProfile(no,outline) {
  const [x,z]=outline[0];
  const slope=(a,b,c)=>[a,-b,c+a*(134+x)-b*(326+z)];
  const measured=(eaves,ridge,slopes,caps)=>({
    fullDepth:true,eaves,ridge,measured:{outline,roof:{slopes,groups:[slopes.map((_,i)=>i)],caps}},
  });
  if (no===5005) {
    // Preserve the two measured planes. One stack stands at the party line.
    const stack=(x,z,w,d,y)=>({chimney:true,plane:[0,0,y],ring:[[x,z],[x+w,z],[x+w,z-d],[x,z-d]]});
    const p=measured(55.68,57.64,[[-.0213,.4699,59.15],[.0265,-.4647,56.08]],
      [stack(-132.43,-337.39,.42,.71,57.72),stack(-130.21,-336.41,.56,.77,57.52)]);
    p.measured.adjoining={edge:1,start:4.5,end:7.32,top:54.4};
    return p;
  }
  if (no===7387) return measured(49.02,50.43,[
    slope(.12,.34,47.55),slope(-.135,-.38,53.42),slope(-.43,.14,54.09),slope(.43,-.14,47.71),
  ]);
  if (no===7715) {
    // Follow 5005 to the exact end of the party wall. A second party wall
    // runs along the north boundary with house-515938749.
    const ring=[...outline.slice(0,5),[-122.5+.4*4.5/7.3,-340.4]];
    return {fullDepth:true,eaves:54.05,ridge:54.43,parts:[
      {ring,edges:[0,-1,2,-1,-1,5],eaves:54.05,ridge:54.43,planes:[[.08,0,54.43]],finish:'gravel'},
    ]};
  }
  // The garden shed has two short tiled pitches. Set the base down the
  // slope so a full storey fits below the eaves on the lower side.
  return {fullDepth:true,eaves:52.21,ridge:53.4,parts:[
    {ring:outline,edges:[-1,1,2,3,4,5],eaves:52.21,ridge:53.4,
      planes:[slope(.3,0,45.84),slope(-.35,0,62.12)]},
  ]};
}

// Across the street from 4477. Short roofs visible above the garden wall.
const opposite = new Map([
  [8442, [[-107,-314.4],[-111.1,-313.1],[-110.2,-310.3],[-106.1,-311.7]]],
  [7311, [[-112.5,-314.9],[-117.5,-313.1],[-116.1,-307.6],[-111.1,-308.5]]],
]);

function oppositeProfile(no,outline) {
  // Retain the clearance to the rear range of Enfermaria left by trimmed().
  const ring=no===7311 ? [...outline.slice(0,2),[-116.2,-308.2],[-111.3,-309.2]] : outline;
  const [x,z]=ring[0];
  const slope=(a,b,c)=>[-a,b,c-a*(x+102)+b*(z+318)];
  const planes=no===7311 ? [slope(.474,.095,35.896),slope(-.529,-.12,50.581)]
    : [slope(.066,-.217,42.487)];
  const [eaves,ridge]=no===7311 ? [41.13,42.85] : [41.35,42.1];
  return {eaves,ridge,fullDepth:true,parts:[{ring,edges:[-1,1,2,3],eaves,ridge,planes}]};
}

import type { CompoundRoof, House, HouseFront, P, RoofPlane } from './city.ts';
import { roofHeight } from './roofPlanes.ts';
import { inset, light, plan, turned } from './surveyKit.ts';

// Avenida Fernão de Magalhães, 2026. CMC 2021/24 and the DGT laser of 2024. See dossiers/today/magalhaes-norte.
// Every plane is written as height at the first corner, rise per metre into the plot, rise per metre along the front.
type Caps=NonNullable<CompoundRoof['caps']>;
type Tier=NonNullable<HouseFront['tiers']>[number];
const level=(y:number):RoofPlane=>[0,0,y];
const zeros=(h:House)=>h.outline!.map(()=>0);

/** How far the lowest point of the roof over each wall lies below the eaves. The wall has to end there. */
function dips(outline:P[],roof:CompoundRoof,eaves:number):Record<number,number> {
  return Object.fromEntries(outline.flatMap(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length];
    const low=Math.min(...Array.from({length:41},(_,k)=>roofHeight(roof.slopes,outline[0],[x+(u-x)*k/40,z+(v-z)*k/40],roof.groups)));
    return low<eaves-.005 ? [[i,eaves-low+.01]] : [];
  }));
}
/** The same for every storey that carries a measured roof of its own. */
function settle(h:House):House {
  const front=h.front,weights=front?.storeyWeights;
  if (!front?.tiers || !front.profile || !weights) return h;
  const whole=weights.reduce((s,v)=>s+v,0),rise=front.profile.eaves-h.floor;
  return {...h,front:{...front,tiers:front.tiers.map((t,j,all)=>{
    if (!t.measured) return t;
    const end=all[j+1]?.first ?? weights.length;
    return {...t,drops:dips(t.measured.outline,t.measured.roof,h.floor+rise*weights.slice(0,end).reduce((s,v)=>s+v,0)/whole)};
  })}};
}

/** House with no recorded front. */
function bare(h:House,eaves:number,ridge:number,compound:CompoundRoof):House {
  const {planes:_,...old}=h.lidar ?? {eaves,ridge};
  return {...h,lidar:{...old,eaves,ridge,compound}};
}
/** Contact of a wall with the neighbours, in metres along it. Openings behind them are left out. */
const meets=(h:House,...touch:NonNullable<House['adjoining']>):House=>({...h,adjoining:[...h.adjoining ?? [],...touch]});
/** A recorded front of plain storeys under one measured roof. */
function under(h:House,front:HouseFront,eaves:number,ridge:number,roof:CompoundRoof,more:Partial<HouseFront>={}):House {
  const drops=dips(h.outline!,roof,eaves);
  // Behind a slate band it is the band that ends lower. The wall under it keeps its height.
  const ends=more.mansard ? {mansard:{...more.mansard,drops}} : {eavesDrop:drops};
  return {...h,front:{...front,profile:{eaves,ridge,measured:{outline:h.outline!,roof}},...more,...ends}};
}

export const magalhaesPlot=(h:House):House=>{ const roofed=survey(h); return roofed===h ? h : settle(roofed); };

function survey(h:House):House {
  const ring=h.outline,front=h.front;
  if (!ring || h.courts || h.lidar?.compound || h.lidar?.parts || front?.profile?.measured) return h;
  const f=plan(ring),{at,pitch}=f;
  /** Corners of a storey in metres along the front and into the plot, with the wall each one starts. */
  const slab=(rows:[number,number,number][])=>({plan:rows,ring:rows.map(([s,d])=>at(s,d))});
  /** Cuts a sheet off past a line across the plot (d) or along the front (s), y being its height at the line. */
  const tillD=(d:number,y:number)=>pitch(y+8*d,-8),fromD=(d:number,y:number)=>pitch(y-8*d,8);
  const tillS=(s:number,y:number)=>pitch(y+8*s,0,-8),fromS=(s:number,y:number)=>pitch(y-8*s,0,8);
  const lights=(rows:number[][])=>rows.map(([s,d,wide,long])=>light(...at(s,d),f,wide,long));
  switch (h.seed) {
    // №1562 and №7060. Windows of the party walls that a neighbour covers.
    case 953896619: return meets(h,{edge:2,start:0,end:Math.hypot(ring[3%ring.length][0]-ring[2][0],ring[3%ring.length][1]-ring[2][1]),top:29.4});
    case 554460793: return meets(h,{edge:2,start:6.6,end:9.87,top:31.2});
    // №4714. A flat white roof between two taller neighbours.
    case 368655620: return bare(h,33,33,{finish:'white',slopes:[level(33)],groups:[[0]]});
    // №1110. Three white sheds, each climbing north-east, and the higher flat strip that goes on over №4714.
    case 1164649029: {
      const g=plan(ring,1),cut=(d:number,y:number)=>g.pitch(y+6*d,-6);
      return bare(h,27.4,29.2,{finish:'white',slopes:[g.pitch(27.5,.366),g.pitch(25.5,.367),g.pitch(23.75,.35),cut(4.35,29.1),cut(9.35,28.9)],groups:[[0,3],[1,4],[2]],
        caps:[{ring:turned([g.at(.02,12.7),g.at(g.l-.55,12.7),ring[3],ring[0]]),plane:level(32.85),finish:'white'}]});
    }
    // №6073. A low flat roof. The narrow block of №2696 stands on its western corner.
    case 493510210: {
      if (!front) return h;
      const g=plan(ring,2);
      return under(h,front,25.7,25.7,{slopes:[level(25.7)],groups:[[0]],caps:[{ring:g.box(-3,-.05,.3,3.85),plane:level(34.8),finish:'slate'}]});
    }
    // №1436. A terrace at 47.6 m and the red metal roof of the top flat, which stands square to the side street.
    case 2136403739: {
      if (!front || front.tiers?.length!==3) return h;
      const top=slab([[5.5,3.6,0],[10.1,2.5,-1],[10.9,5.2,-1],[12.4,5,1],[14.6,15.3,2],[8,16.7,-1],[6.7,13.2,-1],[5.6,13.5,3],[4,6.8,-1],[5.8,6.1,-1]]);
      return {...h,front:{...front,roofFinish:'red',storeyWeights:[4.1,3.4,3.17,3.17,3.17,3.17,3.17,3.18,5.6],profile:{eaves:53.2,ridge:55.1},
        tiers:[front.tiers[0],front.tiers[1],{first:8,inset:zeros(h),plan:top.plan,wall:front.tiers[2].wall,measured:{outline:top.ring,roof:{
          slopes:[pitch(52.47,-.087,.382,top.ring[0]),pitch(58.28,.081,-.425,top.ring[0]),pitch(52.68,.47,-.077,top.ring[0]),pitch(59.7,-.45,.07,top.ring[0])],groups:[[0,1,2,3]]}}}]}};
    }
    // №303. The rear slope falls a metre lower than the street one.
    case 1580304225:
      if (!front) return h;
      return under(h,front,37.07,39.95,{slopes:[pitch(37.07,.546),pitch(42.99,-.536)],groups:[[0,1]]},
        {storeyWeights:[4.93,3.7,3.7,3.54]});
    // №906. A terrace on the avenue at 38.2 m, slate sheets to the street and white ones behind, a low strip at the back.
    case 374718254: {
      if (!front || front.tiers?.length!==2) return h;
      const by=[2.95,0,1.6,0],outline=inset(ring,by),o=outline[0];
      const slope=pitch(38.08,.93,0,o),rear=pitch(47.87,-.427,.007,o);
      return {...h,front:{...front,roofFinish:'slate',storeyWeights:[3.4,2.1,2.89,2.89,2.89,2.88,2.65],profile:{eaves:40.88,ridge:44.8},
        tiers:[front.tiers[0],{first:3,inset:[0,0,1.6,0]},{...front.tiers[1],inset:by,measured:{outline,roof:{finish:'slate',slopes:[slope,rear],groups:[[0,1]],
          caps:[{ring:turned([at(.15,7.25),at(f.l-1.5,7.25),at(f.l-3.05,15.95),at(.25,15.1)]),plane:[rear[0],rear[1],rear[2]+.05],finish:'white'}],
          panels:[[-588.48,-241.87],[-587.79,-240.16],[-586.78,-237.44],[-584.38,-231.63],[-583.68,-229.87],[-582.35,-226.56]].map(([x,z])=>light(x,z,f,.9,.8))}}}]}};
    }
    // №229. Grey sheds along the yard, a tiled roof behind them, and the raised hall on the other side of it.
    case 1538660217: {
      if (!front || front.tiers?.length!==2) return h;
      const hall=slab([[20.4,6.64,0],[61.94,6.64,-1],[61.94,11.67,-1],[20.4,11.41,-1]]),o=hall.ring[0];
      const past=(s:number,o:P=ring[0])=>pitch(24-6*s,0,6,o),before=(s:number)=>pitch(24+6*s,0,-6);
      return {...h,front:{...front,storeyWeights:[2.26,4.6],profile:{eaves:26.6,ridge:29.35},tiers:[
        {first:0,inset:zeros(h),measured:{outline:ring,roof:{finish:'slate',slopes:[pitch(22.02,.204,.003),before(28.9),pitch(22.73,.181,-.004),past(28.5),pitch(19.21,.592,.028),pitch(28.69,-.402,-.002),before(20.5),pitch(23.75,0,.5)],
          groups:[[0,1],[2,3],[4,5,6,7]],caps:[{ring:f.box(63.4,67.2,1.8,6.2),plane:level(25.9),finish:'slate'}]}}},
        {first:1,inset:zeros(h),plan:hall.plan,measured:{outline:hall.ring,roof:{slopes:[pitch(23.86,.389,.013,o),pitch(26.4,.258,-.006,o),past(32.2,o)],groups:[[0],[1,2]]}}}]}};
    }
    // №406. Two wings round a yard open to the first floor, the top storey on the wider one, white blocks for the stairs.
    case 2002541385: {
      if (!front || front.tiers?.length!==3) return h;
      const yard:[number,number,number][]=[[14.6,19.6,-1],[14.6,8.3,-1],[8.4,8.3,-1],[8.4,12.2,-1],[4.6,12.2,-1],[4.6,7.05,-1],[-.15,7.05,6]];
      const low=slab([[0,0,0],[25.95,0,1],[27.15,.5,2],[28.85,2.2,3],[29.55,4,4],[25.518,24.6,5],...yard]);
      const mid=slab([[0,0,0],[18.1,0,-1],[18.25,3,1],[21,3.37,2],[23.74,4.2,3],[26,5.63,-1],[27.58,8.35,4],[25.518,24.6,5],...yard]);
      const top=slab([[14.8,7.2,0],[18.4,6.4,-1],[19.4,4.4,-1],[22,4.6,-1],[23.8,4.6,-1],[25.8,5.8,-1],[27.2,9,4],[25.4,24.4,5],[14.8,19.5,-1]]);
      return {...h,front:{...front,storeyWeights:[4.13,3.36,3.36,3.4,2.3],profile:{eaves:37.75,ridge:37.75},tiers:[front.tiers[0],
        {first:1,inset:zeros(h),plan:low.plan},
        {first:3,inset:zeros(h),plan:mid.plan,measured:{outline:mid.ring,roof:{slopes:[pitch(35.3,.15,0,mid.ring[0]),pitch(36.23,-.15,0,mid.ring[0]),pitch(35.6+8*14.8,0,-8,mid.ring[0]),level(35)],groups:[[0,1,2],[3]],caps:[{ring:f.box(4.7,8.3,1.9,12.1),plane:level(37.85),finish:'white'}]}}},
        {first:4,inset:zeros(h),plan:top.plan,measured:{outline:top.ring,roof:{slopes:[pitch(35.75,0,.1,top.ring[0]),pitch(40.05,0,-.1,top.ring[0])],groups:[[0,1]],caps:[{ring:f.box(15,18.9,7.4,12.1),plane:level(40.35),finish:'white'},{ring:f.box(19,22.6,5,8.9),plane:pitch(37.2,.2,.03,top.ring[0]),finish:'white'}]}}}]} as HouseFront};
    }
    // №3537. A steep slate band with the dormers stands behind the balustrade, a low hipped roof of tiles above it.
    case 961513349:
      if (!front?.mansard) return h;
      return under(h,front,35.95,38.1,{finish:'tile',slopes:[pitch(35.56,.375,.029),pitch(35.57,.009,.368),pitch(40.98,.005,-.442)],groups:[[0,1,2]]},
        {mansard:{...front.mansard,skirt:2.2}});
    // №1255. The tiled roof of the corner house, with a second ridge along the bevel, above its slate band.
    case 1802116408: {
      if (!front?.mansard) return h;
      const side=pitch(41.12,-.039,-.518);
      return under(h,front,30,32.5,{finish:'tile',slopes:[pitch(29.84,.592,-.027),pitch(35.45,-.596,.013),side,pitch(25.36,.036,.434),level(27.9)],groups:[[0,1,2],[0,2,3],[4]]},
        {mansard:{...front.mansard,skirt:2.2}});
    }
    // №1467. Four slopes round a short ridge that runs away from the lane, with sheets of glass let into the tiles.
    case 306727717:
      if (!front) return h;
      return under(h,front,34.1,37.7,{finish:'tile',slopes:[pitch(33.95,.557,.03),pitch(33.66,.026,.606),pitch(41.58,.028,-.648),pitch(46,-.58)],groups:[[0,1,2,3]],
        panels:[[-495.41,-95.93,4.2,2.2],[-493.69,-89.23,2,3],[-489.87,-88.53,1.7,1.6],[-487.27,-90.12,1.7,1.6]].map(([x,z,wide,long])=>light(x,z,f,wide,long))});
    // №3495. The roof starts a metre behind the parapet, its eastern half a little higher.
    case 991955372: {
      if (!front || front.tiers?.length!==2) return h;
      const by=[1.1,0,0,0],outline=inset(ring,by),o=outline[0];
      return {...h,front:{...front,storeyWeights:[3.68,2.99,2.91,2.91,2.91,2.91,2.91,2.85],profile:{eaves:45.15,ridge:48.2},
        tiers:[front.tiers[0],{...front.tiers[1],inset:by,measured:{outline,roof:{finish:'tile',
          slopes:[pitch(44.77,.366,.011,o),pitch(50.09,-.355,-.005,o),pitch(45.18,.392,.049,o),pitch(54.25,-.739,-.041,o),pitch(46-6*4.3,0,6,o)],groups:[[0,1],[2,3,4]]}}}]}};
    }
    // №3375. The same roof line, closed on the east by a white wall that stands above the tiles.
    case 1334465630: {
      if (!front || front.tiers?.length!==2) return h;
      const by=[1.1,0,0,0],outline=inset(ring,by),o=outline[0];
      return {...h,front:{...front,storeyWeights:[3.83,3,3,3,3,3,3,2.23],profile:{eaves:45.1,ridge:47.6},
        tiers:[front.tiers[0],{...front.tiers[1],inset:by,measured:{outline,roof:{finish:'tile',slopes:[pitch(44.66,.423,-.002,o),pitch(50.37,-.39,.012,o)],groups:[[0,1]],
          caps:[{ring:turned([at(8.55,1.15),at(9.1,1.15),at(8.64,13.8),at(8.12,13.8)]),plane:level(48.7),finish:'white'}]}}}]}};
    }
    // №7381 and №6923. Two narrow houses with one slope each. A red metal lid covers the front of №6923.
    case 1459249517:
      if (!front) return h;
      return under(h,front,29.45,31.5,{finish:'tile',slopes:[pitch(29.44,.221,.082)],groups:[[0]]},{dormerSpan:undefined,dormerFinish:undefined});
    case 1606564914:
      if (!front) return h;
      return under(h,front,28.2,30.4,{finish:'tile',slopes:[pitch(28.2,.24)],groups:[[0]],caps:[{ring:f.box(.75,3.5,.6,6),plane:level(29.72),finish:'red'}]});
    // №576. A long shed of white sheets between a flat front pavilion and a low back room.
    case 963892113: {
      if (!front) return h;
      const till=(d:number,y:number)=>pitch(y+6*d,-6),from=(d:number,y:number)=>pitch(y-6*d,6);
      return under(h,front,24.4,26.5,{finish:'white',slopes:[pitch(26.18,.007,.306),pitch(26.96,-.008,-.3),from(6.98,23),till(39.2,23),pitch(24.68,-.003,-.035),till(7.2,24),level(23.7)],
        groups:[[0,1,2,3],[4,5],[6]]},{frontParapet:undefined});
    }
    // №208. Tiled ranges round the yard, the raised middle, and the low flat rooms behind it.
    case 1076049504: {
      if (!front || front.tiers?.length!==2 || (front.tiers[0].caps?.length ?? 0)<5) return h;
      const till=(s:number,y:number)=>pitch(y+6*s,0,-6),from=(s:number,y:number)=>pitch(y-6*s,0,6);
      return {...h,front:{...front,storeyWeights:[5.86,3.65],profile:{eaves:29.05,ridge:30.7},tiers:[
        {...front.tiers[0],caps:front.tiers[0].caps!.slice(3),measured:{outline:ring,roof:{finish:'tile',slopes:[
          pitch(25.4,.448),pitch(29.43,-.442),pitch(25.57,-.007,.43),pitch(28.9,0,-.43),pitch(31,-.44),
          pitch(46.46,-.008,-.429),pitch(15.3,0,.27),pitch(25+6*12.6,-6),pitch(8.81,-.001,.397),pitch(44.93,-.005,-.439),
          pitch(25.31,-.055,-.002),till(19.9,24),level(25.6),level(24.4),from(19.7,24),till(28,25),till(29.8,24)],
          groups:[[0,1,2,5],[0,2,3,4],[0,5,6,7],[0,8,9],[10,11],[12,14,15],[13,14,16]]}}},
        front.tiers[1]]}};
    }
    // №1231. Dark felt a metre behind the parapet and a pale block for the stairs.
    case 757169352: {
      if (!front || front.tiers?.length!==2) return h;
      const by=[1.3,0,0,0],outline=inset(ring,by);
      return {...h,front:{...front,roofSteps:undefined,storeyWeights:[4.2,2.7,3.26,3.26,3.26,3.26,3.26,3.05],profile:{eaves:47.35,ridge:47.35},
        tiers:[front.tiers[0],{...front.tiers[1],inset:by,measured:{outline,roof:{finish:'slate',slopes:[level(47.35)],groups:[[0]],
          caps:[{ring:turned([at(1.15,4.3),at(8.3,4.3),at(8.3,10.3),at(2.4,10.3)]),plane:level(50.15)}]}}}]}};
    }
    // №5468. The tiles run on over the wedge behind the front range.
    case 1740827447: {
      if (!front || front.tiers?.length!==1) return h;
      return {...h,front:{...front,tiers:[{...front.tiers[0],caps:front.tiers[0].caps?.map(c=>({...c,rise:.75,box:[1.4,.09,7.88,4.52] as [number,number,number,number]})),measured:{outline:ring,roof:{finish:'tile',
        slopes:[pitch(22.7,0,.001),pitch(26.6,-.38),fromD(4.58,22.7),fromS(1.43,22.7)],groups:[[0],[1,2,3]],
        // Solar panels: two rows of four on the tiles, three rows of two on the sheet roof of the corner.
        caps:[{ring:[[-483.5,-60.1],[-479.55,-60.6],[-479.9,-63.45],[-483.85,-62.95]],plane:pitch(24.13,.43),finish:'tile',
          panels:[0,1].map(k=>({kind:'solar' as const,corner:[-483.45-.175*k,-60.15-1.4*k] as P,across:[3.85,-.49] as P,up:[-.17,-1.36] as P,count:4}))}],
        panels:[0,1,2].map(k=>({kind:'solar' as const,corner:[-488.05-.27*k,-60.7-.8*k] as P,across:[2.75,-.9] as P,up:[-.26,-.77] as P,count:2}))}}}]}};
    }
    // №1362. A narrow roof over the point of the plot, a flat strip along the avenue, and a raised block between them.
    case 36256362:
      if (!front) return h;
      return under(h,front,38.45,41.4,{finish:'tile',slopes:[pitch(38.45,.31),pitch(40.9,-.16),tillS(15.3,38),pitch(38.6,.13),pitch(43.97,-.373),fromD(6,39.3),fromS(15.3,39)],
        groups:[[0,1,2],[3,4,6],[4,5,6]],
        // A white strip runs along the parapet up to the raised block.
        caps:[{ring:f.box(15.3,19.55,4.2,8.9),plane:level(41.3),finish:'red'},{ring:f.box(1,15,.7,2.2),plane:pitch(38.49,.31),finish:'white'}]});
    // №1999. Three slopes behind the street front and a short wing at the right-hand end.
    case 92926456:
      if (!front) return h;
      return under(h,front,31.4,33.8,{finish:'tile',slopes:[pitch(31.55,.472,-.02),pitch(31,.26,.4),pitch(36.98,-.313,-.495),pitch(27.9,0,.6),pitch(38.4,0,-.6),pitch(40.05,-.5,.1325)],
        groups:[[0,1,2,5],[0,3,4]],panels:lights([[.8,6.3,.7,.8],[-1.3,10.3,.7,.8],[3.4,7,.7,.8],[1,11.1,.7,.8]])});
    // №2627. Two slopes of new tiles between a street parapet and a rear terrace.
    case 69866796:
      if (!front) return h;
      return under(h,front,33.6,36.4,{finish:'tile',slopes:[pitch(33.61,.479),pitch(39.29,-.428),tillD(10.35,34.8),level(32.5),fromD(2.15,34.6),level(33.55),tillD(2.2,33.6)],groups:[[0,1,2,4],[3],[5,6]],
        caps:[{ring:f.box(.25,12.3,.12,1.99),plane:level(33.58),finish:'white'},{ring:f.box(.4,12.15,10.69,12.9),plane:level(32.53),finish:'white'}]});
    // №2050. A pale sheet roof with two dark strips (CMC 2024), tiled at its eastern end.
    case 522142516: {
      if (!front) return h;
      const tiles=(a:number,b:number,c:number,d:number,plane:RoofPlane)=>({ring:f.box(a,b,c,d),plane,finish:'tile' as const});
      const strip=(c:number,plane:RoofPlane)=>({ring:f.box(1.6,13.6,c-.38,c+.38),plane,finish:'slate' as const});
      return under(h,front,25.85,27.2,{finish:'gravel',slopes:[pitch(25.88,.291,-.008),pitch(28.52,-.282,-.007)],groups:[[0,1]],
        caps:[tiles(15.1,21.9,.12,4.55,pitch(25.65,.47)),tiles(15.1,21.9,4.55,8.9,pitch(29.75,-.431)),strip(1.3,pitch(25.93,.291,-.008)),strip(7.9,pitch(28.57,-.282,-.007))]});
    }
    // №1429. Four slopes and a low strip along the yard.
    case 546920518:
      if (!front) return h;
      return under(h,front,36.2,39.4,{finish:'tile',slopes:[pitch(36.2,.675,-.01),pitch(43.8,-.665),pitch(36.75,.02,.55),pitch(47.63,-.065,-.58),tillD(11.55,36),level(33.2)],
        groups:[[0,1,2,3,4],[5]],panels:lights([[1.2,6.4,.8,1]])});
    // №2430. Two slopes over the street half, with a red lid at the back.
    case 645651576: {
      if (!front || front.tiers?.length!==2) return h;
      const by=front.tiers[1].inset,outline=inset(ring,by),o=outline[0],rear=pitch(42.74,-.481,-.023,o);
      return {...h,front:{...front,profile:{eaves:37.3,ridge:39.9},tiers:[front.tiers[0],{...front.tiers[1],measured:{outline,roof:{finish:'tile',slopes:[pitch(37.25,.47,.03,o),rear],groups:[[0,1]],
        caps:[{ring:f.box(4,8.5,8.6,11.8),plane:[rear[0],rear[1],rear[2]+.3],finish:'red'}],
        panels:lights([[2.5,6.9,.9,1],[2.5,10.9,.7,.7],[2,.9,.7,.7]])}}}]}};
    }
    // №532. A long hipped range that turns the corner, with narrow slopes along its two slanting walls.
    case 1937784857: {
      if (!front) return h;
      // The parapet of the avenue wall runs on round the corner to №492 (Street View, September 2026).
      const parapet=[3,4,5,6].map(i=>{
        const p=ring[i],q=ring[(i+1)%ring.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l*.24,(p[0]-q[0])/l*.24];
        return {ring:[p,q,[q[0]+n[0],q[1]+n[1]],[p[0]+n[0],p[1]+n[1]]] as P[],plane:level(25.16),finish:'white' as const};
      });
      return under(h,front,24.4,27.35,{finish:'tile',slopes:[pitch(24.4,.504),pitch(30.43,-.506,.006),pitch(30.87,.008,.54),pitch(24.4,.5,.0635),pitch(26.57,.409,.295)],groups:[[0,1,2,3,4]],
        caps:parapet,panels:lights([[16.8,4.1,1,1.4],[20.3,3.7,1,1.4]])});
    }
    // №6569, №2904. One slope of red sheets each.
    case 589386204:
      if (!front) return h;
      return under(h,front,26.75,28.6,{finish:'red',slopes:[pitch(26.74,.228)],groups:[[0]]});
    case 1888416788:
      if (!front) return h;
      return under(h,front,26.4,26.45,{finish:'red',slopes:[pitch(26.42,-.084)],groups:[[0]]});
    // №2696. The hip over the lane and a lower wing towards the corner.
    case 26741489:
      if (!front) return h;
      // №6073 stands against the back wall: its flat roof, and its narrow block up to the eaves.
      return under(meets(h,{edge:7,start:0,end:8.16,top:25.7},{edge:7,start:.1,end:4.1,top:34.8}),front,34.65,36.8,{finish:'tile',slopes:[pitch(34.6,.42),pitch(38.95,-.445,.02),pitch(34.55,.22,.2),pitch(38.3,0,-.22),pitch(31.7,0,.3),pitch(44.8,0,-.72)],groups:[[0,1,2,5],[3,4]]});
    // №1812. Two slopes.
    case 1845497138:
      if (!front) return h;
      return under(h,front,23.45,25.4,{finish:'tile',slopes:[pitch(23.54,.405),pitch(27.23,-.403)],groups:[[0,1]]});
    // №317. A long roof behind the balconies of the top floor, raised over one flat, with a stair block at the back.
    case 1364944491: {
      if (!front || front.tiers?.length!==2) return h;
      const by=front.tiers[1].inset,outline=inset(ring,by),o=outline[0],p=(y:number,d=0,s=0)=>pitch(y,d,s,o);
      return {...h,front:{...front,storeyWeights:[4.45,3.38,3.38,3.38,3.38,2.6],profile:{eaves:41.6,ridge:44.6},tiers:[front.tiers[0],{...front.tiers[1],measured:{outline,roof:{finish:'tile',
        slopes:[p(40.51,.422),p(49.01,-.455),p(41.9,.422),p(50.35,-.455),p(43-8*3.1,0,8),p(43+8*8.9,0,-8),p(43-8*6.6,8)],groups:[[0,1],[2,3,4,5,6]],
        caps:[{ring:f.box(25.6,31.3,11.2,14.5),plane:level(44.55)}],panels:lights([[34.7,11.3,.9,1],[2.1,11,.9,1]])}}}]}};
    }
    // №1244. A nearly flat roof of red sheets out to the cornice, a machine room at the back, a terrace at the eastern end.
    case 1965300166: {
      if (!front || front.tiers?.length!==2) return h;
      const top=slab([[.12,.05,0],[21.3,.05,1],[22.15,10.2,2],[9.2,10.6,3],[9.05,14.2,4],[3.78,14.4,5],[3.88,10.5,-1],[.1,10.5,-1],[.1,2.7,-1],[1.36,2.05,-1]]);
      return {...h,front:{...front,roofFinish:'red',profile:{eaves:34.4,ridge:34.95},storeyWeights:[3.42,3.07,3.22,3.22,2.0],tiers:[front.tiers[0],{...front.tiers[1],plan:top.plan,measured:{outline:top.ring,roof:{
        slopes:[pitch(34.42,.1,0,top.ring[0]),pitch(35.62,-.13,0,top.ring[0]),pitch(35.5,0,.001,top.ring[0]),pitch(34.5-8*9.7,8,0,top.ring[0]),pitch(34.5+8*9.05,0,-8,top.ring[0])],groups:[[0,1],[2,3,4]],finish:'red'}}}]}};
    }
    // №2293. The street slope lies under solar panels, a narrow gutter runs behind the parapet.
    case 1763184373:
      if (!front) return h;
      return under(h,front,37.28,41.4,{finish:'tile',slopes:[pitch(37.71,.463,.019),pitch(44.47,-.424,.002)],groups:[[0,1]],
        panels:[0,1,2].map(k=>({kind:'solar' as const,corner:[-609.15+1.87*k,-359.95-.77*k] as P,across:[-4.44,-11] as P,up:[1.8,-.74] as P,count:10}))});
    // №2443. Two slopes behind an open strip along the parapet.
    case 624809531:
      if (!front) return h;
      return under(h,front,36.6,40.9,{finish:'tile',slopes:[pitch(37.2,.61,.01),pitch(43.11,-.305),fromD(1.3,37),level(36.62)],groups:[[0,1,2],[3]],
        caps:[{ring:f.box(.25,11.8,.12,1.22),plane:level(36.65),finish:'white'}],
        panels:lights([[4.1,9.6,.9,.9],[5.1,9.3,.7,.9]])});
  }
  return h;
}

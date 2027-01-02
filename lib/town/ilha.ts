import { onFloor } from './sameFloor.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

// Local 2026 corrections. Address matches to the CMC inventory are
// provisional. See dossiers/today/rua-{da-ilha,das-flores,dos-coutinhos}.
const plots = new Map<number,[number,number,number,P[]]>([
  [1656294171, [1022, 67.54, 2, [[-143.1,76.9],[-123.4,60.4],[-123.4,59.1],[-131.2,49],[-135.8,53.1],[-131.2,58.6],[-138,64.5],[-142.1,59.1],[-143.5,60],[-147.2,55.9],[-153.1,61.4],[-149.9,65.9],[-150.4,66.4],[-147.6,70],[-142.6,65.9],[-141.7,67.3],[-146.7,72.3]]]],
  [2052931109, [1226, 68.51, 2, [[-156.7,89.6],[-143.1,76.9],[-146.7,72.3],[-146.2,71.8],[-150.4,66.4],[-159,72.3],[-167.2,84.2]]]],
  [61780326, [3384, 73.75, 1, [[-174.1,180.4],[-173.2,166.2],[-181.4,165.8],[-181.8,176.7],[-183.6,176.7],[-183.6,179.5],[-182.3,179.5],[-182.3,181.7]]]],
  [1520638127, [2085, 90.1, 3, [[-35,-128.4],[-26.8,-148],[-28.1,-148.9],[-28.6,-152.1],[-37.2,-152.5],[-40.4,-132.5]]]],
  [1932331864, [2497, 85.95, 4, [[15.2,-151.6],[2.9,-153.4],[-4,-152.1],[-2.6,-143],[-0.3,-143.4],[-0.3,-142.5],[4.7,-143],[11.5,-141.6]]]],
  [1474665188, [5396, 86.59, 4, [[-4,-152.1],[-9,-151.2],[-8.5,-140.7],[-3.5,-141.6],[-3,-140.2],[-0.8,-140.7],[-0.3,-143.4],[-2.6,-143]]]],
  [1883442242, [5238, 91.74, 2, [[-47.3,-114.2],[-40,-120.2],[-45.5,-125.6],[-51.8,-121.1]]]],
  [807750149, [5240, 91.19, 2, [[-40,-120.2],[-35,-128.4],[-40.4,-132.5],[-40.9,-131.1],[-42.7,-131.1],[-45.5,-125.6]]]],
  [345984096, [7711, 90.03, 3, [[-26.8,-140.2],[-28.1,-136.6],[-22.2,-133.4],[-20.8,-136.1]]]],
  [2057555749, [6796, 91.03, 3, [[-28.3,-136.7],[-29.7,-130.3],[-24.9,-127],[-22.2,-133.4]]]],
  [1320225180, [5890, 91.03, 2, [[-29.5,-130.2],[-32.7,-127.5],[-23.6,-119.2],[-20.4,-121.5],[-24.9,-127]]]],
  [1687904243, [5231, 91.51, 4, [[-32.7,-127.5],[-35.9,-122.4],[-28.1,-115.1],[-23.6,-119.2]]]],
  [409747940, [7057, 91.78, 3, [[-35.9,-122.4],[-38.2,-119.7],[-30.4,-112.9],[-28.1,-115.1]]]],
  [247671142, [7201, 91.93, 3, [[-38.2,-119.7],[-40.4,-116.5],[-34.5,-111],[-31.8,-114.2]]]],
  [2065856830, [2556, 58.62, 4, [[-155.8,13.9],[-160.4,3.9],[-173.2,5.3],[-172.7,9.8],[-169.5,18]]]],
  [1088020762, [4985, 59.32, 3, [[-160.4,3.9],[-165.4,-2.5],[-176.3,1.6],[-175.4,4.8],[-165.4,4.8]]]],
  [1393097964, [7027, 59.63, 3, [[-165.4,-2.5],[-167.7,-6.1],[-171.8,-3.4],[-175.9,-3.4],[-175.4,1.2]]]],
  [1132582135, [5404, 61.07, 4, [[-167.7,-6.1],[-172.2,-11.6],[-174.1,-10.7],[-179.1,-9.8],[-178.2,-3.4],[-171.8,-3.4]]]],
  [1624915039, [7478, 61.85, 3, [[-172.2,-11.6],[-175,-16.2],[-178.6,-14.8],[-179.1,-9.8],[-174.1,-10.7]]]],
  [447245342, [8226, 58.25, 1, [[-179.5,-3],[-179.1,1.2],[-175.4,1.2],[-175.9,-3.4]]]],
  [1528653774, [4097, 59.18, 4, [[-164.5,-6.1],[-160.8,0.2],[-149,-8],[-152.6,-13.4]]]],
  [1679373251, [3781, 60.39, 3, [[-169,-14.4],[-164.5,-6.1],[-154.5,-12.1],[-158.6,-20.3]]]],
  [478527883, [734, 66.11, 3, [[-180.4,-69.5],[-176.3,-49.9],[-170.4,-50.8],[-171.3,-54.9],[-163.1,-55.9],[-162.7,-53.6],[-158.6,-54.9],[-158.1,-53.6],[-153.5,-54.9],[-153.1,-52.2],[-142.6,-55.4],[-144.9,-61.8],[-153.5,-61.3],[-154,-59.5],[-160.8,-57.7],[-163.6,-69.1]]]],
  [1534861119, [473, 66.27, 3, [[-180.9,-57.7],[-182.7,-85],[-201.4,-87.8],[-202.8,-75.9],[-195.5,-75.5],[-195.5,-72.7],[-196.4,-72.7],[-195.5,-61.8],[-198.2,-61.3],[-197.8,-55.9]]]],
  [1988953499, [1119, 65.98, 2, [[-180,-48.6],[-180.9,-57.7],[-198.7,-55.9],[-197.8,-44.9],[-204.4,-43.7],[-202.4,-33.8],[-191.9,-36.2],[-192.8,-47.2]]]],
  [1066698942, [1386, 64.56, 3, [[-178.2,-33.5],[-179.1,-39.9],[-182.3,-39.4],[-181.8,-38.1],[-203.7,-33.5],[-198.7,-21.2],[-182.3,-25.8],[-184.1,-32.6]]]],
]);

const bay=(u:number,half=.48,y0=.86,y1=2.14):Hole=>({u,half,y0,y1,pane:'casement'});
const door=(u:number,half=.52):Hole=>({...bay(u,half,0,2.25),pane:'door',surveyedEntry:true});
const bays=(l:number,count:number,make:(u:number,j:number)=>Hole=u=>bay(u))=>
  Array.from({length:count},(_,j)=>make(l*((j+.5)/count-.5),j));
const light=(u:number):Hole=>({...bay(u,.45,.06,2.2),transom:true});
const balcony=(u:number,l:number):Hole=>({...light(u),balcony:'iron',rail:[-.42*l,.42*l]});

function street(no:number,i:number,l:number):Hole[] | undefined {
  switch (no) {
    // Ilha, the turn across from the cathedral, then the house uphill.
    case 1022: return i ? bays(l,6) : bays(l,4,(u,j)=>j===0 || j===3 ?
      {...door(u,.7),hood:j===3,raisedEntry:!j,y0:j ? 0 : .21} : {...bay(u,.64,1.26,1.87),guard:true});
    case 1226:
      if (!i) return bays(l,3,(u,j)=>j===2 ? {...door(u,.71),transom:true} : {...bay(u,.59,j===0 ? 1.17 : .86,2.38),guard:true});
      return bays(l,6).slice(0,i===1 ? 5 : 6);
    case 3384: return i ? bays(l,5,(u,j)=>j===4 ? {...bay(u,.68,.32,1.52),guard:true} :
      {...bay(u,.61,.66,2.65),transom:true}) :
      [...[-.4,-.2,0].map(t=>({...bay(t*l,.57,.37,1.06),guard:true})),
        {...door(.4*l,.68),y1:2.31}];
    // Coutinhos, odd side from Largo da Sé Velha.
    case 2556: return bays(l,3,(u,j)=>{
      if (!i) return j===0 ? {...door(u,1.02),glazed:true} : j===1 ? door(u) : bay(u);
      return j===1 ? {...bay(u,.34,1.03,1.9),guard:true} : bay(u,.56);
    });
    case 4985:
      if (!i) return bays(l,3,(u,j)=>j===2 ? {...bay(u),apron:'stone'} : {...door(u),transom:j===1});
      return i===1 ? bays(l,3) : [balcony(-.19*l,l),bay(.19*l)];
    case 7027: return bays(l,2,u=>i ? {...bay(u,.46),pane:'sash'} : door(u,.49));
    case 5404: return i ? bays(l,2,u=>({...bay(u,.53,.73,1.96),transom:true})) :
      bays(l,3,(u,j)=>j===1 ? {...bay(u),transom:true} : door(u));
    case 7478: return !i ? [bay(-.22*l),door(.22*l)] : bays(l,i===1 ? 1 : 2);
    // Even side and the northern return towards Sobre Ribas.
    case 4097:
      if (!i) return bays(l,2,u=>({...door(u,.72),transom:true}));
      if (i===3) return [balcony(-.23*l,l),light(.23*l)];
      return bays(l,2,u=>({...bay(u,.58),transom:true}));
    case 3781: return bays(l,3,(u,j)=>{
      if (!i) return {...door(u,j===1 ? .79 : .54),rise:j===1 ? .27 : undefined,transom:j>0};
      if (i===3) return j===1 ? balcony(u,l) : bay(u,.39);
      return {...bay(u),pane:'sash'};
    });
    case 734:
      if (!i) return bays(l,5,(u,j)=>j===1 || j===2 ? {...bay(u,.62),transom:true} :
        {...door(u,j===4 ? .92 : .66),transom:true});
      if (i===1) return bays(l,5,u=>({...bay(u,.62),transom:true}));
      return bays(l,7,(u,j)=>j%2 ? {...light(u),balcony:'iron'} : {...bay(u),transom:true});
    case 473: return bays(l,8,(u,j)=>{
      if (!i) return j===4 ? door(u,.88) : {...bay(u,.68,.86,2.59),transom:true};
      if (i===1) return {...light(u),guard:true,hood:j===4};
      return bay(u,.65,.82,1.51);
    });
    case 1119: return i ? bays(l,3,u=>({...bay(u,.57),transom:true})) :
      bays(l,3,(u,j)=>({...bay(u,.54),pane:'plain',guard:j===1}));
  }
}

export function ilha(h:House,look:Look):Look {
  const plot=plots.get(h.seed);
  if (!plot || !h.outline || h.front || h.streetWalls || h.courts || h.towers || (h.lidar?.parts && h.seed!==1320225180)) return look;
  const [no,base,count,ring]=plot;
  if (!onFloor(h,base) || h.floors!==count || h.outline.length!==ring.length ||
    h.outline.some(([x,z],i)=>Math.hypot(x-ring[i][0],z-ring[i][1])>1.5)) return look; // (the plots are cut to the streets anew with every build, by a metre or so)

  const result:Look={...look,holes(s,i,l) {
    const k=s.edge;
    if (k===0) {
      const row=street(no,i,l);
      if (row) return row;
    }
    if (no===1022) {
      if (k===2) return i ? bays(l,4) : [{...bay(-.38*l),guard:true},
        {...door(-.13*l,.68),glazed:true},{...door(.34*l,.66),transom:true,y1:2.04}];
      if (k!=null && [3,7,8,9,12,16].includes(k)) return [];
    }
    if (no===2556 && k===4) return [2.78,5.25].map((u,j)=>
      i ? bay(u) : j ? {...bay(u,.62),pane:'plain' as const} : door(u));
    if (no===1119 && k===6) return i ? bays(l,3) :
      bays(l,4,(u,j)=>j ? {...bay(u,j===3 ? .32 : .49),guard:true} : door(u));
    if (no===1119 && k===7) return bays(l,4,(u,j)=>!i && j===1 ?
      {...door(u),transom:true} : {...bay(u),transom:i>0 || j>1,guard:!i});

    // Two obliques from João Jacinto show a narrow light, paired light
    // and tall gridded opening above 4623. No evidence below the roof.
    if (no===5238 && k===2) return !i ? [] : [
      {...bay(-2.31,.53,1.76,3.37),grid:[2,2],sill:true},
      {...bay(.16,.97,1.76,3.37),grid:[4,2],sill:true},
      {...bay(2.71,.49,1.58,3.46),grid:[3,5]},
    ];
    // Keep windows that clear adjoining roofs. The return at 5404
    // has a short exposed strip west of the junction with 7027.
    const original=look.holes(s,i,l);
    if (k===2 && (no===8226 || no===734 && !i ||
        no===1119 && !i || no===2085 && i<2 || no===4097 && i<3)) return [];
    if (no===5890 && k===4 && i===1 || no===2497 && k===3 || no===5396 && k===6) return [];
    if (no===1386 && k===3 && i<=2) return original.filter(o=>o.u<8);
    if (no===734 && (k===4 || k===6 || k===8) && i===1) return [];
    if (no===4985 && k===3) return original.filter(o=>o.u<3);
    if (no===5404 && k===3) return i<2 ? [] : i===2 ?
      original.map(o=>({...o,y0:1.34})) : original;
    if (no===5404 && k===4 && i<3)
      return original.filter(o=>o.u<0).map(o=>({...o,u:-1.96}));
    return original;
  }};
  if (no===1386) {
    // CMC 2021/24. Two framed openings towards the garden. The stack
    // near the south eaves is separate from the one facing the gate.
    result.slopePanels=[
      {kind:'skylight',corner:[-193.11,-34.41],across:[-.57,.12],up:[.19,.91]},
      {kind:'skylight',corner:[-189.58,-34.74],across:[-.83,.17],up:[.19,.91]},
    ];
    result.roofStack={edge:5,at:.24,inset:.62};
    return result;
  }
  if (no===5238 || no===5240) {
    // Local planes fitted to DGT LO-175361, July 2024. The CMC
    // orthophoto separates flush glazing from the three tiled gables.
    const east=no===5240;
    result.floors=east ? [5.1,4.1] : [5,4];
    result.roof={...look.roof,planes:east ?
      [[-.6264,-.3645,101.087],[.3883,.2328,105.963]] :
      [[-.4379,-.5748,100.911],[.499,.5407,106.734]]};
    result.wall='limeOld';
    result.low=undefined;
    result.generatedWindows=false;
    result.dormer=false;
    result.chimneys=0;
    // At nº 20–22 the moulding follows the street only: the south gable, open since №483, has none.
    const moulding=east ? undefined : look.cornice;
    if(moulding) result.cornice=undefined;
    result.front=(f,levels,top)=>{
      if(moulding) { const w=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1])/2; f.kit.material=moulding; f.block(-w,w,top-.2,top-.02,0,.16); }
      for (const u of east ? [-2.85,2.5] : [-3.35,1.4]) {
        f.kit.material='stone';
        f.block(u-.7,u+.7,levels[0]+.59,levels[0]+1.47,0,.055);
        f.kit.material='glass';
        f.panel(u-.56,u+.56,levels[0]+.72,levels[0]+1.34,.06);
        f.kit.material='iron';
        for(let i=-3;i<=3;i++) f.block(u+i*.15-.014,u+i*.15+.014,levels[0]+.72,levels[0]+1.34,.065,.09);
      }
      if (east) {
        f.kit.material='tile';
        f.block(-1.15,.85,levels[0]+3.62,levels[0]+3.75,0,.5);
      } else {
        // Two pairs of small attic vents follow the measured rear eave.
        const [x,z]=ring[2], [a,b]=ring[3], span=Math.hypot(a-x,b-z);
        const rear=facade(f.kit,(x+a)/2,(z+b)/2,(z-b)/span,(a-x)/span);
        for(const u of [-2.84,-2.27,1.93,2.50]){
          const pt=rear.at(u,0,0);
          const eave=106.734+.499*(pt.x-ring[0][0])+.5407*(pt.z-ring[0][1]);
          f.kit.material='dark';
          rear.panel(u-.17,u+.17,eave-.35,eave-.15,.016);
        }
        // The light of the loft in the south gable, 3.95 m from the rear corner (Street View, March 2022).
        const [m,n]=ring[0], length=Math.hypot(m-a,n-b), gable=facade(f.kit,(a+m)/2,(b+n)/2,(b-n)/length,(m-a)/length), u=3.95-length/2;
        f.kit.material='stone'; gable.block(u-.45,u+.45,101.4,102.15,0,.055);
        f.kit.material='glass'; gable.panel(u-.31,u+.31,101.54,102.01,.06);
        f.kit.material='rust'; gable.block(u-.02,u+.02,101.54,102.01,.06,.085);
      }
    };
    if (east) result.roofLights={0:[.16,.41,.66]};
    result.slopePanels=east ? [
      {kind:'skylight',corner:[-40.86,-129.04],across:[-.52,.86],up:[.95,.58]},
    ] : [
      {kind:'skylight',corner:[-48.73,-122.24],across:[-.89,.71],up:[.64,.8]},
      {kind:'skylight',corner:[-46.33,-123.89],across:[-.61,.5],up:[.53,.65]},
      {kind:'skylight',corner:[-43.7,-118.85],across:[.58,-.48],up:[-.56,-.68]},
    ];
    return result;
  }
  if ([2085,2497,5396,8226].includes(no)) return result;
  Object.assign(result,{wall:no===6796 ? 'yellow' : 'limeOld',low:undefined,
    band:'stone',wide:.105,base:['stoneOld',.32],frame:'white',generatedWindows:false,
    seenDoors:'pavement',jetty:0,setback:false,dormer:false});
  if (no===1022) result.roundLights=[[1,.6,2,.56],[1,.84,2,.85]];
  if (no===1226) {
    result.floors=[3.04,2.94,2.94];
    result.roundLights=[[2,11/12,0,.53]];
  }
  if (no===3384) {
    result.floors=[2.6,3.99];
    result.base=['red',2.55];
    // Join the transom across the datum between basement and raised floor.
    result.front=(f,levels)=>{
      const u=.4*Math.hypot(ring[0][0]-ring[1][0],ring[0][1]-ring[1][1]);
      f.kit.material='stone';
      f.block(u-.78,u+.78,levels[1]-.21,levels[1]+.24,.005,.076);
    };
  }
  if ((no===6796 || no===7711) && !h.lidar) {
    // Flores, DGT 2024. The two ridges step down towards Couraça.
    const upper=no===6796;
    result.floors=upper ? [2.35,2.14,2.13] : [2.48,2.27,2.27];
    result.roof={...look.roof,planes:upper ?
      [[.402,.153,97.742],[-.354,-.135,100.352]] :
      [[.39,.14,97.17],[-.33,-.119,99.54]]};
    result.chimneys=0;
    if (upper) {
      result.roofStack={edge:0,at:.54,inset:.59};
      result.slopePanels=[
        {kind:'skylight',corner:[-23.73,-132.4],across:[-.64,1.94],up:[-.91,-.3],count:2},
      ];
    }
  }
  if (no===5890) result.roofStack={edge:0,at:.62,inset:4.2};
  if (no===1119) {
    // The measured cap spans u=.23..1.91. Leave it and its sides clear.
    result.dormerRows=[{edge:6,centres:[-3.45,-.91,3.03],inset:1.04,back:2.55,cap:73.91}];
    result.roofStack={edge:6,at:.48,inset:4.7};
    result.slopePanels=[
      {kind:'skylight',corner:[-196.14,-50.02],across:[1.6,-.16],up:[-.12,-1.2],count:4},
    ];
  }
  if (no===5404) {
    result.floors=[3.04,2.94,2.94,3.51];
    result.oculi=2;
    result.roof={...look.roof,form:'hip'};
  }
  if (no===3781) result.floors=[3.15,2.96,2.95,2.75];
  if (no===473) {
    result.floors=[4.72,4.59,2.72];
    // Glazed horseshoe niche above the fifth opening, CMC odd side p. 14.
    result.front=(f,levels)=>{
      const u=Math.hypot(ring[0][0]-ring[1][0],ring[0][1]-ring[1][1])/16;
      const y=levels[0]+3.56;
      f.kit.material='glass';
      f.block(u-.39,u+.39,y-.71,y,.01,.04);
      for (let j=0;j<20;j++) {
        const point=(k:number,r:number,d:number)=>{
          const a=Math.PI*(1.24*k/20-.12);
          return f.at(u+r*Math.cos(a),y+r*Math.sin(a),d);
        };
        f.kit.material='glass';
        f.kit.quad(point(j,.46,.046),point(j+1,.46,.046),point(j+1,.001,.046),point(j,.001,.046),f.out);
        f.kit.material='stone';
        f.kit.quad(point(j,.57,.11),point(j+1,.57,.11),point(j+1,.45,.11),point(j,.45,.11),f.out);
      }
      for (const x of [u-.47,u+.47]) {
        f.block(x-.06,x+.06,y-.72,y-.18,0,.12);
        f.block(x-.11,x+.11,y-.25,y-.15,0,.17);
      }
      for (let j=0;j<3;j++) f.block(u-.66+j*.06,u+.66-j*.06,y-1+j*.1,y-.9+j*.1,0,.21-j*.04);
    };
  }
  if (no===4985 || no===4097) {
    const span=.42*Math.hypot(ring[0][0]-ring[1][0],ring[0][1]-ring[1][1]);
    result.front=(f,levels,top)=>{
      const y=levels[levels.length-1];
      f.kit.material=no===4097 ? 'timber' : 'stone';
      for (const x of [-span+.1,span-.1]) f.block(x-.06,x+.06,y,top-.12,.49,.61);
      f.block(-span,span,top-.19,top-.1,.48,.64);
      if (no===4985) f.block(-span,span,top-.1,top,0,.69);
      else for(let x=-span;x<span;x+=.19) f.block(x,x+.085,top-.1,top,0,.7);
    };
  }
  return result;
}

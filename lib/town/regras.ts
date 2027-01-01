import type { House, P, CompoundRoof, RoofPanel, RoofPlane } from './city.ts';

const row = new Set([1802719586,1073887255,1816948766,1520018130,1955485563,483038609,1981861763,
  492608036,777017701,2110654275,1447026518,264768801,1287452486,919636722,2113601862,
  111068956,264785273,640528861,822440589,188407089,1947967542,1580774484,1226361643,97507675]);

// Avenida João das Regras. Absolute survey heights, cap positions along
// wall zero and inward. The reference corner is from the joined streets.
export function regrasPlot(input:House): House {
  if (!row.has(input.seed)) return input;
  const h=surveyPlot(corner(input));
  if (!h.outline || h.front || h.adjoining || h.streetWalls || h.courts || h.towers) return h;
  const join=(edge:number,start:number,end:number,top:number):House=>
    ({...h,adjoining:[{edge,start,end,top}]});
  switch(h.seed){
    case 1981861763: if(h.outline[0][0]===-591.4) return join(2,0,11.45,35.42); break;
    case 777017701: if(h.outline[0][0]===-586.8) return join(2,0,11.38,26.49); break;
    case 1287452486: if(h.outline[0][0]===-694.9) return join(2,0,9.17,25.25); break;
    case 1226361643: if(h.outline[0][0]===-695.3) return join(2,0,9.17,27.82); break;
    case 264785273: if(h.outline[0][0]===-703.5) return join(2,0,8.55,25.58); break;
    case 1947967542: if(h.outline[0][0]===-703.1) return join(2,0,8.55,34.65); break;
    case 919636722: if(h.outline[0][0]===-670.7) return join(2,0,16.82,32.81); break;
    // The avenue is on the south-east; the map's cut corner had turned the front to the garden.
    case 111068956: if(h.outline[0][0]===-611.4) return faceStreet(h,2,[false,false]); break;
    case 822440589: if(h.outline[0][0]===-622.4) return join(1,0,10.54,32.23); break;
    case 1073887255: if(h.outline[0][0]===-646.1) return faceStreet(h,5,[false,true]); break;
    case 2110654275: if(h.outline[0][0]===-622.4) return faceStreet(h,3,[true,true]); break;
    case 1580774484:
      if(h.outline[0][0]===-714.5 && h.lidar?.compound && !h.open)
        return {...faceStreet(h,1,[true,true]),adjoining:[{edge:2,start:0,end:13.57,top:28.4}]};
      break;
  }
  return h;
}

// The map cuts the north-east corner off 4204 and gives it to 4000. The CMC photos of 2021 and 2024
// and the laser show both walls, with a gap of a metre between them (ticket 58).
function corner(h:House):House {
  const r=h.outline;
  if (h.seed===822440589 && r?.length===7 && r[1][0]===-613.7)
    return {...h,w:10.63,outline:[r[0],[-614.4,560.6],[-621.6,552.9],...r.slice(3)]};
  if (h.seed===111068956 && r?.length===4 && r[1][0]===-619.6)
    return {...h,outline:[r[0],[-619.4,552.5],[-613.3,559.6],r[3]]};
  return h;
}

// The nearest street centreline selected a blind party wall on three
// plots. Move the origin of the planes too, preserving absolute heights.
function faceStreet(h:House,i:number,joined:[boolean,boolean]):House {
  const m=h.lidar,c=m?.compound,r=h.outline;
  if(!r || !c || !m || h.open || h.land?.some(Array.isArray)) return h;
  const outline=r.slice(i).concat(r.slice(0,i)),[a,b]=outline;
  const x=b[0]-a[0],z=b[1]-a[1],w=Math.hypot(x,z);
  const d=Math.max(...r.map(p=>((p[0]-a[0])*z-(p[1]-a[1])*x)/w));
  const shift=([dx,dz,y]:RoofPlane):RoofPlane=>[dx,dz,y+dx*(a[0]-r[0][0])+dz*(a[1]-r[0][1])];
  return {...h,outline,w,d,joined,room:undefined,land:h.land?.slice(i).concat(h.land.slice(0,i)),
    at:[a[0]+x/2,a[1]+z/2],turn:(Math.atan2(-z,-x)*180/Math.PI+360)%360,
    lidar:{...m,compound:{...c,slopes:c.slopes.map(shift),caps:c.caps?.map(t=>({...t,plane:shift(t.plane)}))}}};
}

function surveyPlot(h:House): House {
  if (!h.outline || h.front || h.streetWalls || h.towers || h.courts ||
      h.lidar?.parts || h.adjoining || (h.lidar?.compound && h.seed!==264768801 && h.seed!==822440589 &&
        !(h.seed===777017701 && h.lidar.eaves===34.72 && h.lidar.compound.caps?.length===2))) return h;
  const r=h.outline,[a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const v=(u:number,t:number):P=>[(u*x+t*z)/l,(u*z-t*x)/l];
  const at=(u:number,t:number):P=>{
    const [dx,dz]=v(u,t);
    return [a[0]+dx,a[1]+dz];
  };
  const rect=(u:number,t:number,w:number,d:number)=>[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)];
  const stack=(u:number,t:number,y:number,w=.6,d=.6)=>({
    chimney:true,ring:rect(u-w/2,t-d/2,w,d),plane:[0,0,y] as RoofPlane,
  });
  const dormer=(u:number,t:number,w:number,d:number,y:number)=>({
    dormer:true,ring:[at(u+w/2,t),at(u+w/2,t+d),at(u-w/2,t+d),at(u-w/2,t)],plane:[0,0,y] as RoofPlane,
  });
  const light=(u:number,t:number,w=.68,d=.82):RoofPanel=>({
    kind:'skylight',corner:at(u-w/2,t-d/2),across:v(w,0),up:v(0,d),
  });
  const uv=(u:number,t:number,y:number):RoofPlane=>[...v(u,t),y];
  const survey=(eaves:number,ridge:number,compound:CompoundRoof,floors=h.floors):House=>
    ({...h,floors,lidar:{previous:floors!==h.floors?h.floors:h.lidar?.previous,eaves,ridge,compound}});
  const measured=({caps,panels}:Pick<CompoundRoof,'panels'|'caps'>):House=>{
    const m=h.lidar;
    return m?.planes ? survey(m.eaves,m.ridge,{slopes:m.planes,groups:[m.planes.map((_,i)=>i)],panels,caps}) : h;
  };
  switch (h.seed) {
    case 1802719586: {
      if (a[0]!==-686.2 || h.lidar?.eaves!==28.8 || r.length!==4) break;
      // The wings are a repeating series of 14.14 m spans. The two
      // measured planes of the high hall meet at depth 19.94 m.
      const slopes:RoofPlane[]=[],groups:number[][]=[];
      for(let j=0;j<7;j++){
        const s=j*14.14;
        slopes.push(uv(.157,0,25.79-.157*s),uv(-.157,0,28.01+.157*s));
        groups.push([2*j,2*j+1]);
      }
      const west=at(7.23,19.94),east=at(91.63,19.94);
      return survey(25.78,31.59,{finish:'white',slopes,groups,caps:[
        {ring:[west,at(14.36,6.98),at(84.61,6.98),east],plane:uv(0,.078,31.58-.078*19.94)},
        {ring:[west,east,at(84.61,32.9),at(14.36,32.9)],plane:uv(0,-.08,31.58+.08*19.94)},
      ],panels:[4.1,7.53,10.96,14.4,17.8].map(t=>({
        kind:'skylight',corner:at(5.43,t-.85),across:v(1.71,0),up:v(0,1.71),
      }))},1);
    }
    case 1580774484:
      if (!h.lidar && a[0]===-714.5)
        return survey(24.87,25.04,{finish:'slate',slopes:[[.003,.0136,24.9463]],groups:[[0]],
          caps:[{ring:[at(1.02,7.16),at(5.76,7.16),at(6.05,12.41),at(1.49,13.16)],
            plane:[0,0,25.04],finish:'white'}]},1);
      break;
    case 1226361643:
      if (!h.lidar && a[0]===-695.3)
        return survey(25.18,25.97,{slopes:[[.0032,-.0004,25.2226]],groups:[[0]],finish:'gravel',
          caps:[{ring:rect(.82,1.81,.32,4.35),plane:[-.0008,.0145,25.8858],finish:'slate'},
            {ring:rect(7.84,1.67,.43,4.54),plane:[-.0008,.0145,25.8858],finish:'slate'}]},1);
      break;
    case 1947967542:
      if (a[0]===-703.1 && h.lidar?.eaves===25.2)
        return survey(25.38,27.54,{slopes:[[.0033,.0123,25.4364]],groups:[[0]],finish:'gravel',
          caps:[{ring:rect(1.23,.26,1.56,2.38),plane:[.1133,-.0257,27.6083],finish:'slate'}]});
      break;
    case 640528861:
      if (!h.lidar && a[0]===-761.5 && r.length===15)
        return survey(25.12,28.45,{slopes:[[.0001,-.0032,25.1211]],groups:[[0]],finish:'gravel',
          caps:[{ring:rect(3.04,4.01,3.54,3.69),plane:[-.0057,.0132,28.4488]}]});
      break;
    case 97507675:
      if (a[0]===-475.8 && h.lidar?.eaves===33.9)
        return survey(33.83,34.81,{slopes:[[.0242,.0323,33.912]],groups:[[0]],finish:'slate'});
      break;
    case 1981861763:
      if (a[0]===-591.4 && h.lidar?.eaves===26.2)
        return survey(26.32,29.3,{slopes:[[.0074,.006,26.3346]],groups:[[0]],finish:'green',
          caps:[{ring:[at(5.98,5.97),at(11.25,4.5),at(12.66,10.43),at(7.1,11.86)],plane:[.0046,.012,29.0813],finish:'white',
            panels:[6.88,8.48,10.08].flatMap((t,j)=>[light(7.53+j*.42,t,1.26,.51),light(9.86+j*.42,t-.65,1.26,.51)])},
            {ring:rect(1.21,.13,6.92,2.68),plane:[0,0,27.47],finish:'slate'}]});
      break;
    case 492608036: {
      if (a[0]!==-738.7 || h.lidar?.eaves!==24.7) break;
      const p=at(5.34,0),q=at(5.34,8.26);
      const shift=([dx,dz,y]:RoofPlane):RoofPlane=>[dx,dz,y+dx*(p[0]-a[0])+dz*(p[1]-a[1])];
      return {...h,lidar:{eaves:24.77,ridge:27.63,parts:[
        {ring:[a,p,q,r[3]],edges:[0,-1,2,3],eaves:26.15,ridge:27.65,
          planes:[[.1726,.3896,29.0793],[-.1453,-.4198,26.2109],[.4002,-.1087,26.3548]]},
        {ring:[p,b,r[2],q],edges:[0,1,2,-1],eaves:24.38,ridge:25.85,finish:'gravel',
          planes:[shift([.1154,.307,26.8569]),shift([-.0618,-.2098,24.7632])]},
      ]}};
    }
    case 1073887255:
      if (a[0]===-646.1 && h.lidar?.eaves===33.7)
        return survey(33.66,36.39,{slopes:[[.2166,.2778,38.2989],[-.2822,-.3661,33.7775],
          [.3735,-.2546,42.8017],[.2511,.3491,38.6192],uv(0,.64,29.03)],
          groups:[[0,1,2],[1,2,3,4]],panels:[
            {kind:'solar',corner:at(.15,1.91),across:v(-.53,13.07),up:v(1.89,0),count:11},
            light(11.57,2.1,1.01,.57)]});
      break;
    case 1520018130:
      if (a[0]===-595.9 && h.lidar?.eaves===33.1)
        return survey(32.19,35.27,{slopes:[[.015,.0202,34.905],[.0122,.0121,32.2044],
          [-.5325,-.5836,43.3848],[.5858,.6512,30.74],uv(-.8,0,47.73)],
          groups:[[0,2,3,4],[1]],finish:'tile',
          caps:[{ring:rect(4.21,1.72,5.08,2.66),plane:[.0122,.0121,32.2044],finish:'white',sunken:true},
            {ring:rect(12.85,1.72,2.35,2.5),plane:[.0122,.0121,32.2044],finish:'white',sunken:true},
            stack(9.71,6.42,36.05,1,1),stack(12.94,6.62,36.76,1.12,1.06)],
          panels:[light(15.91,12.08,.76,.95),...[2.75,6.29,9.78,13.27].map((u,i):RoofPanel=>({
            kind:'solar',corner:at(u,9.14),across:i<2?v(1,-1.89):v(.46,-.91),up:v(1.32,.68),count:i<2?2:1}))]});
      break;
    case 1816948766:
      if (a[0]===-674.8 && h.lidar?.eaves===26.81)
        return measured({panels:[17.57,20.49,23.41,26.33].map(u=>light(u,4.27,1.02,.52))});
      break;
    case 1955485563:
      if (a[0]===-735.5 && h.lidar?.eaves===28.71)
        return measured({panels:[-5.06,-2.61,2.3,5.34,7.21].map(u=>light(u,u<0?7.04:4,.64,.78)),
          caps:[stack(1.31,8.35,31.54,1.28,.72),stack(11.63,8.41,31.48,.65,.71)]});
      break;
    case 483038609:
      if (a[0]===-677.1 && h.lidar?.eaves===33.8)
        return survey(33.33,36.26,{slopes:[[.295,.381,38.8516],[-.3096,-.3972,33.4455],
          [-.4153,.2968,41.4089]],groups:[[0,1,2]],caps:[stack(6.6,3.55,38.22,1.31,.76),stack(15.34,4.37,35.73,.46,.59),
            stack(15.87,8.74,35.15,.42,.61)]});
      break;
    case 777017701:
      if (a[0]===-586.8 && (h.lidar?.eaves===36 || h.lidar?.eaves===34.72))
        return survey(35.86,39.09,{slopes:[[.4244,.4667,42.0469],[-.427,-.4577,35.9631],
          [.065,.0628,36.2739]],groups:[[0,1],[1,2]],caps:[
            {...dormer(1.05,9.39,-1.56,-1.63,37.3635),gable:.646,tiled:true},
            {...dormer(5.5,9.52,-1.43,-2.19,37.6356),gable:.196,tiled:true},
            {...dormer(9.64,9.52,-1.31,-2.08,37.58),gable:.23,tiled:true},
            stack(7.46,9.43,39.42,.97,1.13),stack(8.43,1.71,38.15,.73,1.05)],
          panels:[light(1.55,1.67),light(4.65,1.67),light(3.21,7.81),light(11.16,6.92)]});
      break;
    case 2110654275:
      if (a[0]===-622.4 && h.lidar?.eaves===33.37)
        return measured({caps:[stack(3.25,6.26,37.19,.67,.91)],
          panels:[{...light(7.93,6.05,1.27,1.16),hipBars:true}]});
      break;
    case 1447026518:
      if (a[0]===-723.6 && h.lidar?.eaves===28.21)
        return measured({panels:[light(4.69,3.72),light(8.91,3.72)],caps:[stack(.75,8.55,30.33,.75,.9)]});
      break;
    case 264768801:
      if (a[0]===-686.2 && h.lidar?.eaves===31.52 && h.lidar.compound?.caps?.length===1)
        return survey(31.52,34.92,{...h.lidar.compound,caps:[
          ...[2.03,4.89,7.83].map(u=>dormer(u,1.68,1.43,2.24,34.25)),
          ...[2.31,5.05,7.95].map(u=>dormer(u,10.05,-1.39,-2.82,34.21)),
          {ring:rect(.95,11.76,2.58,1.31),plane:[0,0,32.9]}]});
      break;
    case 919636722: {
      if (a[0]!==-670.7 || h.lidar?.eaves!==30.8) break;
      const p=at(4.07,0),q=at(4.07,3.92),s=at(.12,3.92);
      const shift=([dx,dz,y]:RoofPlane):RoofPlane=>[dx,dz,y+dx*(p[0]-a[0])+dz*(p[1]-a[1])];
      return {...h,lidar:{eaves:30.81,ridge:33.69,parts:[
        {ring:[p,b,r[2],r[3],r[4],s,q],edges:[0,1,2,3,4,-1,-1],eaves:30.81,ridge:33.69,
          planes:[shift([-.4579,.5504,30.8013]),shift([.3422,-.4052,35.6191]),shift(uv(-.57,0,41.8))],
          panels:[light(10.73,5.54,1.92,.98)],caps:[{...dormer(10.57,1.19,1.75,1.98,33.05),
            tiled:true,gable:.47}]},
        {ring:[a,p,q,s],edges:[0,-1,-1,4],eaves:23.1,ridge:23.49,finish:'gravel',planes:[[-.0886,.0071,22.9351]]},
      ]}};
    }
    case 2113601862:
      if (a[0]===-746.9 && h.lidar?.eaves===30.1)
        return survey(29.16,32.26,{slopes:[[.1623,.4416,29.2307],[-.0432,-.4582,35.1306],
          [.1578,-.5231,36.4066]],groups:[[0,1,2]],panels:[light(3.11,9.48),light(7.22,7.38),
            ...[2.5,4.67,6.83,10.57].map(u=>light(u,2,.53,.74))],caps:[stack(1.17,4.91,34.44,.52,.65)]});
      break;
    case 111068956:
      if (a[0]===-611.4 && h.lidar?.eaves===32)
        return survey(30.71,33.62,{slopes:[[-.354,-.3895,36.1493],[.3918,.4186,30.7219],
          [-.3695,.372,29.7089],[.4009,-.3264,37.024]],groups:[[0,1],[2,3]],
          caps:[stack(6.9,6.75,34.54,.48,1.17)]});
      break;
    case 264785273:
      if (a[0]===-703.5 && h.lidar?.eaves===35.5)
        return survey(34.84,37.72,{slopes:[[.2324,.4183,39.838],[-.2274,-.4175,35.5032]],groups:[[0,1]],
          panels:[{...light(6.68,5.84,1.18,1.1),hipBars:true}]});
      break;
    case 188407089:
      if (a[0]===-710.8 && h.lidar?.eaves===34.2)
        return survey(32.88,35.67,{slopes:[[.1882,.5273,38.5949],[-.1902,-.5131,32.8447]],groups:[[0,1]],
          caps:[...[1.33,3.72,6.05].map(u=>dormer(u,.74,1.45,2.75-.06*u,34.85)),
            ...[1.71,3.98,6.24].map(u=>dormer(u,9.1,-1.45,-2.27-.07*u,34.85))]});
      break;
  }
  return h;
}


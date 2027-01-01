import type { House, P, RoofPanel, RoofPlane } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import type { Hole, Look } from './houses.ts';
import { facade, turned } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Rua de Baixo, Santa Clara. DGT 2024 planes use the first rendered
// street corner as origin. u runs along the wall and v into the house.
/** The small pavilion in the garden, from the corner its tower was measured from. */
const pavilion:P[]=[[-721.3,781],[-707.2,775.1],[-709,771.4],[-710.8,772.3],[-712.2,769.6],[-714,770.1],[-712.7,773.2],[-722.7,777.8]];
/** By how many corners `r` begins later than `known`, if it is the same ring; -1 if it is another. */
const turnOf=(r:readonly P[],known:readonly P[]) => r.length!==known.length ? -1 :
  r.findIndex((_,k)=>known.every(([x,z],i)=>{const [a,b]=r[(i+k)%r.length];return a===x && b===z;}));

function frame([[x,z],[a,b]]:P[]) {
  const l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  const point=(u:number,v:number):P=>[x+ex*u+ez*v,z+ez*u-ex*v];
  const light=(u:number,v:number,w:number,d:number,solar=false):RoofPanel=>({
    corner:point(u-w/2,v-d/2),across:[ex*w,ez*w],up:[ez*d,-ex*d],
    kind:solar?'solar':'skylight',count:solar?2:1,
  });
  const ramp=(du:number,dv:number,y:number):RoofPlane=>[ex*du+ez*dv,ez*du-ex*dv,y];
  const vent=(u:number,v:number,w:number,d:number,y:number)=>({
    ring:[point(u-w/2,v-d/2),point(u+w/2,v-d/2),point(u+w/2,v+d/2),point(u-w/2,v+d/2)],
    chimney:true,inferred:true,plane:[0,0,y] as RoofPlane,
  });
  const dormer=(u:number,v:number,w:number,d:number,y:number,rise:number,rear=false)=>{
    const ring=[point(u+w/2,v-d/2),point(u+w/2,v+d/2),point(u-w/2,v+d/2),point(u-w/2,v-d/2)];
    return {ring:rear?[...ring.slice(2),...ring.slice(0,2)]:ring,
      plane:[0,0,y] as RoofPlane,dormer:true,tiled:true,gable:rise};
  };
  return {point,light,ramp,vent,dormer};
}

export function baixoPlot(h:House):House {
  if (!h.outline || h.front || h.streetWalls || h.adjoining) return h;
  const r=h.outline;
  // Travessa da Rua de Baixo, looking across the west wall of 907.
  if (h.seed===1421027821 && h.lidar?.eaves===26.4 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-707.2,675.7],[-727.7,679.8],[-728.2,681.1],[-719,704.8],[-704.5,698.9],[-704.9,695.3],[-710.4,696.2],[-711.7,691.6],[-713.1,692.1],[-715.9,680.7],[-706.7,678.8]]') {
    const {ramp}=frame([r[2],r[3]]);
    const slope=(du:number,dv:number,y:number):RoofPlane=>{
      const [a,b]=ramp(du,dv,y);
      return [a,b,y+a*(r[0][0]-r[2][0])+b*(r[0][1]-r[2][1])];
    };
    const {point,ramp:across}=frame(r),front=point(5.85,0),rear=point(5.85,3.15);
    const local=([a,b,y]:RoofPlane):RoofPlane=>[a,b,y+a*(front[0]-r[0][0])+b*(front[1]-r[0][1])];
    const main:RoofPlane[]=[
        [-.50742,.19906,18.94326],[.52164,-.2034,39.60823],slope(.56,-.1,27.85),
        [.23746,.62192,24.07977],[-.23419,-.59158,37.09114],
        slope(0,.5,28.37),slope(0,-.55,33.47),
        slope(-.39,.071,26.29),slope(.35,-.061,25.69),
        slope(.43,.025,15.55),slope(-.42,-.036,36.57),[0,0,25.25],
      ];
    return {...h,adjoining:[{edge:3,start:0,end:15.66,top:32.12}],lidar:{eaves:25.25,ridge:30.81,parts:[
      {ring:[front,...r.slice(1,10),rear],edges:[0,1,2,3,4,5,6,7,8,9,-1],
        eaves:25.25,ridge:30.81,planes:main.map(local),groups:[[0,1,2],[3,4,5,6],[7,8],[9,10],[11]],
        storeys:[2.38,2.05]},
      {ring:[r[10],r[0],front,rear],edges:[10,0,-1,9],eaves:22.98,ridge:23.53,
        planes:[across(0,-.16,23.03)]},
    ]}};
  }
  if (h.seed===975815114 && h.lidar?.eaves===31.1 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-730.9,674.5],[-716.8,671.7],[-720.9,656.5],[-735.5,662.9]]') {
    const {light,point}=frame(r),cut=point(13.54,12.24);
    return {...h,lidar:{eaves:31.46,ridge:31.96,parts:[
      {ring:[r[0],r[1],cut,r[3]],edges:[0,1,-1,3],eaves:31.46,ridge:31.46,
        finish:'gravel',planes:[[-.0036,-.00088,31.474]],
        panels:[light(3.2,9.43,2.95,1.56,true),light(6.6,9.78,2.95,1.56,true)]},
      {ring:[r[3],cut,r[2]],edges:[-1,1,2],eaves:29.39,ridge:29.39,planes:[[0,0,29.39]],finish:'gravel'},
    ]}};
  }
  if (h.seed===2112117783 && h.lidar?.eaves===24.8 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-735,697.1],[-739.1,685.7],[-745,687.5],[-742.3,697.5],[-740.5,697.1],[-740,698.9]]') {
    const {point,ramp}=frame(r),a=point(12.26,2.98),b=point(2.84,2.98),c=point(2.84,6.94);
    const local=(u:number,v:number,y:number):RoofPlane=>{
      const [x,z]=ramp(u,v,y);
      return [x,z,y+2.84*u+2.98*v];
    };
    return {...h,lidar:{eaves:24.77,ridge:25.52,parts:[
      {ring:[r[0],r[1],a,b,c,r[3],r[4],r[5]],edges:[0,1,-1,-1,2,3,4,5],eaves:24.77,ridge:25.55,
        finish:'gravel',planes:[[.03121,-.00965,25.55112]]},
      {ring:[b,a,r[2],c],edges:[-1,1,2,-1],eaves:24.77,ridge:25.51,
        planes:[local(0,.41,23.54),local(-.032,-.39,27.62),local(-.39,0,29.48)]},
    ]}};
  }
  if (h.seed===191971442 && h.lidar?.eaves===29.19 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-704,737.2],[-701.3,747.3],[-690.3,744.1],[-692.6,733.6]]') {
    const {light,vent,dormer}=frame(r);
    return {...h,lidar:{eaves:29.19,ridge:33,compound:{
      slopes:[[-.5491,.1238,35.9042],[.5486,-.1412,30.0607]],groups:[[0,1]],
      panels:[light(1.5,4.67,.67,.67),light(1.55,9.25,.67,.67)],
      caps:[dormer(5.27,1.08,1.41,1.82,31.12,.42),dormer(5.01,9.78,1.44,2.52,31.12,.45,true),
        vent(9.81,8.17,.54,.67,32.91)],
    }}};
  }
  if (h.seed===419141341 && h.lidar?.eaves===25.2 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-704,747.9],[-699.9,758.3],[-691.7,755.9],[-691.2,757.3],[-685.8,755.5],[-690.3,744.1]]') {
    const {ramp,vent}=frame(r);
    return {...h,lidar:{eaves:24.48,ridge:27.32,compound:{
      slopes:[[-.50958,.19427,29.3704],[.52451,-.21769,24.75895],[.50758,-.19107,20.85936],
        [-.53334,.16254,32.85909],ramp(-.63,0,31.94),ramp(-.57,0,32.68),ramp(.64,0,24.44)],
      groups:[[0,1,4],[2,3,5,6]],caps:[vent(6.24,6.83,.56,.63,27.56)],
    }}};
  }
  if (h.seed===377765297 && !h.lidar && JSON.stringify(r)==='[[-699,759.6],[-695.8,768.3],[-683,762.8],[-685.8,755.5]]') {
    const {light,vent}=frame(r);
    return {...h,lidar:{eaves:23.13,ridge:24.38,compound:{
      slopes:[[.0417,.1248,23.1353]],groups:[[0]],finish:'gravel',
      panels:[light(1.65,6.15,1.72,2.05),...[8.26,9.25,10.19].map(v=>light(2.03,v,.77,.71))],
      caps:[vent(7.24,12.26,.66,.68,24.87)],
    }}};
  }
  if (h.seed===381557384 && !h.lidar && JSON.stringify(r)==='[[-679.4,751.8],[-677.5,757.3],[-675.3,756.8],[-678.9,747.7],[-682.6,749.1],[-681.6,752.3]]')
    return {...h,lidar:{eaves:21.7,ridge:22.64,planes:[[-.1853,.0583,22.446]]}};
  if (h.seed===522996300 && h.lidar?.eaves===28.6 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-695.6,768.3],[-693.3,773.7],[-680.7,768.7],[-683,762.8]]') {
    const {point}=frame(r);
    return {...h,lidar:{eaves:28.67,ridge:31.3,compound:{
      slopes:[[.0106,.015,28.6985]],groups:[[0]],finish:'tile',
      caps:[{ring:[point(5.92,4.16),point(5.92,11.31),point(3.38,11.31),point(3.38,6.28)],
        plane:[.0083,.0295,31.1455],tiled:true}],
    }}};
  }
  if (h.seed===1067351915 && h.lidar?.eaves===29.8 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-693.5,773.7],[-687.6,788.8],[-673.9,783.3],[-679.8,768.2]]') {
    const {light,vent,ramp,dormer}=frame(r);
    return {...h,lidar:{eaves:28.68,ridge:33.23,compound:{
      slopes:[[-.50063,.1943,36.44706],[.48584,-.19328,30.03955],
        ramp(.88,0,30.12),[-.03355,.01646,29.22377],ramp(0,-4,77.64)],
      groups:[[0,1,2,4],[3]],
      panels:[light(12.02,2.19,.82,.8),light(14.5,2.06,1.23,.9),light(7.86,3.25,.54,.57),
        light(14.84,8.19,.76,.53),light(8.64,10.52,.62,.7)],
      caps:[dormer(8.39,1.09,3.91,1.88,31.25,.75),
        vent(6.42,.84,.32,.41,31.98),vent(10.43,1.07,.33,.41,32.42),
        vent(14.85,10.62,.45,.44,31.37)],
    }}};
  }
  if (h.seed===2139262435 && h.lidar?.eaves===29.8 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-687.8,789],[-684.6,796.7],[-672.5,791.9],[-673.9,789.2],[-671.6,788.3],[-673.9,783.3]]') {
    const {light,ramp,vent}=frame(r);
    return {...h,lidar:{eaves:26.04,ridge:33.67,openingEaves:26.23,compound:{
      slopes:[[-.62806,.2505,37.70053],[.5878,-.21573,29.72905],
        [-.00463,.01793,26.08182],ramp(0,-3.3,69.52)],
      groups:[[0,1,3],[2]],panels:[light(3.02,2.34,.83,.8),light(3.17,9.73,.74,.58),light(7.07,9.81,.68,.58)],
      caps:[vent(2.39,5.81,.45,.42,33.94)],
    }}};
  }
  if (h.seed===1247204622 && h.lidar?.eaves===30.6 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-684.6,796.6],[-681.9,803.9],[-668.4,798.8],[-670.7,790.6]]') {
    const {light,vent}=frame(r);
    return {...h,lidar:{eaves:29.32,ridge:32.55,compound:{
      slopes:[[.2297,.5992,29.8685],[-.233,-.5949,34.999]],groups:[[0,1]],
      panels:[light(1.58,6.42,.84,.96)],caps:[vent(1.12,8.44,.55,.49,31.77),vent(7.02,7.56,.31,.3,30.97)],
    }}};
  }
  // The park on the west side contains small pavilions, not houses.
  if (h.seed===719506569 && h.lidar?.eaves===27.6 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-736.8,722.6],[-735,713],[-739.6,712.1],[-741.4,721.7]]') {
    const {ramp}=frame(r);
    return {...h,lidar:{eaves:25.28,ridge:28.12,planes:[
      ramp(0,.91,25.28),ramp(0,-.96,31.02),ramp(2.1,0,26.1),ramp(-2.1,0,46.6),
    ]}};
  }
  if (h.seed===163013851 && h.lidar?.eaves===25.3 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-734.6,730.4],[-731.4,736.8],[-725.9,734],[-728.6,728.1]]') {
    const {ramp}=frame(r);
    return {...h,lidar:{eaves:24.63,ridge:26.34,planes:[
      [.1623,.3979,24.6868],[-.1566,-.362,27.759],ramp(0,.76,24.82),ramp(0,-.76,29.52),
    ]}};
  }
  if (h.seed===998801760 && h.lidar?.eaves===25.2 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-713.1,755.5],[-718.6,741.8],[-725,744.1],[-724.1,746.3],[-721.3,745],[-719.5,749.1],[-722.7,750.4],[-721.3,753.2],[-718.6,752.3],[-716.3,756.4]]')
    return {...h,lidar:{eaves:25.46,ridge:25.46,compound:{slopes:[[0,0,25.46]],groups:[[0]],finish:'gravel'}}};
  if (h.seed===1703192688 && h.lidar?.eaves===27.5 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-707.6,767.3],[-711.3,759.1],[-716.3,760.9],[-718.6,760],[-719.5,762.8],[-717.2,763.7],[-717.2,765],[-714.9,770.5]]')
    return {...h,lidar:{eaves:27.32,ridge:27.52,compound:{
      slopes:[[-.0153,.0123,27.3793]],groups:[[0]],finish:'gravel',
    }}};
  // (a new bake may begin its ring at another corner, and then another wall would be its front: it keeps the one it was measured from)
  const turn=h.seed===45440789 && h.lidar?.eaves===24.5 && !h.lidar.compound ? turnOf(r,pavilion) : -1;
  if (turn>=0)
    return {...h,outline:pavilion,at:[-714.25,778.05],turn:157.3,w:15.28,d:7.24,
      ...(h.open ? {open:h.open.map(e=>typeof e==='number' ? (e-turn+r.length)%r.length : [(e[0]-turn+r.length)%r.length,e[1],e[2]] as const)} : {}),...(h.land ? {land:pavilion.map((_,i)=>h.land![(i+turn)%r.length])} : {}),adjoining:[{edge:4,start:0,end:2.1,top:27.52}],
      lidar:{eaves:24.73,ridge:24.73,compound:{slopes:[[0,0,24.73]],groups:[[0]],finish:'gravel'}}};
  if (h.seed===1988169618 && h.lidar?.eaves===29.2 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-707.2,669.7],[-708.1,654.2],[-709,654.7],[-709.9,651.5],[-720.9,656.5],[-716.8,671.5]]') {
    const {light,vent}=frame(r);
    return {...h,lidar:{eaves:28.37,ridge:32.24,compound:{
      slopes:[[-.50307,.0286,28.69158],[.53514,-.15187,34.9185],
        [-.10483,-.50508,29.28234],[-.18,.47,38.12]],groups:[[0,1,2,3]],
      panels:[light(11.95,2.69,.89,.86),light(9.36,2.71,.89,.86),light(6.83,2.65,.89,.86),
        light(4.5,2.65,.86,1.02),light(1.04,5.98,.86,.92)],
      caps:[vent(3.03,9.16,.53,.58,31.28),vent(10.24,10.84,.55,.57,31.48)],
    }}};
  }
  if (h.seed===1235215248 && h.lidar?.eaves===31.5 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-699,646.9],[-699,652.8],[-697.2,652.8],[-697.2,656],[-697.6,657],[-691.2,656.5],[-692.1,646]]') {
    const {light,vent}=frame(r);
    return {...h,adjoining:[{edge:5,start:0,end:10.6,top:32.55}],lidar:{eaves:30.44,ridge:32.73,compound:{
      slopes:[[-.50693,.04064,34.49636],[.06312,.56557,30.56816],[.58885,-.03184,30.50997]],
      groups:[[0,1,2]],panels:[light(7.16,2.96,.68,.85),light(6.63,5.2,.96,.8)],
      caps:[vent(8.87,2.5,.69,.66,32.7)],
    }}};
  }
  if (h.seed===2086284563 && h.lidar?.eaves===30.5 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-692.1,646],[-690.8,659.7],[-687.6,659.7],[-678,657.9],[-688.9,645.1]]') {
    // The old first wall was inside 5244 and 5779. The short northern
    // return is the exposed road frontage. Keep the land samples aligned.
    const {light}=frame(r),[x,z]=r[4],[a,b]=r[0];
    const local=([i,j,y]:RoofPlane):RoofPlane=>[i,j,y+i*(x-a)+j*(z-b)];
    return {...h,at:[(a+x)/2,(b+z)/2],turn:Math.atan2(z-b,x-a)*180/Math.PI,
      w:Math.hypot(a-x,b-z),d:14.44,outline:[r[4],...r.slice(0,4)],open:[2,3,4],joined:[true,false],
      land:h.land && [h.land[4],...h.land.slice(0,4)],
      adjoining:[{edge:1,start:0,end:13.8,top:32.8}],
      lidar:{eaves:29.82,ridge:33.48,compound:{
        slopes:[local([-.07927,-.30556,34.88515]),local([.10092,.30266,29.88866]),
          local([.5781,-.46459,29.70964]),local([-.51,.48,36.64])],
        groups:[[0,1],[2,3]],
        panels:[light(4.84,.68,1.02,.58),light(4.05,3.47,1.02,.58),
          light(8.76,4.28,.97,.56),light(10.6,6.88,.97,.56),light(9.31,5.82,1.74,1.08,true)],
      }}};
  }
  if (h.seed===1266684248 && !h.lidar && JSON.stringify(r)==='[[-701.7,656],[-701.7,662],[-690.8,661.5],[-691.2,656.5],[-697.6,657],[-697.2,656]]')
    return {...h,floors:2,adjoining:[{edge:2,start:0,end:5.1,top:32.55}],
      lidar:{eaves:25.85,ridge:29.48,planes:[[.61159,.009,26.39882],[-.59496,.08251,32.0368]]}};
  if (h.seed===792061934 && h.lidar?.eaves===28.9 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-701.7,662],[-702.2,667.9],[-695.8,667.4],[-695.8,671.1],[-689.4,671.1],[-690.8,661.5]]') {
    const {light}=frame(r);
    return {...h,adjoining:[{edge:2,start:0,end:3.71,top:30.55}],lidar:{eaves:28.02,ridge:30.5,compound:{
      slopes:[[-.38413,.04866,32.24594],[.39502,.00538,28.42468]],groups:[[0,1]],
      panels:[light(3.32,1.91,1.14,3.3),light(2.78,9.69,1.28,3.46),
        light(4.88,9.86,1.28,3.46),light(7.04,10.05,1.28,3.46)]
        .map((panel,i)=>({...panel,pointed:i?'start':'end'} as RoofPanel)),
    }}};
  }
  if (h.seed===758366422 && h.lidar?.eaves===27.6 && !h.lidar.compound &&
      JSON.stringify(r)==='[[-702.2,667.9],[-701.3,676.1],[-688.9,674.7],[-689.4,671.1],[-695.8,671.1],[-695.8,667.4]]') {
    const {vent}=frame(r);
    return {...h,adjoining:[{edge:4,start:0,end:3.71,top:30.55}],lidar:{eaves:27.16,ridge:29.23,compound:{
      slopes:[[.31024,-.03599,27.34898],[-.28964,.01649,30.5953]],groups:[[0,1]],
      caps:[vent(6.31,11.07,1.03,.61,28.76)],
    }}};
  }
  if (h.seed===1993622571 && h.lidar?.eaves===25.1 && !h.lidar.parts &&
      JSON.stringify(r)==='[[-701.3,676.1],[-700.3,685.2],[-688,685.7],[-688.9,674.7]]') {
    const cut=(a:P,b:P):P=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const south=cut(r[1],r[2]),north=cut(r[0],r[3]);
    const base=28.91488-.36291*(north[0]-r[0][0])+.02445*(north[1]-r[0][1]);
    return {...h,lidar:{eaves:26.99,ridge:29.42,parts:[
      {ring:[r[0],r[1],south,north],edges:[0,1,-1,3],eaves:26.99,ridge:29.42,
        planes:[[.37313,-.04511,27.12129]]},
      {ring:[north,south,r[2],r[3]],edges:[-1,1,2,3],eaves:24.48,ridge:26.74,
        planes:[[-.36291,.02445,base]]},
    ]}};
  }
  if (h.seed===48717873 && h.lidar?.compound && JSON.stringify(r)==='[[-683,671.1],[-662.5,660.1],[-670.7,654.2],[-675.7,659.7],[-681.2,662.4],[-680.7,663.3],[-686.2,665.6],[-685.3,671.1]]')
    return {...h,adjoining:[{edge:7,start:0,end:2.31,top:22.07}],
      lidar:{...h.lidar,compound:{...h.lidar.compound,finish:'gravel'}}};
  if (h.seed===772531248 && !h.lidar && JSON.stringify(r)==='[[-680.7,675.2],[-680.3,670.6],[-684.4,671.1],[-684.4,675.7]]')
    return {...h,lidar:{eaves:21.61,ridge:22.07,planes:[[-.10879,.0066,21.61192]]}};
  if (h.seed===344855073 && !h.lidar && JSON.stringify(r)==='[[-680.7,682.5],[-680.7,675.7],[-685.3,675.7],[-684.8,682.5]]')
    return {...h,lidar:{eaves:22.56,ridge:22.89,compound:{
      slopes:[[-.06483,-.00247,22.58966]],groups:[[0]],finish:'gravel',
    }}};
  if (h.seed===1875260551 && JSON.stringify(r)==='[[-700.3,685.2],[-699.9,691.2],[-694,690.2],[-693.5,692.5],[-687.6,692.1],[-688,685.7]]')
    return {...h,adjoining:[{edge:2,start:0,end:2.4,top:32.82}]};
  if (h.lidar || h.floors!==2) return h;
  if (h.seed===1083022418 && JSON.stringify(r)==='[[-712.6,721],[-702.1,717.4],[-704.5,698.9],[-719,704.8]]') {
    const {point,light,ramp,vent}=frame(r);
    const foot=point(9.42,0),joint=point(8.64,11.76);
    const cut=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const end=cut(r[1],r[2],.645),back=cut(r[3],r[2],.56);
    const local=([a,b,y]:RoofPlane):RoofPlane=>[a,b,y+a*(joint[0]-r[0][0])+b*(joint[1]-r[0][1])];
    const dormer=(u:number,v:number)=>({
      ring:[point(u,v+1.18),point(u-2.85,v+1.18),point(u-2.85,v-1.18),point(u,v-1.18)],
      plane:ramp(-.205,-.015,36.98),dormer:true,tiled:true,
    });
    return {...h,floors:4,adjoining:[{edge:2,start:0,end:15.7,top:30}],lidar:{eaves:33.48,ridge:36.79,parts:[
      {ring:[r[0],foot,joint,back,r[3]],edges:[0,-1,-1,2,3],eaves:33.48,ridge:36.79,
        planes:[[-.56803,.22862,39.29234],[.33971,-.13308,35.15052]],
        caps:[dormer(9.02,3.38),dormer(8.34,12.76),
          vent(5.99,16.09,.38,.49,36.16),vent(7.35,5.08,.41,.42,35.65)],
        panels:[light(7.97,6.99,1.05,.72),light(7.74,10.26,1.08,.67)]},
      {ring:[r[1],end,joint,foot],edges:[1,-1,-1,0],eaves:24.06,ridge:24.48,
        planes:[[0,0,24.32]],finish:'gravel'},
      {ring:[joint,end,r[2],back],edges:[-1,1,2,-1],eaves:32.12,ridge:35.4,
        windowSpan:{edge:2,start:0,end:0,above:30},
        planes:[local([-.46675,.03223,37.06397]),local([-.16663,-.42192,27.53363])]},
    ]}};
  }
  if (h.seed===1886774884 && JSON.stringify(r)==='[[-700.8,723.1],[-710.8,725.8],[-705.8,737.7],[-694.9,734],[-699,724],[-700.3,724.9]]') {
    const {light,ramp}=frame(r);
    return {...h,floors:3,adjoining:[{edge:2,start:1.55,end:8.5,top:33}],lidar:{eaves:28.72,ridge:33.98,compound:{
      // The transverse gable reaches only the west pitch. A lower
      // near-flat court runs beside the east wing.
      slopes:[[-.6255,.2431,29.8258],[.64968,-.25526,38.21409],
        [.22591,.54328,30.68748],[-.23628,-.52683,36.92815],
        [-.10207,.04198,28.98422],ramp(4,.47,21.2)],
      groups:[[0,1,5],[2,3,0,5],[4]],
      panels:[light(9.55,2.15,.78,1.04),light(8.19,8.52,1.76,1.55,true),
        light(8.37,10.8,.78,1.04)],
    }}};
  }
  if (h.seed===309661037 && JSON.stringify(r)==='[[-699.9,691.2],[-697.6,705.3],[-692.1,705.3],[-686.7,703],[-687.6,692.1],[-693.5,692.5],[-694,690.2]]') {
    const {light}=frame(r);
    return {...h,floors:3,adjoining:[{edge:5,start:0,end:2.4,top:28.2}],lidar:{eaves:30.09,ridge:32.82,compound:{
      slopes:[[-.39305,.03837,34.95543],[.43545,-.04872,30.40984]],groups:[[0,1]],
      panels:[[3.96,1.44],[8.02,1.38],[12.02,1.19],[4.92,9.02],[7.59,8.85],[11.81,8.61]]
        .map(([u,v])=>light(u,v,.73,.77)),
    }}};
  }
  return h;
}

export function baixoFront(h:House,look:Look):Look {
  if (h.seed===1421027821 && h.lidar?.eaves===25.25) {
    // Both wings face the lane. The low end cannot carry a second row.
    return {...look,holes(s,i,l) {
      return look.holes(s,i,l).map(o=>o.pane==='door' ? {...o,y1:2.04} : o);
    }};
  }
  const dark=h.seed===719506569 && h.lidar?.eaves===25.28;
  if (!dark && !(h.seed===163013851 && h.lidar?.eaves===24.63)) return look;
  // The park path faces the back of the first surveyed plot and the
  // front of the second. The opening pattern remains conjectural.
  return {...look,wall:'white',band:'stone',wide:.09,holes(s,i,l):Hole[] {
    if (i || s.party) return [];
    const door=s.edge===(dark?2:0);
    const row:Hole[]=door?[{u:0,y0:0,y1:1.98,half:.59,pane:'door'}]:[];
    const count=Math.floor(l/1.49);
    for(let n=0;n<count;n++) {
      const u=l*((n+.5)/count-.5);
      if (door && Math.abs(u)<1.17) continue;
      row.push({u,half:dark?.32:.34,y0:dark?1.18:1.41,y1:dark?2.16:1.99,pane:'plain'});
    }
    return row.sort((a,b)=>a.u-b.u);
  }};
}

// Portugal dos Pequenitos. Only the measured silhouettes of the towers
// and the roof terraces are surveyed. The merlon spacing is approximate.
export function baixoPark(kit:MeshKit,h:House,detail:Detail) {
  if (h.seed===2112117783 && h.outline && h.lidar?.eaves===24.77) {
    const [x,z]=frame(h.outline).point(5.74,6.04);
    kit.material='stone';
    turned(kit,x,z,[[.83,24.7],[.83,25.57],[.92,25.64],[.92,25.73],[.55,26.03],[.32,26.03],[.32,25.68],[0,25.68]],detail===2?10:20);
    return;
  }
  if (!h.outline || !(h.seed===719506569 && h.lidar?.eaves===25.28 ||
    h.seed===998801760 && h.lidar?.eaves===25.46 || h.seed===45440789 && h.lidar?.eaves===24.73)) return;
  const [[x,z],[a,b]]=h.outline,l=Math.hypot(a-x,b-z);
  const f=facade(kit,x,z,(z-b)/l,(a-x)/l);
  if (h.seed===719506569) {
    kit.material='tileOld';
    const at=(u:number,v:number,y:number)=>f.at(u,y,-v);
    const beam=(p:ReturnType<typeof at>,q:ReturnType<typeof at>)=>kit.beam(p,q,.15,.13,v3(0,1,0));
    beam(at(.97,3.07,28.09),at(l-.97,3.07,28.09));
    for (const sign of [-1,1]) {
      const end=sign===1?l:0,u=end-sign*.97;
      beam(at(u,3.07,28.09),at(end+sign*.09,3.07,28.4));
      for (const [v,y] of [[.04,25.32],[4.59,26.14]]) {
        beam(at(u,3.07,28.09),at(end,v,y));
        beam(at(end,v,y),at(end+sign*.31,v,y+.35));
      }
    }
    return;
  }
  const box=(u:number,v:number,w:number,d:number,y:number,top:number)=>
    f.block(u-w/2,u+w/2,y,top,-v-d/2,-v+d/2);
  const wall=(u:number,v:number,w:number,d:number,y:number)=>{
    kit.material='stone';
    box(u,v,w,d,y-.08,y+.27);
    if(detail===2) return;
    const count=Math.ceil(Math.max(w,d)/.58);
    for(let i=0;i<count;i++) {
      const t=(i+.5)/count-.5;
      box(u+(w>d?w*t:0),v+(d>w?d*t:0),w>d?.27:w,d>w?.27:d,y+.27,y+.55);
    }
  };
  const tower=(u:number,v:number,w:number,d:number,lo:number,top:number)=>{
    kit.material='stoneOld';
    box(u,v,w,d,lo,top);
    kit.material='stone';
    box(u,v,w+.14,d+.14,top-.21,top-.08);
    for(const s of [-1,1]) {
      wall(u,v+s*(d-.18)/2,w,.18,top);
      wall(u+s*(w-.18)/2,v,.18,d-.36,top);
    }
  };
  if(h.seed===45440789) {
    tower(11.9,5.47,1.98,2.92,24.71,29.89);
    return;
  }
  tower(13.78,1.95,1.89,3.8,25.43,27.45);
  wall(6.52,.46,12.06,.22,25.46);
  wall(6.67,3.37,12.31,.24,25.46);
  kit.material='stoneOld';
  box(6.66,5.12,2.88,3.15,25.44,26.9);
  kit.material='gravel';
  box(6.66,5.12,2.95,3.21,26.9,27.15);
  for (const [u,v,top] of [[1.38,3.21,27.76],[11.52,3.39,28.66]]) {
    const p=f.at(u,0,-v);
    kit.material='stoneOld';
    turned(kit,p.x,p.z,[[.85,h.foot],[.85,top-.34],[.98,top-.19],[.98,top],[0,top]],detail===2?10:20);
    if(detail!==2) for(let i=0;i<10;i++) {
      const t=i*Math.PI/5;
      box(u+.84*Math.cos(t),v+.84*Math.sin(t),.25,.25,top,top+.29);
    }
  }
}

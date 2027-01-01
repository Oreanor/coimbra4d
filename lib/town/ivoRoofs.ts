import type { House, P, CompoundRoof, RoofPlane } from './city.ts';

const plots=new Set([1296979184,1844320318,371474896,2048647528,1622878528,1056053046,922529703,1028463482,677950426,1507767100,2012369423,1644584227]);

// Rua do Arco do Ivo, 2026. Street measurements are retained below
// the two recessed storeys. Planes start at the first corner of each roof.
export function ivoPlot(h:House): House {
  if (!plots.has(h.seed) || !h.outline || h.streetWalls || h.courts || h.adjoining) return h;
  const r=h.outline,[a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const v=(u:number,t:number):P=>[(u*x+t*z)/l,(u*z-t*x)/l];
  const at=(u:number,t:number):P=>{
    const [dx,dz]=v(u,t);return [a[0]+dx,a[1]+dz];
  };
  const stack=(u:number,t:number,w:number,d:number,y:number)=>({
    chimney:true,ring:[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)],plane:[0,0,y] as RoofPlane,
  });
  if (h.lidar && !h.front && r.length===4 && !h.lidar.compound && !h.lidar.planes && !h.lidar.parts) {
    if (h.seed===1844320318 && h.lidar.eaves===29.1 && h.outline[0][0]===-369.3)
      return {...h,lidar:{...h.lidar,eaves:28.57,ridge:29.36,compound:{
        slopes:[[-.2113,-.3031,28.5712],[.17,.2436,29.9842]],groups:[[0,1]]}}};
    if (h.seed===1296979184 && h.lidar.eaves===28.1 && h.outline[0][0]===-385.2) {
      return {...h,lidar:{...h.lidar,compound:{
        slopes:[[.198,-.285,28.48],[-.378,.3863,30.5455],[-.32,-.25,28.05],[.3,.24,32.74]],
        groups:[[0,1,2,3]],caps:[stack(1.48,6.12,.84,.83,29.78),stack(1.69,9.73,2.1,.71,31.16)]}}};
    }
  }
  if (h.lidar) return h;
  const survey=(eaves:number,ridge:number,roof:CompoundRoof):House=>({...h,front:{...h.front!,
    profile:{eaves,ridge,fullDepth:true,measured:{outline:r,roof}}}});
  const inset=(depth:number,k:number,level:number,eaves:number,ridge:number,roof:CompoundRoof):House=>{
    const cut=(p:P,q:P):P=>{
      const t=([u,w]:P)=>((u-a[0])*z-(w-a[1])*x)/l;
      const f=(depth-t(p))/(t(q)-t(p));
      return [p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1])];
    };
    const line:[P,P]=[cut(a,r[r.length-1]),cut(r[k],r[k+1])];
    const slopes=roof.slopes.map(([u,w,y]):RoofPlane=>[u,w,y+u*(line[0][0]-a[0])+w*(line[0][1]-a[1])]);
    return {...h,front:{...h.front!,profile:{eaves,ridge,ledge:{level,line},
      measured:{outline:[...line,...r.slice(k+1)],roof:{...roof,slopes}}}}};
  };
  switch(h.seed) {
    case 371474896:
      if (!h.front && r.length===4 && b[0]===-397.5 && a[1]===-276.6)
        return {...h,floors:1,adjoining:[{edge:0,start:2.31,end:l,top:22.55}],lidar:{eaves:22.07,ridge:23.6,compound:{
          slopes:[[-.1834,.2147,22.0687]],groups:[[0]]}}};
      break;
    case 2048647528:
      if (!h.front && r.length===4 && a[0]===-390.7)
        return {...h,adjoining:[{edge:2,start:0,end:4.83,top:22.12}],lidar:{eaves:22.42,ridge:22.55,compound:{
          slopes:[[-.0131,.0231,22.416]],groups:[[0]],finish:'tile'}}};
      break;
    case 1622878528:
      if (!h.front && r.length===4 && a[0]===-372.1)
        return {...h,lidar:{eaves:26.55,ridge:28.14,compound:{
          slopes:[[.175,.2695,26.5521],[-.1123,-.1717,29.0581]],groups:[[0,1]]}}};
      break;
    case 1056053046:
      if (h.front?.wall==='wine' && !h.front.profile && a[0]===-388.4)
        return survey(26.42,27.34,{slopes:[[-.0933,-.1026,26.4197],[.1022,.0914,28.1347]],groups:[[0,1]]});
      break;
    case 1644584227:
      // 6680 has no roof: a yard behind the old street wall. The strip beside 5993 lies under that house's roof (ticket 34).
      if (!h.front && r.length===4 && a[0]===-382) {
        const [,,c]=r, off=(p:P,k:number,m:number):P=>[p[0]-.815*k-.58*m,p[1]-.58*k+.815*m];
        const p=off(b,.7,0), plane=(dx:number,dz:number,y:number):RoofPlane=>[dx,dz,y+dx*(p[0]+378.8)+dz*(p[1]+276.1)];
        return {...h,lidar:{eaves:26.8,ridge:26.9,parts:[
          {ring:[a,b,p,off(a,.7,0)],edges:[0,-1,-1,-1],eaves:26.8,ridge:26.8,planes:[[0,0,26.8]],finish:'gravel'},
          {ring:[p,c,off(c,0,1.6),off(p,0,1.6)],edges:[-1,-1,-1,-1],eaves:26,ridge:27.4,
            planes:[plane(-.2477,-.1729,25.94),plane(.2876,.1793,28.92)]},
        ]}};
      }
      break;
    case 2012369423:
      if (!h.front && r.length===4 && a[0]===-369.7)
        // The laser and both CMC photos: a terrace at 30.9 m over the whole plot, not a shed (ticket 34).
        return {...h,floors:4,adjoining:[{edge:0,start:0,end:l,top:28.4}],lidar:{eaves:30.9,ridge:30.9,
          compound:{slopes:[[0,0,30.9]],groups:[[0]],finish:'gravel'}}};
      break;
    case 1028463482:
      if (h.front?.profile?.eaves===24.2 && a[0]===-378.4)
        return {...survey(23.86,25.61,{slopes:[[.2558,.2852,23.6637],[-.2246,-.279,27.3552],
          [.1923,-.0891,23.9981]],groups:[[0,1],[2]]}),adjoining:[{edge:2,start:.96,end:3.94,top:23.32}]};
      break;
    case 922529703:
      if (h.front?.profile?.eaves===31.2 && a[0]===-382.5)
        return {...survey(30.65,32.4,{slopes:[[.3252,.3424,30.6242],[-.2809,-.3331,34.0037]],
          groups:[[0,1]],caps:[stack(.71,5.86,.8,.71,32.81)]}),
          adjoining:[{edge:2,start:0,end:2.4,top:29.3}]};
      break;
    case 677950426:
      if (h.front?.setbackDepth===2.6 && !h.front.profile && a[0]===-393 && r.length===8)
        return {...inset(2.07,1,27.52,30.04,31.61,{slopes:[[-.231,-.2424,29.3437],[.2603,.2518,33.8998]],
          groups:[[0,1]],caps:[stack(4.44,2.38,1.08,1.36,31.92)]}),
          adjoining:[{edge:6,start:0,end:1.35,top:30.44}]};
      break;
    case 1507767100:
      if (h.front?.setbackCorner===8 && h.front.profile?.eaves===28 && a[0]===-386.6 && r.length===9)
        return {...inset(5.43,3,24.94,28.35,31.38,{slopes:[[.2434,.2049,26.6862]],groups:[[0]],finish:'slate',
          panels:[{kind:'skylight',corner:at(.03,11.38),across:v(.75,0),up:v(0,.84)}]}),
          adjoining:[{edge:7,start:0,end:2.38,top:31.2},{edge:5,start:0,end:4.9,top:32.25}]};
      break;
  }
  return h;
}

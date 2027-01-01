import type { House, P, CompoundRoof, RoofPanel, RoofPlane, RoofPart } from './city.ts';

const surveyed=new Set([1454653228,240575626,1493369493,1809117808,2088772404,276284582,1910951792]);
// Couraça de Lisboa, even side, 2026. Roof planes relative to the
// measured northern edge. The entrance level does not set the height
// of the much lower additions overlooking the river.
export function couracaSouth(h:House): House {
  if (!surveyed.has(h.seed) || !h.front || h.front.profile || !h.outline || h.lidar || h.streetWalls || h.courts) return h;
  const [a,b,c,d,e,f,g,k]=h.outline;
  const front=h.front,outline=h.outline;
  const source:P=h.seed===2088772404 ? [32.4,275.5] : h.seed===1910951792 ? [70.9,265.8] : a;
  const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const v=(u:number,t:number):P=>[(x*u+z*t)/l,(z*u-x*t)/l];
  const local=(u:number,t:number):P=>{
    const [dx,dz]=v(u,t);return [source[0]+dx,source[1]+dz];
  };
  const mix=(p:P,q:P,t:number):P=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
  const box=(u:number,t:number,w:number,r:number)=>[
    local(u,t),local(u+w,t),local(u+w,t+r),local(u,t+r)
  ];
  const panel=(u:number,t:number,w=.72,r=.84,count=1):RoofPanel=>({
    kind:'skylight',corner:local(u-w/2,t-r/2),across:v(w,0),up:v(0,r),count
  });
  const stack=(u:number,t:number,y:number,w=.56,r=.63)=>({
    chimney:true,ring:box(u-w/2,t-r/2,w,r),plane:[0,0,y] as RoofPlane,inferred:true
  });
  const plane=(p:P,[dx,dz,y]:RoofPlane):RoofPlane=>
    [dx,dz,y+dx*(p[0]-source[0])+dz*(p[1]-source[1])];
  const measured=(eaves:number,ridge:number,roof:CompoundRoof):House=>({...h,front:{...front,
    profile:{eaves,ridge,fullDepth:true,measured:{outline,roof:{...roof,slopes:roof.slopes.map(q=>plane(a,q))}}}
  }});
  const wings=(eaves:number,ridge:number,parts:RoofPart[]):House=>({...h,front:{...front,
    profile:{eaves,ridge,fullDepth:true,parts}
  }});
  switch(h.seed) {
    case 1454653228: {
      if (a[0]!==-45 || outline.length!==6) break;
      const p=mix(b,c,.692),q=local(5.42,11.91),r=mix(f,e,.858);
      return wings(83.12,86.05,[
        {ring:[a,b,p,q,r,f],edges:[0,1,-1,-1,4,5],eaves:83.12,ridge:86.05,
          planes:[[.0341,-.4141,88.4403],[-.0155,.4166,83.3892]],
          panels:[...[-7.26,-4.95,-2.61].flatMap(u=>[panel(u,1.36,.74,1.03),panel(u+.42,10.43,.72,-.99)]),
            panel(-8.13,9.21,.63,-.88),panel(6.52,7.53,.81,-.8),panel(9.58,7.39,.83,-.8),panel(13.14,7.22,.71,-.87)],
          caps:[stack(5.28,8.52,85.94,.76,.9)]},
        {ring:[p,c,d,q],edges:[1,2,-1,-1],eaves:73.06,ridge:73.13,planes:[[0,0,73.1]],finish:'gravel'},
        {ring:[q,d,e,r],edges:[-1,3,4,-1],eaves:76.15,ridge:76.18,planes:[[0,0,76.16]],finish:'white'}
      ]);
    }
    case 240575626: {
      if (a[0]!==-59.6 || outline.length!==8) break;
      // The step to the low wings follows the edge seen by the laser and in the photo of 2025 (ticket 230).
      const p=mix(d,e,.19),q:P=[-66,309.3],r=mix(a,k,.91);
      return wings(81.06,82.88,[
        {ring:[a,b,c,d,p,q,r],edges:[0,1,-1,3,-1,-1,7],eaves:81.06,ridge:82.88,
          // The last plane keeps the flatter south-eastern tail off the northern eave (ticket 1056).
          planes:[[-.0333,.3047,81.211],[.0442,-.3025,84.569],[0,-.1,82.4],[3,5,45.9]],groups:[[0,1],[2,3]]},
        {ring:[p,e,f,g,q],edges:[3,4,5,-1,-1],eaves:74.42,ridge:75.09,
          planes:[plane(p,[.022,-.1361,76.5816])],panels:[panel(7.96,13.43,1.12,-.94)]},
        {ring:[q,g,k,r],edges:[-1,6,7,-1],eaves:77.33,ridge:77.62,planes:[plane(q,[.0041,-.0969,78.771])]}
      ]);
    }
    case 1493369493:
      if (a[0]===-70.5) return measured(76.45,79.18,{
        slopes:[[.0149,.6201,76.355],[.0403,-.5526,82.425],
          // The western end is a gable wall over a flat strip, laser of 2024 (ticket 1056).
          [0,0,76.5],[7,0,177.5],
          // The hip against 2335, off the laser of 2024: 77.3 at 2 m from the wall, 78.8 at 5 m.
          // The last plane keeps the flat strip at the western end.
          [-.4995,-.0974,76.779],[-1,0,63.9]],groups:[[0,1,3,4],[2,5]]
      });
      break;
    case 1809117808:
      if (a[0]===-19) return measured(83.93,88.73,{
        slopes:[[.1502,.4615,83.9269],[-.0932,-.3581,92.0254]],groups:[[0,1]],
        panels:[panel(2.42,3.98,.8,.88)],caps:[stack(1.48,8.43,89.34,.83,.94),stack(14.34,12.42,89.2)]
      });
      break;
    case 2088772404:
      if (a[0]===32.5 || a[0]===32.4) return measured(94.46,97.83,{
        slopes:[[.1004,.3957,94.3828],[-.0888,-.3433,100.6876]],groups:[[0,1]],
        panels:[panel(2,6.99),panel(10.43,5.51,.91,1),panel(2,12.42,1.11,-.94),
          panel(8.81,12.44,1.1,-.95),panel(6.36,9.6,.98,-2.6,2),panel(17.39,9.33,1.39,-1.43)],
        caps:[{ring:box(13.24,11.63,5.94,2.95),plane:[0,0,96.98],tiled:true},
          stack(6.28,4.26,98.8,1.72,.5),stack(11.2,14.41,97.1)]
      });
      break;
    case 276284582:
      if (a[0]===46.2) return measured(96.86,100.39,{
        slopes:[[.102,.4068,96.8456],[-.085,-.3377,103.1977]],groups:[[0,1]],
        panels:[panel(11.77,5.59),panel(12.43,10.13,.77,-.94)],
        caps:[{ring:box(1.8,11.87,7.82,2.88),plane:[0,0,97.16],sunken:true},
          stack(11.45,15.46,99.5,.8,.66)]
      });
      break;
    case 1910951792:
      if (a[0]===70.9 || a[0]===71.3) return measured(95.2,99.22,{
        slopes:[[-.1707,-.5711,102.9664],[.1703,.5749,95.2127],[-.1171,-.3422,100.2272],
          [.5679,-.16,106.4486],[0,0,95.02]],groups:[[0,1,3],[1,2,3],[4]],
        panels:[...[1.37,6.89,10.68].flatMap(u=>[3.32,5.47,7.54,9.52].map(t=>panel(u,t,.82,t<6?.93:-.93))),
          panel(15.65,7.38,.8,-.92),panel(15.65,5.27,.8,.92)]
      });
      break;
  }
  return h;
}

import type { House, P, RoofPanel, RoofPlane } from './city.ts';

const lots = new Set([1280026465,1561015951,1939715407,1664257861,354646459,1913514784,1793488419,2096590429,1375731365,563445070,932016574]);

// Beco do Forno (2026). DGT planes are relative to the first vertex.
// Keep the doors and abutments surveyed from the adjoining alleys.
export function fornoPlot(h: House): House {
  if (!lots.has(h.seed) || !h.outline || h.front || h.streetWalls || h.lidar?.parts || h.lidar?.planes) return h;
  const [a,b,c,d,e,f,g,k] = h.outline;
  const mix = (x:P,y:P,t:number):P => [x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t];
  const local = (u:number,v:number):P => {
    const x=b[0]-a[0], z=b[1]-a[1], l=Math.hypot(x,z);
    return [a[0]+(x*u+z*v)/l,a[1]+(z*u-x*v)/l];
  };
  const light = (u:number,v:number,w:number,r:number):RoofPanel => {
    const corner=local(u,v), x=local(u+w,v), y=local(u,v+r);
    return {kind:'skylight',corner,across:[x[0]-corner[0],x[1]-corner[1]],up:[y[0]-corner[0],y[1]-corner[1]]};
  };
  const at = (p:P, [x,z,y]:RoofPlane):RoofPlane => [x,z,y+x*(p[0]-a[0])+z*(p[1]-a[1])];
  switch (h.seed) {
    case 1280026465: { // 3504. Low returns at the rear of the court.
      if (h.lidar || h.outline.length!==8 || h.floors!==4) break;
      const p=mix(b,c,.665), q=mix(b,c,.79);
      return {...h,floors:2,lidar:{eaves:27.3,ridge:29.72,parts:[
        {ring:[a,b,p,g,k],edges:[0,1,-1,6,7],eaves:27.3,ridge:29.72,
          planes:[[-.2097,-.415,31.1444],[.2475,.5212,27.6744]]},
        {ring:[p,q,e,f,g],edges:[1,-1,4,5,-1],eaves:25.04,ridge:25.4,planes:[[0,-.08,25.25]]},
        {ring:[q,c,d,e],edges:[1,-1,3,-1],eaves:22.3,ridge:23.71,planes:[[0,.46,22.3]]}
      ]}};
    }
    case 1561015951: { // 2145. Two ridges and the taller transverse strip.
      if (h.lidar || h.outline.length!==8 || h.floors!==4) break;
      const p=mix(d,e,.515),q=mix(e,f,.515),r=mix(p,g,.654);
      return {...h,floors:2,lidar:{eaves:26.8,ridge:31.36,parts:[
        {ring:[a,b,c,d,p,r,g,k],edges:[0,-1,-1,3,-1,-1,-1,7],eaves:26.8,ridge:29.18,
          planes:[[-.4527,.187,26.6761],[.4951,-.2044,31.7874],[-.1929,-.3014,27.2014]]},
        {ring:[p,e,q,r],edges:[3,-1,-1,-1],eaves:27.1,ridge:29.31,
          planes:[at(p,[-.779,.3097,20.2586]),at(p,[.8626,-.3356,39.3731])],
          panels:[10,11,12,13,14].map(u=>light(u,9.25,.68,.94))},
        {ring:[r,q,f,g],edges:[-1,-1,-1,-1],eaves:29,ridge:31.36,planes:[at(r,[.1942,.3735,32.7157])]}
      ]}};
    }
    case 1939715407: // 3997. The pair of darker rectangles is visible only in 2025.
      if (!h.lidar && h.floors===4) return {...h,floors:2,adjoining:[...(h.adjoining??[]),{edge:0,start:0,end:7.18,top:35.62},{edge:4,start:0,end:1.67,top:26.03}],lidar:{eaves:27.04,ridge:30.08,compound:{
        slopes:[[.1617,.4771,32.9631],[-.158,-.4699,27.1884]],groups:[[0,1]],
        panels:[light(3.13,4.43,.93,.91),light(3.13,6.99,.93,.91)]
      }}};
      break;
    case 1664257861: // 7701
      if (!h.lidar && h.floors===4) return {...h,floors:3,adjoining:[...(h.adjoining??[]),{edge:2,start:0,end:4.16,top:31.26}],lidar:{eaves:28.66,ridge:31.14,planes:[[-.1368,-.3683,28.6661]]}};
      break;
    case 354646459: { // 5122. Hipped front, higher single pitch at the back.
      if (h.lidar?.eaves!==31.5 || h.lidar.compound) break;
      const p=mix(b,c,.63),q=mix(a,d,.556);
      return {...h,lidar:{...h.lidar,eaves:31.18,ridge:35.21,parts:[
        {ring:[a,b,p,q],edges:[0,1,-1,3],eaves:31.18,ridge:32.56,
          planes:[[-.3313,.1072,33.1881],[.3675,-.1917,31.2579],[-.183,-.337,31.23]]},
        {ring:[q,p,c,d],edges:[-1,1,2,3],eaves:32.71,ridge:35.21,windowSpan:{edge:2,start:0,end:0,above:27.43},planes:[at(q,[.3341,-.1993,32.7003])]}
      ]}};
    }
    case 1913514784: // 6156
      if (h.lidar?.eaves===30.4 && !h.lidar.compound) return {...h,lidar:{...h.lidar,eaves:29.68,ridge:33.48,compound:{
        slopes:[[.2779,.4382,29.7973]],groups:[[0]],panels:[light(.99,5.08,1.05,.96)]
      }}};
      break;
    case 1793488419: // 4080
      if (h.lidar?.eaves===28.2 && !h.lidar.compound) return {...h,adjoining:[...(h.adjoining??[]),{edge:3,start:0,end:8.26,top:27.78}],lidar:{...h.lidar,eaves:27.99,ridge:30.61,compound:{
        slopes:[[.165,.4143,28.0746],[-.1697,-.4903,32.9811],[.4165,-.1538,33.2513],[-.45,.176,28.16]],
        groups:[[0,1,2,3]],panels:[light(4.63,3.8,.85,.82)],
        caps:[{ring:[local(8.44,5.19),local(9.4,5.19),local(9.4,5.91),local(8.44,5.91)],plane:[0,0,30.43],chimney:true,inferred:true}]
      }}};
      break;
    case 932016574: // 6154. Stack on the hip, close to the adjoining plot.
      if (h.lidar?.eaves===33.1 && !h.lidar.compound) return {...h,lidar:{...h.lidar,eaves:32.64,ridge:34.04,compound:{
        slopes:[[.1271,.2703,32.6454],[-.1292,-.3075,35.4276],[.2248,-.15,34.4702]],
        groups:[[0,1,2]],caps:[{ring:[[-349.03,120.46],[-349.76,120.76],[-349.58,121.67],[-348.78,121.35]],
          plane:[0,0,34.82],chimney:true,inferred:true}]
      }}};
      break;
    case 2096590429: // 2707
      if (h.lidar?.eaves===25.41 && h.lidar.compound && !h.lidar.compound.caps) return {...h,adjoining:[...(h.adjoining??[]),{edge:2,start:0,end:1.67,top:27.35}],lidar:{...h.lidar,compound:{
        ...h.lidar.compound,panels:[light(4.91,11.67,1.84,1.36)],
        caps:[1.85,3.85].map(u=>({ring:[local(u-.21,1.14),local(u+.21,1.14),local(u+.21,1.62),local(u-.21,1.62)],
          plane:[0,0,u<3?28.29:29.3],chimney:true,inferred:true}))
      }}};
      break;
    case 1375731365: // 2639, back wall against the west end of the next row.
      if (h.lidar?.eaves===31.22 && !h.adjoining?.some(r=>r.edge===2))
        return {...h,adjoining:[...(h.adjoining??[]),{edge:2,start:0,end:6.93,top:32.05}]};
      break;
    case 563445070: // 7268
      if (h.lidar?.eaves===33.7 && !h.adjoining)
        return {...h,adjoining:[{edge:2,start:0,end:3.14,top:33.06},{edge:4,start:0,end:1.67,top:31.84}]};
      break;
  }
  return h;
}


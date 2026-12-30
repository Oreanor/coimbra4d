import type { House, P, RoofPanel } from './city.ts';

// Rua da Gala, 2026. CMC 2021/24 and DGT. Each wing owns its own plane origin.
const along=(a:P,b:P,t:number):P=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const light=(corner:P,across:P,up:P):RoofPanel=>({kind:'skylight',corner,across,up});

export function galaPlot(h: House): House {
  if (h.seed===1719648163 && h.front?.profile?.eaves===28.17 &&
      h.front.profile.measured && !h.front.profile.measured.adjoining && !h.adjoining) {
    const profile=h.front.profile;
    return {...h,front:{...h.front,profile:{...profile,measured:{
      ...h.front.profile.measured,adjoining:[
        {edge:2,start:1.35,end:4.82,top:25.62},
        {edge:2,start:4.82,end:8.04,top:26.94},
      ],
    }}}};
  }
  if (!h.outline || h.adjoining || h.streetWalls || h.lidar?.parts || h.lidar?.planes ||
      h.lidar?.compound || h.front?.profile?.measured || h.front?.profile?.parts) return h;
  const [a,b,c,d,e,f]=h.outline;
  switch(h.seed) {
    case 1188938295: {
      if (h.front || h.lidar || h.outline.length!==5) break;
      const west=along(a,b,.65), east=along(c,d,.205);
      const sheet=(x:number,z:number):[number,number,number] =>
        [x,z,26.39+.274*(x-a[0])-.072*(z-a[1])];
      return {...h,floors:2,adjoining:[
        {edge:0,start:0,end:12.12,top:31.1},{edge:2,start:0,end:11.59,top:29.25},
        {edge:3,start:0,end:5.82,top:27.3},{edge:4,start:0,end:1.67,top:31.4},
      ],lidar:{eaves:26.34,ridge:28.43,parts:[
        {ring:[a,west,east,d,e],edges:[0,-1,2,3,4],eaves:26.34,ridge:28.43,
          finish:'gravel',planes:[[.274,-.072,26.336]],
          panels:[light([-412.35,-96.8],[-.13,-.45],[1.08,-.32])],
          covers:[{finish:'white',corners:[sheet(-413.67,-93.57),sheet(-413.18,-91.54),
            sheet(-409.27,-92.39),sheet(-409.78,-94.47)]}]},
        {ring:[west,b,c,east],edges:[0,1,2,-1],eaves:25.58,ridge:25.58,
          finish:'white',planes:[[0,0,25.58]],storeys:[3.35,3.22],
          masonry:[{ring:[b,c,along(c,east,.08),along(b,west,.045)],bottom:25.53,top:26.52}]},
      ]}};
    }
    case 1503164104: {
      if (h.front || h.lidar?.eaves!==25.6 || h.outline.length!==6) break;
      const p=along(c,d,.49);
      return {...h,adjoining:[
        {edge:0,start:0,end:6.18,top:27.9},{edge:1,start:0,end:5.83,top:28.45},
        {edge:2,start:0,end:10.67,top:29.29},{edge:4,start:0,end:5.15,top:26.72},
      ],lidar:{...h.lidar,eaves:25.04,ridge:27.75,parts:[
        {ring:[a,b,c,p],edges:[0,1,2,-1],eaves:25.04,ridge:27.75,planes:[[.343,-.104,25.046]]},
        {ring:[a,p,d,e,f],edges:[-1,2,3,4,5],eaves:26.6,ridge:27.75,
          planes:[[.078,.007,26.947]],storeys:[3.78,3.69],
          panels:Array.from({length:5},(_,i)=>light([-421.74+.39*i,-108.33+.86*i],
            [.29,.68],[3.81-.13*i,-1.23+.03*i]))},
      ]}};
    }
    case 365773673: {
      if (h.front?.profile?.eaves!==30.2 || h.outline.length!==4) break;
      const p=along(b,c,.8),q=along(d,a,.16);
      return {...h,adjoining:[{edge:2,start:0,end:6.18,top:26.89}],
        front:{...h.front,profile:{eaves:31.4,ridge:33.25,fullDepth:true,parts:[
          {ring:[a,b,p,q],edges:[0,1,-1,3],eaves:31.4,ridge:33.25,
            planes:[[.32,-.226,31.453],[-.29,.193,34.735]],
            panels:[light([-424.84,-98.51],[.48,.65],[.74,-.53])],
            caps:[{chimney:true,inferred:true,plane:[0,0,33.85],
              ring:[[-424.61,-99.78],[-424.33,-99.43],[-423.97,-99.7],[-424.26,-100.08]]}]},
          {ring:[p,c,d,q],edges:[1,2,3,-1],eaves:27.61,ridge:28.05,
            windowSpan:{edge:2,start:0,end:0,above:26.89},planes:[[-.156,.067,27.88]]},
        ]}}};
    }
    case 5370516:
      if (h.front?.profile?.eaves===31.1 && h.outline.length===4) return {
        ...h,adjoining:[{edge:2,start:0,end:5.51,top:26.67}],
        front:{...h.front,profile:{eaves:30.98,ridge:32.75,fullDepth:true,
          measured:{outline:h.outline,roof:{
            slopes:[[.374,-.204,31.196],[-.394,.156,34.253]],groups:[[0,1]],
            panels:[light([-421.92,-93.23],[.41,.57],[.61,-.43]),
              light([-418.86,-93.22],[-.39,-.62],[-.58,.36])],
          }}}},
      };
  }
  return h;
}

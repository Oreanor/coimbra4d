import type { House, P } from './city.ts';

// Rua do Carmo, CMC 2021/24 and DGT. Each pitch starts at its own ring origin.
export function carmoPlot(h: House): House {
  if (!h.outline || h.front || h.streetWalls || h.lidar?.compound || h.lidar?.parts ||
      h.lidar?.parapets) return h;
  switch (h.seed) {
    case 1817742002: {
      if (h.lidar || h.outline.length!==6) break;
      const [a,b,c,d,e,f]=h.outline;
      const side=(t:number):P=>[b[0]+t*(c[0]-b[0]),b[1]+t*(c[1]-b[1])];
      const p=side(.46), q=side(.74);
      const r:P=[(d[0]+e[0])/2,(d[1]+e[1])/2];
      return {...h,floors:2,lidar:{eaves:25.37,ridge:28.23,parts:[
        {ring:[a,b,p,e,f],edges:[0,1,-1,4,5],eaves:25.37,ridge:28.23,
          planes:[[.351,.357,25.37]],overhang:[[-426.9,-393.5],[-434.2,-386.2]]},
        {ring:[e,p,q,r],edges:[-1,1,-1,3],eaves:25.29,ridge:26.71,
          planes:[[-.284,-.159,26.34]]},
        {ring:[r,q,c,d],edges:[-1,1,2,3],eaves:22.8,ridge:22.8,
          finish:'gravel',planes:[[0,0,22.8]],
          masonry:[{ring:[r,[-424.14,-383.36],[-421.84,-380.86],d],bottom:22.78,top:25.61}],
          covers:[{finish:'white',corners:[[-424.04,-383.24,25.53],[-425.12,-382.16,25.53],
            [-423.76,-379.12,25.53],[-421.84,-381.04,25.53]]}]},
      ]}};
    }
    case 803361886: {
      if (h.lidar?.planes || h.lidar?.eaves!==24 || h.outline.length!==4) break;
      const outlet=(x:number,z:number):P[]=>[
        [x-.85,z+.015],[x-.23,z+.815],[x+.85,z-.015],[x+.23,z-.815],
      ];
      return {...h,lidar:{...h.lidar,eaves:23.4,ridge:26.3,compound:{
        slopes:[[.418,.444,23.4],[.411,-.373,29.59],[-.231,-.289,27.303],[-.266,.212,23.935]],
        groups:[[0,1,2,3]],
        caps:[{ring:outlet(-421.36,-385.72),plane:[0,0,26.27],chimney:true},
          {ring:outlet(-420.28,-386.55),plane:[0,0,26.27],chimney:true}],
      }}};
    }
    case 1141930388: {
      if (h.lidar?.planes?.length!==2 || h.lidar.ridge!==30.57) break;
      const {planes,...profile}=h.lidar;
      return {...h,lidar:{...profile,compound:{
        slopes:planes,groups:[[0,1]],
        panels:[{kind:'skylight',corner:[-434.12,-381.56],across:[.51,-.47],up:[.51,.56]}],
        caps:[{ring:[[-431.24,-379.85],[-430.82,-379.31],[-430.26,-379.75],[-430.68,-380.29]],
          plane:[0,0,32.2],chimney:true,inferred:true}],
      }}};
    }
  }
  return h;
}

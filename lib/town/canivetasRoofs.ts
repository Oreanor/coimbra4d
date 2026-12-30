import type { House } from './city.ts';

// Beco das Canivetas, dossier 116. Elevations at the first outline vertex.
export function canivetasPlot(h: House): House {
  if (!h.outline || h.adjoining || h.streetWalls || h.lidar?.compound || h.lidar?.parts || h.lidar?.planes) return h;
  if (h.seed===1855704811 && h.front?.from===2026 && !h.front.profile && !h.lidar) {
    // Adelino Veiga corner. The taller returns beyond the party wall are next door.
    return {...h,front:{...h.front,profile:{eaves:27.42,ridge:29.05,fullDepth:true,
      measured:{outline:h.outline,adjoining:{edge:2,start:0,end:4.12,top:26.34},roof:{
        slopes:[[.32,-.04,28.96],[-.10,.33,27.42]],groups:[[0,1]],
        panels:[{kind:'skylight',corner:[-365.89,-14.62],across:[.58,.08],up:[-.09,.64]}],
      }},
    }}};
  }
  if (h.front) return h;
  switch (h.seed) {
    case 921989264:
      if (!h.lidar) return {...h,floors:2,adjoining:[{edge:2,start:0,end:9.15,top:27.2}],
        lidar:{eaves:25.04,ridge:27.13,compound:{
        slopes:[[.313,.003,25.04]],groups:[[0]],
        panels:[{kind:'skylight',corner:[-365.61,2.32],across:[-.04,-.43],up:[.48,-.04]}],
      }}};
      break;
    case 1017530383:
      if (h.lidar?.eaves===29.7) return {...h,
        adjoining:[{edge:2,start:0,end:4.63,top:27.1},{edge:4,start:0,end:2.26,top:26.99}],
        lidar:{...h.lidar,eaves:29.2,ridge:31.43,compound:{
        slopes:[[.51,-.034,29.24],[-.31,-.033,32.74]],groups:[[0,1]],
        panels:[{kind:'skylight',corner:[-357.1,3.54],across:[-.11,1.44],up:[-2.31,-.18]}],
      }}};
      break;
    case 870033496:
      if (h.lidar?.eaves===27.9) return {...h,
        adjoining:[{edge:2,start:0,end:1.49,top:27.1}],
        lidar:{...h.lidar,eaves:27.03,ridge:29.04,planes:[[.38,-.045,27.16],[-.41,.054,30.77]]}};
      break;
    case 2113973591:
      if (!h.lidar) return {...h,floors:2,adjoining:[{edge:2,start:0,end:6.07,top:33}],
        lidar:{eaves:26.65,ridge:28.34,compound:{
        slopes:[[-.286,.066,26.67]],groups:[[0]],finish:'gravel',
      }}};
      break;
    case 1306496740:
      if (!h.lidar) return {...h,floors:3,adjoining:[{edge:2,start:0,end:4.59,top:29}],
        lidar:{eaves:28.61,ridge:30.17,compound:{
        slopes:[[-.238,.066,28.63]],groups:[[0]],
        caps:[{ring:[[-370.18,13.69],[-370.03,14.33],[-369.34,14.17],[-369.49,13.53]],
          plane:[0,0,30.86],chimney:true,inferred:true}],
      }}};
  }
  return h;
}

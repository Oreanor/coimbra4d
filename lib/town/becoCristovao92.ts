import type { House, P, RoofPart } from './city.ts';

// Beco de São Cristóvão, dossier 92. Only the modern survey.
function lowerCourt(r: P[]): RoofPart[] {
  const [a,b,c,d,e,f,g,h,i,j,k,l]=r;
  const p:P=[-220.12,193.13], q:P=[-219.96,197.7];
  return [
    {ring:[a,b,c,p,l],edges:[0,1,-1,-1,11],eaves:65.44,ridge:67.58,
      planes:[[-.67,.07,65.35],[.69,-.09,69.96]]},
    {ring:[c,d,e,f,g,h,i,p],edges:[2,3,4,5,6,7,-1,-1],eaves:63.93,ridge:66.25,
      storeys:[2.78,2.59],
      planes:[[.46,-.02,68.51],[-.44,.012,64.04],[-.012,-.459,67.49]]},
    {ring:[p,i,j,q],edges:[-1,8,9,-1],eaves:63.9,ridge:64.1,
      storeys:[2.75,2.59],planes:[[.08,.01,64.03]],
      panels:[{kind:'skylight',corner:[-221.87,196.84],across:[0,-1.34],up:[.98,0]}]},
    {ring:[p,q,k,l],edges:[-1,9,10,-1],eaves:67.9,ridge:70.1,
      storeys:[4.75,4.59],planes:[[.88,-.08,68.54]],
      caps:[{chimney:true,plane:[0,0,70.65],ring:[
        [-219.76,193.41],[-219.7,194.01],[-219.06,193.97],[-219.12,193.37]]}]},
  ];
}

export function cristovaoPlot(h:House): House {
  if (!h.outline || h.front || h.lidar || h.streetWalls || h.adjoining) return h;
  switch(h.seed) {
    case 1420703648:
      if (h.outline.length===12) return {...h,floors:2,
        adjoining:[{edge:2,start:0,end:5.53,top:67.5},{edge:10,start:0,end:4.53,top:69.4}],
        lidar:{eaves:65.44,ridge:67.58,parts:lowerCourt(h.outline)}};
      break;
    case 404845053:
      return {...h,floors:2,lidar:{eaves:68.13,ridge:69.42,
        planes:[[.208,.007,68.38],[.02,.154,68.28]]}};
    case 298389796:
      return {...h,floors:2,lidar:{eaves:65.59,ridge:67.41,compound:{
        slopes:[[.327,-.035,65.72]],groups:[[0]],
        panels:[{kind:'skylight',corner:[-203.48,180.17],across:[-.14,-.59],up:[.66,-.16]}],
        caps:[{chimney:true,plane:[0,0,66.59],
          ring:[[-206.1,177.8],[-206.02,178.2],[-205.6,178.12],[-205.68,177.72]]}],
      }}};
    case 1274638367:
      return {...h,floors:1,lidar:{eaves:62.96,ridge:63.98,
        compound:{slopes:[[.153,-.016,63.77]],groups:[[0]]}}};
    case 1655069353:
      return {...h,front:{from:2026,wall:'red',band:'stone',frame:'white',bays:2,ground:'dw',
        rows:['ww','ww'],sides:{3:{ground:'w',rows:['w','w']}},roof:'eaves',
        profile:{eaves:70.36,ridge:73.13,fullDepth:true,measured:{outline:h.outline,roof:{
          slopes:[[-.154,-.471,70.15],[.107,.354,74.9]],groups:[[0,1]],
          caps:[
            {dormer:true,plane:[0,0,73.02],gable:.18,
              ring:[[-210.67,173.75],[-211.04,171.99],[-212.04,172.36],[-211.71,174.08]]},
            {chimney:true,plane:[0,0,72.09],
              ring:[[-211.81,175.45],[-211.69,175.9],[-211.26,175.78],[-211.39,175.31]]},
          ],
        }}}},
      };
    case 735967250:
      return {...h,floors:2,lidar:{eaves:67.88,ridge:67.88,
        compound:{finish:'gravel',slopes:[[0,0,67.88]],groups:[[0]]}}};
    case 2035572513:
    case 379813334: {
      // Open courts on both CMC flights. The remaining wall heights are estimates.
      const rear=h.seed===2035572513, level=rear?66.1:65.1;
      const wall={ground:'-',rows:[]};
      return {...h,floors:1,front:{from:2026,wall:'rubbleWarm',band:'rubbleGrey',bays:1,
        bare:true,retained:'level',roof:'flat',ground:'-',profile:{eaves:level,ridge:level},
        sides:rear?{1:wall,2:wall,3:wall,4:wall}:{1:wall,2:wall,3:wall},
        wallRemains:rear?{3:[.53,.61,.57]}:{0:[.29,.19,.08,0],3:[.43,.57,.29]},
      }};
    }
  }
  return h;
}

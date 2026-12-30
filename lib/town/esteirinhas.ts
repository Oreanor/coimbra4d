import type { House, HouseFront, P, RoofPanel, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';

// Rua das Esteirinhas. Camara Municipal inventories and repair photographs,
// matched against the DGT surfaces and the current 2026 parcel boundaries.
export function esteirinhasPlot(h:House):House {
  const r=h.outline;
  if (!r || h.front || h.streetWalls || h.courts || h.lidar?.parts ||
      ![1058406124,175176132,269838659,856931118,1564747922,331640775,
        788601148,1555732166,1545507424,327024407].includes(h.seed)) return h;
  const [a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const v=(u:number,t:number):P=>[(u*x+t*z)/l,(u*z-t*x)/l];
  const at=(u:number,t:number):P=>{
    const [dx,dz]=v(u,t);
    return [a[0]+dx,a[1]+dz];
  };
  const rect=(u:number,t:number,w:number,d:number)=>[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)];
  const light=(u:number,t:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:at(u-w/2,t-d/2),across:v(w,0),up:v(0,d),
  });
  const plaster:HouseFront={from:2026,wall:'white',band:'stoneOld',frame:'white',bare:true,
    pane:'casement',bays:3,shop:'timberDark',roof:'eaves'};
  if (h.seed===1058406124 && (a[0]===-225.8 || a[0]===-225.6) && h.floors===3) {
    // The survey donor can change independently of this building. Retain
    // the site of the attic opening even then, and refit the four planes.
    const dated=h.lidar?.compound;
    if (!dated && h.lidar?.eaves!==66.1) return h;
    const slopes:RoofPlane[]=[[.0108,.58,65.5348],[.5468,-.1736,65.759],
      [-.1471,-.5372,73.1472],[-.6876,.0685,76.1681]];
    const roof=dated??{slopes,groups:[[0,1,2,3]],caps:[{
      ring:[[-215.705,170.12],[-216.214,168.253],[-218.047,168.753],[-217.538,170.62]] as P[],
      plane:[0,0,68.3402] as RoofPlane,dormer:true,gable:.494,tiled:true,
    }]};
    return {...h,kind:'house',lidar:undefined,front:{...plaster,bays:5,pane:'sash',
      ground:'dddwd',pairedDoors:[1,2,3,5],entryWidths:{1:1.28,2:1.28,3:1.28,5:1.28},
      entryHeights:{1:2.79,2:2.79,3:2.79,5:2.79},
      entryColours:{1:'rust',2:'rust',3:'rust',5:'rust'},rows:['wwwww','wwwww'],
      profile:{eaves:65.34,ridge:68.96,measured:{outline:r,roof:{...roof,caps:[
        ...roof.caps??[],{ring:rect(10.25,7.16,2.1,.55),plane:[0,0,70.41],chimney:true},
      ],panels:[
        light(5.4,6.9,.56,.81),light(3.96,9.13,.53,.76),light(9.09,8.24,.68,.58),
      ]}}}}};
  }
  if (h.lidar?.planes || h.lidar?.compound) return h;
  if (h.seed===856931118 && a[0]===-221.5 && h.lidar?.eaves===69.5)
    return {...h,lidar:undefined,front:{...plaster,bays:4,ground:'wdw',sillLift:.46,rows:['wwww','wwww','wwwc'],
      profile:{eaves:69.45,ridge:71.19,measured:{outline:r,roof:{
        slopes:[[.1995,-.0617,69.4439],[-.0987,-.3084,72.3976]],groups:[[0,1]],
        caps:[{ring:rect(6.34,6.12,1.56,.55),chimney:true,plane:[0,0,71.57]},
          {ring:rect(3.81,6.89,.8,.56),chimney:true,plane:[0,0,72.18]}],
      }}}}};
  if (h.seed===175176132 && a[0]===-223.8 && h.lidar?.eaves===63.5)
    return {...h,floors:3,kind:'house',lidar:undefined,floor:h.floor-1.72,
      land:h.land?.map(q=>typeof q==='number' ? q+1.72 : q.map(y=>y+1.72)),
      adjoining:[{edge:0,start:0,end:5.58,top:69.1},{edge:2,start:0,end:2.02,top:65.29},
        {edge:3,start:0,end:3.34,top:60.81},{edge:3,start:3.34,end:7.52,top:58.93},
        {edge:4,start:0,end:2.39,top:62.15},{edge:6,start:0,end:4.14,top:64.42}],
      front:{...plaster,bays:3,ground:'--d',rows:['--w','--w'],pane:'sash',wall:'limeGrey',
        sides:{1:{ground:'dAd',entryHeads:'-a-',entryHeights:{2:2.55},groundWeights:[1,1.4,.8],rows:['wwww','wwww']}},
        profile:{eaves:63.54,ridge:66.03,measured:{outline:r,roof:{
          slopes:[[-.0533,.5682,66.9921],[.11,-.6433,64.9422],[.5195,.0727,70.346],[.0302,-.2003,64.2589]],
          groups:[[0,1,2],[3,0,2]],caps:[{ring:rect(-2.87,5.81,.59,.65),chimney:true,plane:[0,0,66.27]}],
        }}}}};
  if (h.seed===788601148 && a[0]===-214.2 && h.lidar?.eaves===67.5)
    return {...h,lidar:undefined,adjoining:[{edge:1,start:0,end:5.58,top:66.1},
      {edge:2,start:0,end:1.49,top:65.91},{edge:3,start:0,end:5.53,top:68.9}],
      front:{...plaster,wall:'limeCream',ground:'hddd',pairedDoors:[2,3,4],entryHeads:'---F',belts:'stoneOld',
        rows:['www','www'],profile:{eaves:66.72,ridge:69.28,measured:{outline:r,roof:{
          slopes:[[-.5674,.5001,66.6564],[-.1544,.137,66.7286]],groups:[[0],[1]],
          caps:[{ring:rect(5.19,.96,1.16,.41),chimney:true,plane:[0,0,69.2]}],
        }}}}};
  if (h.seed===269838659 && a[0]===-207.4 && !h.lidar && r.length===6) {
    // Only the strip next to the lane carries a roof. The rest of the
    // registered outline extends over the open garden behind it.
    const outline=[a,b,at(7.43,3.26),at(1.86,3.24)];
    return {...h,outline,d:3.26,land:[-.2,.9,1.7,.45],adjoining:[{edge:3,start:0,end:3.76,top:69.7}],
      lidar:{eaves:68.13,ridge:68.13,planes:[[0,0,68.13]]}};
  }
  if (h.seed===1564747922 && a[0]===-198.7 && h.lidar?.eaves===68.9)
    return {...h,adjoining:[{edge:2,start:0,end:6.71,top:71.15}],
      lidar:{eaves:68.62,ridge:70.48,planes:[[-.3691,.1278,68.6211],[.441,-.105,72.7153],[-.1373,.2058,69.7981]]}};
  if (h.seed===331640775 && a[0]===-202.3 && h.lidar?.eaves===70.7)
    return {...h,adjoining:[{edge:2,start:0,end:5.79,top:77.82}],lidar:{eaves:69.27,ridge:72.66,compound:{
      slopes:[[.4108,-.1713,69.253],[.0999,.3253,71.5896],[-.1266,-.3713,74.1238],[...v(0,1.2),67.65]],
      groups:[[0],[1,2,3]],caps:[{ring:rect(1.63,3.82,.57,.72),chimney:true,plane:[0,0,73.03]}],
    }}};
  if (h.seed===1555732166 && a[0]===-210.5 && !h.lidar)
    return {...h,floors:3,kind:'house',adjoining:[{edge:2,start:0,end:3.96,top:68.13}],
      lidar:{previous:2,eaves:67.73,ridge:70.09,planes:[[.3017,-.1711,67.5712]]}};
  if (h.seed===1545507424 && a[0]===-212.4 && !h.lidar)
    return {...h,floors:1,kind:'house',lidar:{previous:2,eaves:62.61,ridge:63.79,planes:[[.1677,-.0842,62.6119]]}};
  if (h.seed===327024407 && a[0]===-232.4 && !h.lidar)
    return {...h,adjoining:[{edge:2,start:0,end:3.82,top:63.35}],
      lidar:{eaves:56.63,ridge:57.29,planes:[[.1921,-.0138,56.5969]]}};
  return h;
}

export function esteirinhasLook(h:House,look:Look):Look {
  if (h.seed===175176132 && h.front?.sides?.[1]?.ground==='dAd') return {...look,onSteps:true};
  if (h.seed===1058406124 && h.front?.ground==='dddwd')
    return {...look,holes(s,i,l) {
      const row=look.holes(s,i,l);
      return s.edge===0 && i===0 ? row.map(o=>o.pane==='door' ? {...o,transom:true,lowTransom:true,glazed:false} : o) : row;
    }};
  if (h.seed!==856931118 || h.front?.rows?.[2]!=='wwwc') return look;
  return {...look,holes(s,i,l) {
    const row=look.holes(s,i,l);
    return s.edge===0 && i===3 ? row.map(o=>o.canopy ? {...o,squareCanopy:true} : o) : row;
  }};
}

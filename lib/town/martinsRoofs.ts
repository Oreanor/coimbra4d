import type { House, CompoundRoof, P, RoofPlane } from './city.ts';

const row=new Set([1988504841,1340664938,85180057,1279282259,1165255383,835264811,617745767,
  136809991,141941341,1865085707,1590219164,1731158808,1141329842,859097655]);

// Rua Martins de Carvalho, 2026. Street-facing facets and recesses from
// CMC 2021/24 and DGT. Each plane is relative to the measured first vertex.
export function martinsPlot(h:House): House {
  // The survey now brings the two slopes of this house itself. The walls it
  // shares with the higher neighbours still have to stay without windows.
  if (h.seed===1279282259 && h.outline?.[0][0]===-261.6 && h.lidar?.planes && !h.adjoining)
    return {...h,adjoining:[{edge:4,start:0,end:10.95,top:38.22},{edge:2,start:5.72,end:8.65,top:39.66}]};
  if (!row.has(h.seed) || !h.outline || h.streetWalls || h.courts || h.adjoining ||
    h.lidar?.compound || h.lidar?.parts || h.lidar?.planes || h.front?.profile) return h;
  const r=h.outline,[a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const at=(u:number,t:number):P=>[a[0]+(x*u+z*t)/l,a[1]+(z*u-x*t)/l];
  const rect=(u:number,t:number,w:number,d:number)=>[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)];
  const stack=(u:number,t:number,w:number,d:number,y:number)=>({
    chimney:true,ring:rect(u,t,w,d),plane:[0,0,y] as RoofPlane,
  });
  const dormer=(u:number,t:number,w:number,d:number,y:number)=>({
    dormer:true,ring:[at(u+w,t),at(u+w,t+d),at(u,t+d),at(u,t)],plane:[0,0,y] as RoofPlane,
  });
  const surveyed=(eaves:number,ridge:number,compound:CompoundRoof,floors=h.floors):House=>
    ({...h,floors,lidar:{...h.lidar,eaves,ridge,compound}});
  const single=(eaves:number,ridge:number,plane:RoofPlane)=>surveyed(eaves,ridge,{slopes:[plane],groups:[[0]]});
  if (h.seed===1988504841 && h.front?.bays===6 && !h.front.sides && !h.lidar && r.length===7 &&
      a[1]===-177.6 && (a[0]===-283.1 || a[0]===-285.1)) {
    const slopes=([[-.0389,.4494,37.8509],[.5157,-.0218,38.2716],[-.5061,-.0284,44.5861]] as RoofPlane[])
      .map(([dx,dz,y]):RoofPlane=>[dx,dz,y+dx*(a[0]+283.1)]);
    return {...h,adjoining:[{edge:5,start:0,end:10.99,top:38.54}],front:{...h.front,profile:{eaves:38.08,ridge:41.35,fullDepth:true,
      measured:{outline:r,roof:{slopes,groups:[[0,1,2]]}}},
      sides:{6:{ground:'ssddss',rows:['ssssss','wwwwww','wwwwww'],
        frame:'timberDark',pane:'sash',followPavement:true}}}};
  }
  if(h.front) return h;
  switch(h.seed) {
    case 1340664938:
      if (a[0]===-193.7 && h.lidar?.eaves===45.1) return single(44.62,48.48,[.119,.5245,44.6209]);
      break;
    case 85180057:
      if (a[0]===-251.6 && h.lidar?.eaves===36.7)
        return surveyed(35.62,38.03,{slopes:[[.1544,.3519,35.6221],[-.0148,-.0589,38.2075]],
          groups:[[0,1]],caps:[...[1.25,4.35,7.44].map(u=>dormer(u,2.1,1.53,3.8,37.98)),
            stack(5.43,9.91,.92,.72,38.56)]});
      break;
    case 1279282259:
      if (a[0]===-261.5 && h.lidar?.eaves===39.2)
        return {...surveyed(37.88,41.08,{slopes:[[-.3491,.4237,37.7906],[.2522,-.4318,43.9921]],
          groups:[[0,1]]}),adjoining:[{edge:4,start:0,end:10.95,top:38.22},{edge:2,start:5.72,end:8.65,top:39.66}]};
      break;
    case 1165255383:
      if (a[0]===-229.2 && h.lidar?.eaves===41.7) {
        const centre=at(3,7.44);
        const inner=(p:P):P=>[p[0]+(centre[0]-p[0])*.012,p[1]+(centre[1]-p[1])*.012];
        const roof:CompoundRoof={slopes:[[.1265,.3419,40.7538],[0,0,43.38]],groups:[[0,1]],
          caps:[{ring:[at(-.72,4.8),at(6.73,4.8),...r.slice(2).map(inner)],
            plane:[.09,.1922,42.2692],tiled:true},
            {ring:[at(.01,.03),at(l-.035,.03),at(6.73,4.78),at(-.72,4.78)],
              plane:[.1265,.3419,40.78],finish:'white'}]};
        return {...surveyed(40.76,44.53,roof),adjoining:[{edge:3,start:0,end:2.83,top:45.95}]};
      }
      break;
    case 835264811:
      if (a[0]===-241.6 && h.lidar?.eaves===37.2)
        // Ticket 74: the east strip, 1.25 m wide, is the roof of 6281 over the boundary of the map; south of it a slope of this house's own.
        return surveyed(36.43,39.34,{slopes:[[.1757,.4227,36.3253],[.045,.076,38.53],[.2508,-.0571,40.108]],
          groups:[[0,1],[0,2]],caps:[dormer(2.17,1.95,1.87,3.76,38.96),
            // both slopes as on 6281 itself, on either side of its ridge
            {ring:[a,[-242.8,-183.55],[-240.31,-178.57],[-239.13,-179.06]],plane:[.1976,.4565,39.152],finish:'tile'},
            {ring:[[-239.13,-179.06],[-240.31,-178.57],[-239,-176.05],[-237.9,-176.6]],plane:[-.0676,-.1747,42.924],finish:'tile'}]});
      break;
    case 617745767:
      if (a[0]===-222 && h.lidar?.eaves===38.4)
        return surveyed(38.08,41.3,{slopes:[[.1097,.3557,38.0508]],groups:[[0]],
          caps:[stack(.85,1.58,.53,.52,39.48),stack(1.07,6.52,.51,.51,41.41)]});
      break;
    case 136809991:
      if (a[0]===-265.3 && h.lidar?.eaves===36.6)
        return surveyed(36.06,38.54,{slopes:[[-.0171,.3904,36.0522],[.0783,-.4207,41.0582],[0,0,36.57]],
          groups:[[0,1],[2]]});
      break;
    case 141941341:
      // The parcel on plan 3, not the low part of the neighbouring wing.
      if (a[0]===-236.1 && h.lidar?.eaves===40.3 && h.floors===4)
        return {...h,lidar:undefined,front:{from:2026,wall:'white',bays:2,ground:'ddd',entryHeads:'F-F',
          groundWeights:[1.18,.88,1.18],rows:['ww','ww','ww'],up:'w',frame:'timberDark',pane:'sash',
          band:'stone',shop:'timberDark',roof:'eaves',profile:{eaves:39.51,ridge:42.03,fullDepth:true,
            measured:{outline:r,roof:{slopes:[[.1976,.4565,39.5997],[-.0676,-.1747,42.7966]],
              groups:[[0,1]],caps:[{ring:rect(.1,4.21,1.98,1.86),plane:[0,0,39.41],sunken:true,finish:'white'}]}}}}};
      break;
    case 1865085707:
      if (!h.lidar && a[0]===-235.6 && h.floor>41 && h.floor<41.6)
        return surveyed(44.04,45.55,{slopes:[[.32,.193,45.5469],[-.1798,-.2091,42.6711]],groups:[[0],[1]]},1);
      // The same two slopes from the corner where the outline starts now.
      if (h.lidar?.eaves===44 && a[0]===-241.1 && a[1]===-170.8)
        return surveyed(44.04,45.55,{slopes:[[.32,.193,42.5517],[-.1798,-.2091,44.9982]],groups:[[0],[1]]});
      break;
    case 1590219164:
      if (a[0]===-247.9 && h.lidar?.eaves===37.3)
        return surveyed(36.77,39.05,{slopes:[[.1197,.3862,36.7458],[-.1698,-.3321,40.9175]],
          groups:[[0,1]],caps:[stack(.85,6.1,1.03,1.15,39.06)]});
      break;
    case 1731158808:
      if (a[0]===-217.4 && h.lidar?.eaves===40.6)
        return surveyed(40.4,42.72,{slopes:[[.094,.2987,40.3934]],groups:[[0]],
          panels:[{kind:'skylight',corner:at(3.55,3.8),across:[-.5,.14],up:[.16,.54]}]});
      break;
    case 1141329842:
      if (!h.lidar && a[0]===-252)
        return surveyed(37.61,39.11,{slopes:[[-.1044,-.0561,37.5956],[-.26,.15,36.91]],
          groups:[[0],[1]],finish:'gravel'},2);
      break;
    case 859097655:
      if (!h.lidar && a[0]===-260.7)
        return surveyed(38.94,39.66,{slopes:[[.287,-.326,39.11],[-.22,.25,40.01]],
          groups:[[0,1]]},2);
      break;
  }
  return h;
}

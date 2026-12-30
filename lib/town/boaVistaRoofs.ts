import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, HouseFront, P, RoofPanel } from './city.ts';

// Rua da Boa Vista. CMC inventory (December 2006), orthophotos 2021–25
// and DGT roof planes in the 2026 footprint frame. See dossier 106.
const lots = new Set([546435812,1797183599,684990035,196526910,137692348,1547111779,1142436005]);
const west:HouseFront={from:2026,wall:'yellow',low:'yellow',frame:'white',band:'stone',shop:'doorGreen',plinth:'limeGrey',plinthHeight:.57,roof:'eaves'};
const east:HouseFront={from:2026,wall:'limeFaint',plinth:'limeGrey',plinthHeight:.6,frame:'white',band:'stoneAnca',roof:'eaves',pane:'casement'};

export function boaVistaPlot(h:House):House {
  if (!lots.has(h.seed) || !h.outline || h.front || h.streetWalls || h.lidar?.compound || h.lidar?.parts) return h;
  const [a,b]=h.outline, x=b[0]-a[0], z=b[1]-a[1], l=Math.hypot(x,z);
  const local=(u:number,v:number):P=>[a[0]+(x*u+z*v)/l,a[1]+(z*u-x*v)/l];
  const light=(u:number,v:number,w:number,r:number):RoofPanel=>({
    kind:'skylight',corner:local(u,v),across:[w*x/l,w*z/l],up:[r*z/l,-r*x/l]
  });
  switch(h.seed) {
    case 546435812: // no. 1. Four axes and a door at the right-hand end.
      if (h.lidar?.eaves===83.6 && !h.lidar.planes) return {...h,floors:2,front:{
        ...east,bays:4,ground:'iiid',rows:['iiii'],corners:'stoneAnca',upperTop:3.26,upperHalf:.6,
        entryHalf:.62,entryHeights:{1:3.08,2:3.08,3:3.08,4:3.08},shop:'white',
        shopfronts:{4:{leaf:'panelPair',transom:true}},transomRows:[2],
      },lidar:{eaves:83.15,ridge:85.5,compound:{
        slopes:[[.4455,-.199,83.1183],[-.4907,.1233,88.1044],[-.0394,.3421,83.5752]],groups:[[0,1,2]],
        panels:[light(3.43,.88,1.14,1.22),light(7.49,.62,1.19,1.2)]
      }}};
      break;
    case 1797183599: // nos. 3–5. Only the centre bay on the top storey projects.
      // The current outline moved 20 cm west and 10 cm south at the front.
      // Keep plane heights in the same world coordinates in both snapshots.
      if ((h.lidar?.eaves===85.28 && h.lidar.planes) ||
          (h.lidar?.eaves===86.2 && !h.lidar.planes && a[0]===-126.4 && a[1]===-61.7))
        return {...h,lidar:h.lidar.planes ? h.lidar : {
          ...h.lidar,eaves:85.28,ridge:87.72,planes:[[-.3662,.1932,89.43256],[.349,-.1997,86.04023]]
        },adjoining:[...(h.adjoining??[]),{edge:2,start:5.15,end:7.95,top:89.1}],front:{
        ...east,wall:'limeAsh',frame:'timber',shop:'timberDark',bays:3,ground:'dwd',rows:['www','wsw'],
        entryHalf:.59,entryHeights:{1:2.86,2:2.86,3:2.86},upperTop:2.76,transomRows:[2,3],bracketRails:[3],
        shopfronts:{1:{leaf:'panelPair',transom:true},3:{leaf:'panelPair',transom:true}}
      }};
      break;
    case 684990035: // nos. 7–9. Photograph shows a sash between the two doors.
      if (h.lidar?.eaves===87.11 && h.lidar.planes) return {...h,adjoining:[...(h.adjoining??[]),{edge:6,start:3.34,end:6.23,top:88.5}],front:{
        ...east,wall:'limeCream',pane:'sash',plinth:'limeGrey',plinthHeight:.78,bays:2,ground:'dwd',rows:['ww','ww','ww'],
        entryColours:{1:'doorRed',3:'timberDark'},shopfronts:{1:{latticeLight:true},3:{latticeLight:true}},entryHalf:.51,upperHalf:.65,
        groundWeights:[.82,1.28,.9],entryHeights:{1:2.71,2:2.57,3:2.71}
      },lidar:{...h.lidar,planes:undefined,compound:{slopes:h.lidar.planes,groups:[[0,1,2]],panels:[light(3,9.42,.97,.45)]}}};
      break;
    case 196526910: // Low end against Rua do Loureiro.
      if (!h.lidar) return {...h,floors:1,front:{...west,ground:'-',rows:[],blindSides:true},
        lidar:{eaves:74.55,ridge:76.1,planes:[[.248,-.0637,76.0801]],parapets:[[0,0,l,.1,76.85],[1,0,4.84,.1,76.77]]}};
      break;
    case 137692348: // no. 6. The gate faces the angled return of the long wall.
      if (!h.lidar) return {...h,floors:1,joined:[h.joined?.[0]??true,false],open:[1],front:{
        ...west,frame:'doorGreen',bays:1,ground:'-',rows:[],sides:{1:{ground:'A',rows:[],entryHeads:'a',entryWidths:{1:3.15},entryHeights:{1:3.95},shop:'doorGreen'}}
      },lidar:{eaves:77.91,ridge:79.78,planes:[[-.4019,.2322,78.2481],[.4426,-.2705,81.2061]]}};
      break;
    case 1547111779: // Higher house and transverse ridge beyond the corner.
      if (h.lidar?.eaves===83.9 && !h.lidar.planes) return {...h,adjoining:[...(h.adjoining??[]),{edge:3,start:0,end:5.12,top:79.7},{edge:5,start:0,end:7.2,top:80.66}],front:{
        ...west,bays:3,profile:{eaves:83.06,ridge:87.28},storeyWeights:[4.28,3.27],ground:'vvi',rows:['---'],pane:'sash',entryHalf:.53,upperTop:3.25,
        sides:{2:{ground:'id',rows:['-i'],entryColours:{2:'timberDark'},entryWidths:{2:1.04},entryHeights:{2:2.31}},
          3:{ground:'---',rows:['a--'],upperHalf:.76,upperTop:2.99,pane:'casement',frame:'white'}}
      },lidar:{eaves:83.06,ridge:87.28,compound:{
        slopes:[[-.3718,.3888,83.0112],[.4092,-.4467,91.8243],[.3747,.3942,93.521],[-.2558,-.2442,83.4405],
          [-.407,-.383,81.03],[.387,.364,92.88]],groups:[[0,1,2,3],[0,2,4,5]],
        caps:[{ring:[local(2.42,5.25),local(4.09,5.25),local(4.09,6.41),local(2.42,6.41)],plane:[0,0,85.94],tiled:true}]
      }}};
      break;
    case 1142436005: // Turn towards Cabido.
      if (!h.lidar) return {...h,floors:1,front:{...west,bays:1,ground:'-',rows:[]},lidar:{
        eaves:78.64,ridge:80.94,planes:[[-.2645,.2795,78.6395],[-.1565,-.1655,79.181],[.277,-.276,82.92]]
      }};
      break;
  }
  return h;
}

// CMC odd side p. 1: the jambs of the former door run down to the
// pavement. Even side p. 1 records a three-leaf gate under the fanlight.
export function boaVistaTrim(kit:MeshKit,h:House) {
  if (!h.outline || h.front?.from!==2026) return;
  const gate=h.seed===137692348 && h.front.sides?.[1]?.ground==='A';
  if (!gate && !(h.seed===546435812 && h.front.ground==='iiid')) return;
  const edge=gate?1:0, [x,z]=h.outline[edge], [u,v]=h.outline[edge+1], l=Math.hypot(u-x,v-z);
  const f=facade(kit,(x+u)/2,(z+v)/2,(z-v)/l,(u-x)/l),y=h.floor,save=kit.material;
  if (gate) {
    for (const centre of [-1.04,0,1.04]) {
      kit.material='doorGreen';
      f.block(centre-.509,centre+.509,y-.61,y+1.66,-.015,.028);
      kit.material='green';
      for (const side of [-.47,.47]) f.block(centre+side-.034,centre+side+.034,y-.61,y+1.66,.025,.06);
      for (const rail of [-.54,.48,1.59]) f.block(centre-.5,centre+.5,y+rail-.055,y+rail+.055,.025,.061);
    }
  } else {
    kit.material='stoneAnca';
    const middle=-3*(l-.4)/8;
    for (const sign of [-1,1]) {
      const centre=middle+sign*.68;
      f.block(centre-.06,centre+.06,y-.26,y+.49,-.02,.09);
    }
    f.block(-l/2,-l/2+.39,82.71,82.92,-.03,.15);
    f.block(-l/2,-l/2+.47,82.92,83.06,-.03,.19);
  }
  kit.material=save;
}


import { onFloor } from './sameFloor.ts';
import type { House, P, CompoundRoof, RoofPanel, RoofPlane } from './city.ts';

const plots=new Set([1564685402,806185313,92465087,736783326,733584009,2077691854,677454327,
  1290470720,244272766,892486345,1213516134,1807776070,1667884079,307964067,726353020,960848628,1506459208]);

// Rua do Loureiro, survey 62. Preserve the observed openings and party
// walls in loureiro.ts. Absolute planes are relative to vertex zero.
export function loureiroSurvey(h:House):House {
  if (!plots.has(h.seed) || !h.outline || h.front || h.streetWalls || h.courts || h.towers ||
      h.lidar?.compound || h.lidar?.parts || (h.lidar?.planes && h.seed!==2077691854)) return h;
  const r=h.outline,[a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const v=(u:number,t:number):P=>[(u*x+t*z)/l,(u*z-t*x)/l];
  const at=(u:number,t:number):P=>{
    const [dx,dz]=v(u,t);
    return [a[0]+dx,a[1]+dz];
  };
  const rect=(u:number,t:number,w:number,d:number)=>[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)];
  const stack=(u:number,t:number,y:number,w=.52,d=.55)=>({
    chimney:true,ring:rect(u-w/2,t-d/2,w,d),plane:[0,0,y] as RoofPlane,
  });
  const dormer=(u:number,t:number,w:number,d:number,y:number)=>({
    dormer:true,ring:[at(u+w/2,t),at(u+w/2,t+d),at(u-w/2,t+d),at(u-w/2,t)],plane:[0,0,y] as RoofPlane,
  });
  const light=(u:number,t:number,w=.68,d=.82):RoofPanel=>({
    kind:'skylight',corner:at(u-w/2,t-d/2),across:v(w,0),up:v(0,d),
  });
  const survey=(eaves:number,ridge:number,compound:CompoundRoof):House=>
    ({...h,lidar:{...h.lidar,eaves,ridge,compound}});
  const offset=(p:P,[dx,dz,y]:RoofPlane):RoofPlane=>[dx,dz,y+dx*(p[0]-a[0])+dz*(p[1]-a[1])];
  const uv=(u:number,t:number,y:number):RoofPlane=>[...v(u,t),y];
  const mix=(p:P,q:P,f:number):P=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
  switch(h.seed) {
    case 1667884079:
      if (!h.lidar && a[0]===-82.9 && onFloor(h,82.87))
        return survey(87.11,88.36,{slopes:[[-.0084,.3129,87.0942]],groups:[[0]],
          caps:[stack(1.18,1.81,90.68,1.7,1.22)],panels:[{...light(7.59,1.79,1.02,.97),round:true}]});
      break;
    case 1807776070:
      if (!h.lidar && a[0]===-42.6 && onFloor(h,90.48))
        return survey(96.74,98.91,{slopes:[[-.1592,.4409,96.6498],[-.3861,-.0761,96.7299],
          uv(-.39,.068,100.16)],groups:[[0,1,2]]});
      break;
    case 806185313: {
      if (a[0]!==-104.3 || h.lidar?.eaves!==91.3 || r.length!==8) break;
      const left=at(6.18,0),rear=mix(r[2],r[3],.623),inside=mix(r[5],r[4],.366);
      const west=mix(r[5],r[6],.611);
      return {...h,lidar:{...h.lidar,eaves:91.27,ridge:97.22,parts:[
        {ring:[left,b,r[2],rear,inside,r[5]],edges:[0,1,2,-1,4,-1],eaves:91.35,ridge:94.71,
          planes:[offset(left,[.5104,.0106,88.3455]),offset(left,[-.5076,.0447,101.812]),
            offset(left,[-.006,-.4529,92.365])],
          panels:[4.8,7.77,10.72].flatMap((t,j)=>[light(9.29,t,.9,.52),light(16.74-j*.72,t+.38,.66,.55)])},
        {ring:[inside,rear,r[3],r[4]],edges:[-1,2,3,4],eaves:94.77,ridge:97.15,
          planes:[offset(inside,[.3736,-.0073,92.336]),offset(inside,[-.3407,.0295,101.8197])]},
        {ring:[a,left,r[5],west],edges:[0,-1,5,-1],eaves:87.18,ridge:91.75,
          planes:[[-.0056,.2523,91.7133]],caps:[{ring:[at(.09,3.98),at(5.96,3.98),
            at(5.96,8.05),at(.16,7.62)],plane:[-.0236,.3994,89.8878],sunken:true}]},
        {ring:[r[7],a,west,r[6]],edges:[7,-1,5,6],eaves:85.41,ridge:88.11,
          planes:[offset(r[7],[-.0236,.3994,89.8878]),offset(r[7],uv(0,.35,87.6))]},
      ]}};
    }
    case 733584009:
      if (a[0]===-94.7 && h.lidar?.eaves===89.1)
        return survey(89.14,91.24,{slopes:[[.3877,-.0365,92.9898],[-.0437,-.2436,91.9332],
          [-.3987,.0997,89.2578],[-.0152,.4345,89.3501],[-.0489,-.247,91.1384]],
          groups:[[0,1,2,3],[0,3,4]],panels:[light(6.12,5.82,.94,1),light(2.84,8.74,.94,-.96)],
          caps:[stack(6.58,8.15,90.97),stack(6.09,11.02,91.16)]});
      break;
    case 736783326:
      if (a[0]===-103.8 && h.lidar?.eaves===88.1)
        return survey(87.35,89.91,{slopes:[[-.0449,.548,87.236],[-.2808,.0411,87.8736],
          [.2645,-.098,91.7482],[.0564,-.4289,91.8192]],groups:[[0,1,2],[0,3]],
          panels:[light(6.92,2.77,.68,.86),light(5.96,7.76,.94,-.56),
            light(1.85,3.18,.78,.62),light(1.59,4.52,.72,.69)]});
      break;
    case 2077691854:
      // The survey has since brought two plain slopes; the lights and stacks are only here.
      if (a[0]===-119.9 && (h.lidar?.eaves===85.7 || h.lidar?.eaves===84.74)) {
        const fitted=survey(84.77,88.06,{slopes:[[-.0104,.3102,90.0444],[.0537,-.4696,84.7675]],
          groups:[[0,1]],panels:[light(5.6,2.01,.92,.6),{...light(5.93,6.12,2.19,1.69),hipBars:true}],
          caps:[stack(.94,12.95,88.56,.84,.83),stack(7.51,8.49,87.75)]});
        return {...fitted,lidar:{...fitted.lidar!,planes:undefined}};
      }
      break;
    case 1564685402:
      // Ticket 62, second pass: the hipped west wing, the lantern between the wings, the cross gable over the street and
      // the low sheds in the yard, by the laser of 2024 and the CMC air photos of 2021 and 2024 (pass-62.md).
      if (a[0]===-146 && r.length===10 && h.lidar?.eaves===80.7) {
        const plane=(p:P,dx:number,dz:number,y:number):RoofPlane=>[dx,dz,y-dx*(p[0]-a[0])-dz*(p[1]-a[1])];
        const west:P=[-163.26,-70.7], south:P=[-147,-67.12], inner:P=[-151.3,-68.07], step:P=[-147.5,-81.7], over:P=[-151,-90.2];
        const lantern:P[]=[[-154.2,-75.9],[-153,-75.9],[-153.9,-69.6],[-155.1,-69.6]];
        const flat=(ring:P[],y:number,more={})=>({ring,plane:[0,0,y] as RoofPlane,...more});
        // The parapet before the gutter, a metre over it: along the north end and the garden side as far as the step of the roof.
        const rim=([x,z]:P,[u,v]:P,from:number,to:number)=>{
          const l=Math.hypot(u-x,v-z), s=(u-x)/l, t=(v-z)/l, at=(k:number,d:number):P=>[x+s*k+t*d,z+t*k-s*d];
          return flat([at(from,.37),at(to,.37),at(to,.02),at(from,.02)],81.5,{finish:'white'});
        };
        return {...h,lidar:{...h.lidar,eaves:80.41,ridge:83.62,parts:[
          {ring:[r[0],r[1],r[2],r[3],r[4],west,south,r[7],r[8],r[9]],edges:[0,1,2,3,4,5,6,7,8,9],eaves:80.41,ridge:83.62,
            planes:[[.3973,.2184,80.55],[-.5006,-.2713,87.0587],[-.2464,.484,79.7632],[-.2925,-.1263,84.8275],
              [.0853,-.3481,92.2829],[-.074,.3162,74.1714],[.0959,-.3682,93.7515],[.5925,.1273,88.696],
              plane(step,2.264,-7.672,83.5),plane(step,-2.264,7.672,83.5),plane([-154,-72.7],-7.92,-1.112,83.5),
              plane(over,-.357,.602,83.35),plane(over,.357,-.602,83.35),[0,0,80.52]],
            groups:[[0,1,2,8],[0,3,4,9],[5,6,7,10],[11,12,1,2],[13]],
            caps:[...[7.39,10.05,12.78].map(u=>dormer(u,10.98,-1.62,-3.15,83.53)),flat(lantern,83.45,{finish:'slate'}),
              flat([[-145.3,-72.4],[-144.3,-72.4],[-144.6,-70.1],[-145.6,-70.1]],83.1,{chimney:true}),
              rim(r[9],r[0],.02,12.5),rim([-141.42,-79.9],r[9],0,14.93)],
            panels:[light(9.48,2.76,.8,1.06),light(24.68,9.12,.8,.9)]},
          {ring:[west,r[5],r[6],inner],edges:[4,-1,-1,-1],eaves:72.75,ridge:73.05,planes:[[.03,-.12,73.05]]},
        ]}};
      }
      break;
    case 92465087:
      if (a[0]===-161.2 && h.lidar?.eaves===73.6)
        return survey(73.06,75.99,{slopes:[[-.1278,.431,72.8685],[-.382,-.0711,71.5249],
          [.4223,.0855,80.7258],[-.0191,-.2744,76.1527]],groups:[[0,2,3],[0,1,2]],
          caps:[stack(3.21,8.59,75.76),stack(7.12,6.44,76.14),stack(8.69,9.54,76.39),
            stack(14.86,6.15,75.73)]});
      break;
    case 677454327:
      if (a[0]===6.5 && h.lidar?.eaves===106.8)
        return survey(106.49,108.98,{slopes:[[-.0523,.4409,106.4199],[.0648,-.4695,111.4284],
          [-.6139,-.0275,106.1853]],groups:[[0,1,2]]});
      break;
    case 1290470720:
      if (a[0]===-4.4 && h.lidar?.eaves===102.9)
        return survey(102.39,104.82,{slopes:[[-.036,.3966,102.3399],[.0733,-.4608,107.3791]],
          groups:[[0,1]],caps:[stack(3.52,6.62,105.31,1.13,1.73)]});
      break;
    case 244272766:
      if (a[0]===-12.6 && h.lidar?.eaves===102.6)
        return survey(102.15,103.92,{slopes:[[-.0219,.3164,102.1468],[.078,-.3637,106.0283]],
          groups:[[0,1]],caps:[stack(5.99,4.58,104.24,.49,.79)]});
      break;
    case 892486345:
      if (a[0]===-60.1 && h.lidar?.eaves===98.4)
        return survey(97.51,99.36,{slopes:[[.249,-.4186,97.3856],[.0839,-.1336,98.537]],
          groups:[[0,1]],caps:[3.57,5.62,7.68].map(u=>dormer(u,.52,1.01,2.79,99.09))});
      break;
    case 1213516134:
      if (a[0]===-52.3 && h.lidar?.eaves===100.8)
        return survey(99.98,103.45,{slopes:[[-.2731,.3415,105.8011],[.2481,-.3853,101.0566],
          [.1023,-.0586,99.871],uv(1.04,0,97.29)],groups:[[0,1,3],[2]]});
      break;
    case 307964067:
      if (a[0]===-38.6 && h.lidar?.eaves===99.8)
        return survey(99.95,101.06,{slopes:[[-.0577,.2299,101.9966],[.0675,-.2432,99.9391]],groups:[[0,1]]});
      break;
    case 726353020:
      if (a[0]===-49.6 && h.lidar?.eaves===96)
        return survey(95.08,96.85,{slopes:[[-.2066,.3846,94.9291],uv(.04,-.48,98.79)],
          groups:[[0,1]],caps:[stack(1.62,6.06,100.37,.68,1.13)]});
      break;
    case 960848628:
      if (a[0]===-125.7 && h.lidar?.eaves===79.3)
        return survey(78.99,79.41,{slopes:[[-.1435,-.0235,79.3638]],groups:[[0]],finish:'slate'});
      break;
    case 1506459208:
      if (!h.lidar && a[0]===-54.1)
        return survey(95.07,97.07,{slopes:[[-.2614,.4889,95.0415],uv(0,-.29,98.15)],groups:[[0,1]]});
      break;
  }
  return h;
}

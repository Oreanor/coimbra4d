import type { House, P, RoofPanel, RoofPlane } from './city.ts';

// Rua da Gala, 2026. CMC 2021/24 and DGT. Each wing owns its own plane origin.
const along=(a:P,b:P,t:number):P=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const light=(corner:P,across:P,up:P):RoofPanel=>({kind:'skylight',corner,across,up});
/** A roof light round its middle, `w` along the ridge and `l` up the slope [ux,uz]. */
const pane=(x:number,z:number,w:number,l:number,ux:number,uz:number):RoofPanel=>
  light([x-ux*l/2+uz*w/2,z-uz*l/2-ux*w/2],[-uz*w,ux*w],[ux*l,uz*l]);
/** Footprint `w` along the ridge and `l` up the slope, its last side downhill. */
const block=(x:number,z:number,w:number,l:number,ux:number,uz:number):P[]=>
  ([[-1,1],[1,1],[1,-1],[-1,-1]] as const).map(([i,j]):P=>[x+ux*l/2*i-uz*w/2*j,z+uz*l/2*i+ux*w/2*j]);
/** Planes of a wing written from its own corner `p`, moved to the corner `a` of the whole plan. */
const moved=(planes:RoofPlane[],p:P,a:P)=>planes.map(([x,z,y]):RoofPlane=>[x,z,y+x*(a[0]-p[0])+z*(a[1]-p[1])]);
/** The riser between two roofs on one set of walls: from the line p-q it climbs 25 m to the metre, away from `a`. */
const riser=(p:P,q:P,a:P,y:number):RoofPlane=>{
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]);let x=(q[1]-p[1])/l,z=(p[0]-q[0])/l;
  if(x*(a[0]-p[0])+z*(a[1]-p[1])>0){x=-x;z=-z;}
  return [25*x,25*z,y+25*(x*(a[0]-p[0])+z*(a[1]-p[1]))];
};
const wall=(h:House,edge:number,top:number)=>{
  const a=h.outline![edge],b=h.outline![(edge+1)%h.outline!.length];
  return {edge,start:0,end:Math.hypot(b[0]-a[0],b[1]-a[1]),top};
};

export function galaPlot(h: House): House {
  if (h.seed===1719648163 && h.front?.profile?.eaves===28.17 &&
      h.front.profile.measured && !h.front.profile.measured.adjoining && !h.adjoining) {
    const profile=h.front.profile;
    return {...h,front:{...h.front,profile:{...profile,measured:{
      ...h.front.profile.measured,adjoining:[
        {edge:2,start:1.35,end:4.82,top:25.62},
        {edge:2,start:4.82,end:8.04,top:26.94},
      ],roof:{...h.front.profile.measured.roof,caps:[
        // The dark square on the air photographs stands two metres over the ridge: a glazed lantern open to the south.
        {ring:block(-417.34,-88.85,2.4,.9,-.35,-.937),plane:[0,0,31.95],finish:'white'},
        {ring:block(-416.94,-87.78,2.4,1.4,-.35,-.937),plane:[-.455,-1.218,36.47],finish:'white',
          panels:[pane(-417.48,-87.58,.98,1.15,-.35,-.937),pane(-416.41,-87.98,.98,1.15,-.35,-.937)]},
        {ring:block(-415.2,-86.5,.6,.9,-.94,.34),plane:[0,0,32.2],chimney:true},
      ]},
    }}}};
  }
  if (!h.outline || h.adjoining || h.streetWalls || h.lidar?.parts || h.lidar?.planes ||
      h.lidar?.compound || h.front?.profile?.measured || h.front?.profile?.parts) return h;
  const [a,b,c,d,e,f]=h.outline;
  switch(h.seed) {
    // Two gabled parts, the one to the square lower. Five roof lights and two flat dormers.
    case 1225589824: {
      if (h.front?.profile?.eaves!==31.2 || h.outline.length!==4) break;
      const p:P=[-453.75,-123.7],q:P=[-444.95,-125.95];
      return {...h,front:{...h.front,profile:{eaves:30.5,ridge:34.05,fullDepth:true,measured:{outline:h.outline,roof:{
          slopes:[[.337,-.089,34.194],[-.305,.049,30.513],...moved([[-.455,.092,35.848],[.457,-.083,32.29]],p,a),riser(p,q,a,29.5)],
          groups:[[0,1],[2,3,4]],
          panels:[pane(-451.6,-127.8,.7,.6,.97,-.26),pane(-453,-124.75,.6,.8,.97,-.26),
            pane(-451.6,-122.3,.95,1.1,.984,-.179),pane(-450.9,-117,.95,1,.984,-.179),
            pane(-446.2,-118.5,.7,.75,-.98,.198)],
          caps:[{ring:block(-446.6,-120.5,1.7,2.4,-.98,.198),plane:[0,0,33.45],dormer:true,tiled:true},
            {ring:block(-451.7,-118.95,1.9,1.7,.984,-.179),plane:[0,0,33.4],dormer:true,tiled:true}],
      }}}}};
    }
    // Hipped to the square, a higher gable behind (Largo da Maracha, March 2022).
    case 1151957530: {
      if (h.front?.profile?.eaves!==32.4 || h.outline.length!==4) break;
      const p:P=[-443,-126.7],q:P=[-434.9,-129.1];
      return {...h,adjoining:[wall(h,2,33.5)],front:{...h.front,profile:{eaves:31.75,ridge:35.3,fullDepth:true,measured:{outline:h.outline,roof:{
          slopes:[[-.152,.345,31.599],[-.462,.254,31.673],[.214,.247,32.909],
            ...moved([[.503,-.071,33.568],[-.437,.138,36.921]],p,a),riser(p,q,a,31)],
          groups:[[0,1,2],[3,4,5]],
          panels:[pane(-440.4,-129.6,.5,.6,.65,.75),pane(-441.5,-128.2,.7,.75,.65,.75),
            pane(-437.7,-129.7,1.4,.8,-.88,.48),
            pane(-441.8,-125.5,.8,.85,.99,-.14),pane(-436.9,-126.7,.75,.8,-.95,.3)],
          caps:[{ring:block(-439.2,-127.4,.5,.5,.99,-.14),plane:[0,0,36],chimney:true,inferred:true}],
      }}}}};
    }
    // The hipped dormer stands in the plane of the front.
    case 1210092329:
      if (h.front?.profile?.eaves===30.7 && h.outline.length===4) return {...h,adjoining:[wall(h,2,28.45)],
        front:{...h.front,profile:{eaves:29.8,ridge:32.2,fullDepth:true,
          measured:{outline:h.outline,roof:{
            slopes:[[.358,-.179,30.15],[-.363,.146,34.461]],groups:[[0,1]],
            panels:[pane(-432.3,-118.9,.7,.7,-.93,.37)],
            caps:[{ring:block(-438.93,-115.68,3.2,3.1,.894,-.447),plane:[0,0,31.42],hipRise:.6,dormer:true,tiled:true},
              {ring:block(-433.5,-120.6,.5,.7,-.93,.37),plane:[0,0,32.2],chimney:true}],
          }}}},
      };
      break;
    // Tiled gable, then a flat grey roof and a sheet rising to the rear wall.
    case 130303147: {
      if (h.front?.profile?.eaves!==26.5 || h.outline.length!==5) break;
      const p=along(b,c,.716),s=along(b,c,.86),t=along(d,e,.2),q=along(d,e,.39);
      return {...h,front:{...h.front,profile:{eaves:26.5,ridge:28.4,fullDepth:true,parts:[
        {ring:[a,b,p,q,e],edges:[0,1,-1,3,4],eaves:26.5,ridge:28.4,
          planes:[[-.228,.153,26.52],[.236,-.157,30.237]]},
        {ring:[p,s,t,q],edges:[1,-1,3,-1],eaves:26.6,ridge:26.6,finish:'gravel',planes:[[0,0,26.6]]},
        {ring:[s,c,d,t],edges:[1,2,3,-1],eaves:26.85,ridge:27.45,planes:[[-.25,-.05,26.85]]},
      ]}}};
    }
    case 1398578056:
      if (h.front?.profile?.eaves===32.8 && h.outline.length===4) return {...h,adjoining:[wall(h,2,29.65)],
        front:{...h.front,profile:{eaves:31.8,ridge:34.3,fullDepth:true,
          measured:{outline:h.outline,roof:{slopes:[[-.4,.095,31.75],[.532,-.136,37.844]],groups:[[0,1]],
            caps:[-115.7,-112].map(z=>({ring:block(-444.85+.237*(z+113.5),z,1.5,2.4,-.973,.231),
              plane:[0,0,33.3] as [number,number,number],gable:.3,dormer:true,tiled:true}))}}}},
      };
      break;
    // The new roof of 2024, after the works of 2020-22.
    case 1694657268:
      if (h.front?.profile?.eaves===29 && h.outline.length===4) return {...h,
        front:{...h.front,profile:{eaves:28.55,ridge:30,fullDepth:true,
          measured:{outline:h.outline,roof:{slopes:[[.135,-.059,29.46],[-.227,.122,30.897]],groups:[[0,1]]}}}},
      };
      break;
    // One slope, up to the tall house behind.
    case 1396821202:
      if (h.front?.profile?.eaves===30.3 && h.outline.length===4) return {...h,
        front:{...h.front,profile:{eaves:30.05,ridge:32.2,fullDepth:true,
          measured:{outline:h.outline,roof:{slopes:[[-.26,.104,30.024]],groups:[[0]]}}}},
      };
      break;
    case 1770637057:
      if (h.outline.length===4) return {...h,adjoining:[wall(h,2,32.2)]};
      break;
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

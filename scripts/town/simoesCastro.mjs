// Rua Simões de Castro, 2026. Preserve the field sheets and resolve the
// courtyard joints and roof planes with CMC 2021/24 and DGT LO-174361.
export function simoesCastro(plots) {
  function revise(id,ground,ring,update) {
    const o=plots[id];
    if(!o || o.front?.from!==2026 || o.front.ground!==ground || o.edge==null)return;
    const r=[...o.ring.slice(o.edge),...o.ring.slice(0,o.edge)];
    if(JSON.stringify(r)!==JSON.stringify(ring))return;
    const [x,z]=r[0], dx=r[1][0]-x,dz=r[1][1]-z,l=Math.hypot(dx,dz);
    const panel=(u,v,w,h)=>{
      const a=u-w/2,b=v-h/2;
      return {kind:'skylight',corner:[x+(dx*a+dz*b)/l,z+(dz*a-dx*b)/l],
        across:[dx*w/l,dz*w/l],up:[dz*h/l,-dx*h/l]};
    };
    const f={...o.front,profile:{...o.front.profile}};
    update(f,r,panel);
    plots[id]={...o,front:f,ring:[...r.slice(r.length-o.edge),...r.slice(0,r.length-o.edge)]};
  }

  revise(492,'d-spsppspppp',[[-595.5,-407.9],[-622.8,-432.1],[-624.6,-432.1],[-632.4,-423.4],[-604.1,-398.3]],(f,r)=>{
    // The full length of this party wall abuts the lower range of 532.
    f.profile={...f.profile,ridge:31.08,fullDepth:true,measured:{
      outline:r,adjoining:[{edge:3,start:0,end:37.9,top:24.68}],
      roof:{slopes:[[-.2982,.3332,27.8894],[.3083,-.3406,34.2985],[-.3278,-.3119,28.2782],[.4849,.3816,51.9089],[0,0,28.38]],
        groups:[[0,1,2,3],[4]]}
    }};
  });
  revise(2332,'s',[[-590.4,-402.9],[-595.5,-407.9],[-612.8,-388.8],[-607.3,-384.2]],(f,r,panel)=>{
    // The return used to cut into the higher wall of 1362.
    r[2]=[-612.6,-389];
    f.roof='hip';
    f.blindEdges=[2];
    f.profile={...f.profile,ridge:27.02,fullDepth:true,measured:{outline:r,roof:{
      slopes:[[.4454,.4003,29.2833],[-.4456,-.4082,24.7976],[-.3796,.4318,24.5694],[0,0,25.24]],
      groups:[[0,1,2],[3]],
      panels:[...[.75,2.02,4.49].map(u=>panel(u,8.48,.42,.81)),
        ...[.52,1.84,4.28,5.55].map(u=>panel(u,14.48,.42,.81))]
    }}};
  });
  revise(5605,'-d-',[[-586.3,-399.3],[-590.4,-402.9],[-597.7,-394.7],[-593.6,-391.1]],(f,r,panel)=>{
    f.blindEdges=[2];
    const m=f.profile.measured;
    f.profile.measured={...m,roof:{...m.roof,panels:[1.76,2.68,3.60].map(u=>panel(u,2.13,.85,1.12))}};
  });
  revise(714,'ps',[[-576.8,-391.1],[-586.3,-399.3],[-593.6,-391.1],[-597.7,-394.7],[-604.1,-387.4],[-596.4,-369.6]],(f,r)=>{
    const at=(edge,t)=>r[edge].map((x,i)=>x+t*(r[edge+1][i]-x));
    const a=at(2,.135),b=at(4,.275);
    f.blindEdges=[2];
    f.profile={eaves:23.95,ridge:26.4,fullDepth:true,parts:[
      {ring:[r[0],r[1],r[2],a,b,r[5]],edges:[0,1,2,-1,4,5],eaves:23.95,ridge:26.4,
        planes:[[-.305,.343,23.5864],[.3059,-.3446,29.4315],[-.2852,.3178,19.2471],
          [.2853,-.3149,33.6547],[-.0577,.0572,22.419],[0,0,23.95]],groups:[[0,1],[2,3],[4],[5]]},
      {ring:[r[3],r[4],b,a],edges:[3,4,-1,2],eaves:21.5,ridge:22.82,storeys:[1.42],planes:[[.20036,.18096,21.5]]}
    ]};
  });
}

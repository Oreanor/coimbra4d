// Rua da Nogueira, 2026. Street rows remain in codex-centre/seen.
// The measured planes and courtyard cuts are relative to the first facade.
export function nogueiraRoofs(plots) {
  function apply(n,outline,floors,ground,make) {
    const o=plots[n];
    if (!o?.front || o.front.from!==2026 || o.cleared || o.front.ground!==ground || o.floors!==floors ||
        o.front.profile?.measured || o.front.tiers || o.front.profile?.parts || !Number.isInteger(o.edge) ||
        JSON.stringify([...o.ring.slice(o.edge),...o.ring.slice(0,o.edge)])!==JSON.stringify(outline)) return;
    const [[x,z],[a,b]]=outline,l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
    const vec=(u,v)=>[u*ex+v*ez,u*ez-v*ex];
    const point=(u,v)=>[x+ex*u+ez*v,z+ez*u-ex*v];
    const panel=(u,v,w,d)=>({kind:'skylight',corner:point(u-w/2,v-d/2),across:vec(w,0),up:vec(0,d)});
    const stack=(u,v,w,y)=>({ring:[point(u-w,v-w),point(u+w,v-w),point(u+w,v+w),point(u-w,v+w)],
      plane:[0,0,y],chimney:true,inferred:true});
    const local=([a,b],k)=>[(a-x)*ex+(b-z)*ez,(a-x)*ez-(b-z)*ex,k];
    const profile=(eaves,ridge,roof,adjoining)=>({eaves,ridge,fullDepth:true,...(roof && {measured:{outline,roof,adjoining}})});
    o.front={...o.front,...make({panel,stack,profile,plan:outline.map(local),front:o.front})};
  }
  apply(107,[[-486.9,-256.1],[-463.7,-291.6],[-470,-295.3],[-469.1,-296.2],[-471,-297.6],[-483.3,-278.4],[-484.6,-279.3],[-496,-262],[-497.9,-265.2],[-496.5,-267.9],[-502.4,-281.1],[-506.1,-282.1],[-504.7,-286.6],[-501.1,-285.2],[-490.1,-293],[-482.8,-288.4],[-474.6,-299.8],[-488.7,-309.4],[-493.3,-305.8],[-496,-307.1],[-520.2,-290.7],[-521.6,-286.2],[-506.5,-255.1],[-504.7,-256.1],[-501.5,-249.2]],5,'-hhhhhh-pssssssss',({profile,front})=>({
    profile:profile(37.61,40.4),storeyWeights:[3.49,3.04,4.07,4.07,4.07],
    sides:{...front.sides,24:{...front.sides[24],rows:['--nnnn','-','-','-'],upperHalf:.39}},
    colonnade:{
      19:{depth:1.32,count:7,finish:'concrete',square:true},
      20:{depth:1.32,count:1,finish:'concrete',square:true},
      21:{depth:1.32,count:6,finish:'concrete',square:true},
      22:{depth:0,count:0,finish:'concrete'},
    },
  }));
  apply(5946,[[-451.3,-289.4],[-454.1,-291.6],[-462.3,-280.2],[-458.6,-277.9]],4,'XX',({profile})=>({
    profile:profile(28.42,30.53,{
      slopes:[[-.14938,.18836,28.42292],[.20886,-.32093,33.87081]],groups:[[0,1]],
    }),
  }));
  apply(7724,[[-459.1,-276.6],[-462.3,-272.9],[-458.6,-269.7],[-455.4,-273.8]],1,'g',({profile})=>({
    roof:'eaves',profile:profile(24.34,24.78,{slopes:[[.0591,-.06198,24.77067]],groups:[[0]],finish:'gravel'}),
  }));
  apply(933,[[-471.9,-308],[-450.9,-293],[-446.3,-299.8],[-449.5,-301.2],[-447.2,-306.2],[-445.4,-320.4],[-459.1,-312.6],[-463.2,-308],[-467.8,-312.2]],2,'-sss-s--',({profile,plan,panel,stack})=>{
    const inset=plan.map(()=>0);
    // The glazing over the two middle arches is set back behind a terrace.
    plan.splice(1,0,[7.06,0,-1],[7.06,1.56,0],[14.79,1.56,-1],[14.79,0,0]);
    return {
      tiers:[{first:0,inset},{first:1,inset,plan}],
      storeyWeights:[2.59,2.3],
      profile:profile(24.04,26.35,{
        slopes:[[0.16047,-0.21688,23.69001],[-0.21391,-0.27592,28.01707],[-0.21822,-0.14642,28.43549],[-0.41138,0.28346,31.82456],[-0.17506,-0.28444,27.18323],[0.35374,0.31563,24.82446],[-0.39664,-0.28857,28.4053]],
        groups:[[0,3],[5,6],[0,1],[0,2],[0,4]],
        panels:[panel(17.24,5.51,1.06,1.13),panel(22.28,1.82,1.72,.69)],
        caps:[stack(9.86,5.63,.18,25.64),stack(12.47,5.57,.18,25.67),
          stack(19.8,5.21,.26,25.87),stack(20.96,2.11,.28,25.41),stack(16.33,.75,.23,24.63)],
      },[{edge:1,start:0,end:6.42,top:27.77},{edge:7,start:0,end:6.25,top:30.3}]),
    };
  });
}

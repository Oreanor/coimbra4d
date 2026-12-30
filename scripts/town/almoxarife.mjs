// Rua do Almoxarife. DGT 2024, relative to the first vertex of each ring.
// See dossiers/today/rua-do-almoxarife for floor counts and visibility.
export function almoxarifeRoofs(plots) {
  function put(id,edge,ring,eaves,ridge,slopes,extra={}) {
    const o=plots[id];
    if (!o || o.cleared || (id===4496 ? o.front?.from!==2026 || o.front.profile?.ridge!==34.9 : o.seen || o.front)) return;
    if (JSON.stringify(o.ring)!==JSON.stringify(ring)) return;
    const outline=ring.slice(edge).concat(ring.slice(0,edge));
    const profile={eaves,ridge,fullDepth:true};
    if (slopes) {
      const roof={slopes,groups:[slopes.map((_,k)=>k)],...extra};
      profile.measured={outline,roof};
    } else profile.parts=extra;
    const floors=id===6241 || id===7121 ? 3 : o.floors;
    const use=o.use??([4210,6088,7121].includes(id)?'shop':'house');
    plots[id]={...o,use,edge,floors,front:{from:2026,...o.front,profile}};
  }
  put(6241,0,[[-346.5,-70],[-349.6,-73.2],[-354.7,-70.4],[-362.4,-67.7],[-361,-65]],28.16,30.52,
    [[-.2538,.1701,28.1647],[.2958,-.1095,33.359]]);
  put(7121,0,[[-355.1,-82.3],[-356.9,-85.5],[-365.6,-80.5],[-363.8,-77.7]],28.5,30.42,
    [[-.2665,.166,28.5026],[.2553,-.1222,32.0958]]);
  put(6646,2,[[-367.4,-92.8],[-364.2,-86.4],[-358.8,-89.6],[-362.4,-95.5]],35.07,36.86,
    [[-.2519,.1561,35.0756]]);
  put(4210,0,[[-351.9,-83.7],[-347.4,-72.7],[-339.6,-75.5],[-338.7,-78.7],[-341.4,-78.2],[-345.1,-86.4]],33.78,36.02,
    [[.2591,-.1062,33.7855],[-.0969,-.3077,37.5272]]);
  put(4496,2,[[-354.7,-97.4],[-353.7,-98.3],[-360.1,-106.5],[-364.7,-103.3],[-356,-90.5],[-351.9,-94.2]],30.44,33.65,
    [[.3923,-.257,33.4526],[.2588,.3751,30.4493]]);
  put(7232,0,[[-353.7,-86.9],[-351.9,-83.7],[-345.1,-86.4],[-346.5,-91]],31.04,33.05,
    [[.2049,-.0986,31.1537]]);
  put(6088,2,[[-346.5,-91],[-349.2,-97.8],[-356,-90.5],[-353.7,-86.9]],33.9,36.75,
    [[.2497,-.1369,34.051]],{panels:[{
      kind:'skylight',corner:[-351.6,-89.75],across:[.35,.55],up:[.52,-.33],count:1
    }]});
  // Raised middle roof with low wings at both ends.
  const ring=[[-356.9,-85.5],[-358.8,-89.6],[-369.3,-83.2],[-367.4,-80]];
  const [a,b,c,d]=ring;
  const mid=(p,q,t)=>p.map((x,k)=>x+(q[k]-x)*t);
  const u=mid(a,d,.25),v=mid(b,c,.25),w=mid(a,d,.75),x=mid(b,c,.75);
  const shift=([m,n,h],p)=>[m,n,h+m*(p[0]-a[0])+n*(p[1]-a[1])];
  put(6226,0,ring,32.04,35.4,null,[
    {ring:[a,b,v,u],edges:[0,1,-1,3],eaves:32.04,ridge:32.76,planes:[[-.1959,.1272,32.0411]]},
    {ring:[u,v,x,w],edges:[-1,1,-1,3],eaves:34.65,ridge:35.4,
      planes:[shift([-.1965,.1033,34.0456],u),shift([.1915,-.1123,36.7115],u)]},
    {ring:[w,x,c,d],edges:[-1,1,2,3],eaves:31.75,ridge:32.73,planes:[shift([.2269,-.165,35.1001],w)]}
  ]);
}

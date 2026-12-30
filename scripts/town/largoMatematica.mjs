// CMC survey of the Largo, plate 3, and DGT. See matematica-apostolos/pass-132.md.
// The lower, three-storey elevation faces the square, not the uphill Rua.
export function largoMatematica(plots) {
  const o=plots[2120];
  if (!o || o.front || o.seen || o.cleared ||
      JSON.stringify(o.ring)!=='[[-40.4,-100.1],[-51.8,-108.3],[-58.7,-98.3],[-60.5,-94.2],[-55.5,-91.9],[-54.1,-94.2],[-48.2,-89.6]]') return;
  const outline=[...o.ring.slice(1),o.ring[0]], [a,b]=outline;
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]), x=(b[0]-a[0])/w,z=(b[1]-a[1])/w;
  const q=(s,t)=>[a[0]+s*x+t*z,a[1]+s*z-t*x];
  const p=(u,v,h)=>[u*x+v*z,u*z-v*x,h];
  const rect=(l,r,f,d)=>[q(r,f),q(r,d),q(l,d),q(l,f)];
  const roof={
    slopes:[p(.4161,-.0049,99.45),p(-.4938,.0202,106.11),p(-.0238,.43,99.94),p(.0175,-.4887,102.4)],
    groups:[[0,1,2],[0,2,3]],
    caps:[
      {ring:rect(6.23,9.09,.61,5.63),plane:[0,0,102.42],gable:.61,dormer:true,guardedDormer:1.04,tiled:true},
      {ring:rect(1.09,1.67,1.99,2.63),plane:[0,0,102.07],chimney:true}
    ]
  };
  const front={
    from:2026,wall:'white',frame:'white',band:'stone',shop:'timberDark',pane:'sash',rails:'iron',
    ground:'Avdh',entryHeads:'a-a-',groundWeights:[5.5,1.8,2.9,1.6],entryWidths:{1:2.6,3:1.22},
    rows:['wjw','ss'],upperWeights:[1.2,1.3,.77],paneGrid:{2:[4,4]},lantern:.43,lanternLevel:2,
    sides:{1:{ground:'-',rows:['w','w']},6:{ground:'wddw',rows:['wwww'],floors:2,followPavement:true}},
    profile:{eaves:99.7,ridge:103.03,fullDepth:true,measured:{outline,roof}}
  };
  plots[2120]={...o,edge:1,floors:3,front};
}

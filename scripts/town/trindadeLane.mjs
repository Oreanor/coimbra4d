// Travessa da Trindade 2026. Origins, plane fits, orthophotos and camera
// evidence in dossiers/today/travessa-da-trindade/pass-136.md.
const round=n=>Math.round(n*10)/10;
const point=(s,t)=>[.1-.468*s-.884*t,274.3-.884*s+.468*t];
const q=(s,t)=>point(s,t).map(round);
const rect=(a,b,c,d)=>[point(b,c),point(b,d),point(a,d),point(a,c)];
const stack=(s,t,h,w=.45,d=.45)=>({ring:rect(s-w/2,s+w/2,t-d/2,t+d/2),plane:[0,0,h],chimney:true});
const dormer=(s,w,c,d,h,rise)=>({
  ring:c<d?rect(s-w/2,s+w/2,c,d):rect(s+w/2,s-w/2,c,d),
  plane:[0,0,h],hipRise:rise,dormer:true,tiled:true
});
const light=(s,t,w,h,count=1)=>({kind:'skylight',corner:point(s,t),
  across:[-.468*w,-.884*w],up:[-.884*h,.468*h],count});
const originals={
  3528:[[-9.9,269.3],[-5.8,277.5],[.1,274.3],[-6.2,262.5],[-18.6,268.4],[-16.7,272]],
  6193:[[-6.2,262.5],[-8.1,258.8],[-10.8,260.6],[-10.3,261.6],[-14,262.9],[-14.4,262],[-20.4,264.8],[-18.6,268.4]],
  5276:[[-10.3,254.3],[-19,257.9],[-19.5,256.5],[-21.3,257],[-18.1,263.4],[-14.4,262],[-14,262.9],[-10.3,261.6],[-10.8,260.6],[-8.1,258.8]],
  6407:[[-19,257.9],[-10.3,254.3],[-12.6,249.7],[-20.8,253.3]]
};

export function trindadeLane(plots) {
  // Retain the survey point and historical ring in the source plots. All
  // four measured walls meet. Never move just one half of a party wall.
  for(const [id,ring] of Object.entries(originals)) {
    const o=plots[id];
    if(!o || o.front || o.seen || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(ring))return;
  }
  function add(id,outline,eaves,ridge,front,planes,extra) {
    const [x,z]=outline[0];
    const slopes=planes.map(([u,v,h])=>{
      const a=-.468*u-.884*v,b=-.884*u+.468*v;
      return [a,b,h+a*(x-.1)+b*(z-274.3)];
    });
    const roof={slopes,groups:[slopes.map((_,i)=>i)],...extra};
    plots[id]={...plots[id],ring:outline,edge:0,floors:3,front:{
      from:2026,wall:'white',band:'stone',frame:'white',shop:'timberDark',pane:'casement',
      rails:'iron',...front,profile:{eaves,ridge,fullDepth:true,measured:{outline,roof}}
    }};
  }
  const a=q(13.23,.99),b=q(16.42,1.02),c=q(22.96,.97);
  const rear=[-18.5,268.5],lower=[-20.4,264.8];
  add(3528,[q(-1.26,.94),a,rear,[-17.2,270.7],[-16.7,271.9],[-9.9,269.3],[-5.2,278.6]],92.91,97.24,{
    ground:'-wdwdw',groundWeights:[2.78,2.4,1.96,2.16,2.1,2.72],
    entryWidths:{2:1.04,3:1.13,4:1.1,5:1.04,6:1.1},entryHeights:{3:2.55,5:2.55},
    rows:['-sss','-www'],upperWeights:[2.92,3.54,3.92,4.11],
    upperHalf:.61,upperTop:2.68,paneGrid:{2:[2,2],3:[4,3]},
    transomRows:[3],blindEdges:[1,3,4,5],balconyBase:'white',balconyDetail:{2:{pattern:'lattice'}},
    bayDetails:{1:{2:{grid:[4,4]},4:{grid:[4,4]},6:{grid:[3,3]}}},
    sides:{2:{ground:'-',rows:['-','r']},6:{ground:'-',rows:['-','-']}}
  },[[0,.654,93.29],[0,-.7,98.91],[3.95,0,86.6],[.409,-.034,92.064],[0,-.29,99.37],[0,0,92.93],
     [-.65,0,105.55]],{
    groups:[[0,1,2],[3,4,0,6],[5]],
    caps:[{...dormer(6.89,2.1,1.16,3.54,95.68,.37),cheeks:'slate'},
      {...dormer(11.04,2.06,1.2,3.58,95.68,.37),cheeks:'slate'},
      stack(6.85,5.88,96.16,.47,.42)]
  });
  const joint=[[-10.8,260.6],[-10.3,261.6],[-14,262.9],[-14.4,262]];
  add(6193,[a,b,...joint,lower,rear],96.02,99.61,{
    ground:'dd',rows:['w','w'],pane:'plain',paneGrid:{2:[2,1],3:[2,1]},upperHalf:.54,upperTop:2.09,
    entryWidths:{1:.89,2:.89},entryHeights:{1:2.51,2:2.51},blindEdges:[1,2,3,4,7]
  },[[0,.278,97.36],[0,-.281,101.72],[0,8,80.58],[0,-8,192.9],[0,0,96.09]],{
    groups:[[0,1,2,3],[4]],
    caps:[{ring:rect(13.38,16.31,1.08,1.94),plane:[0,0,96.12],sunken:true,finish:'slate'},
      {ring:rect(13.99,17.74,12.1,13.63),plane:[0,0,96.1],sunken:true,finish:'slate'},
      stack(13.85,2.27,98.66,.47,.45),stack(16.07,5.36,99.47)]
  });
  add(5276,[b,c,[-19,257.9],[-19.5,256.5],[-21.3,257],[-18.1,263.4],...joint.slice().reverse()],96.04,98.94,{
    wall:'limeSmoke',band:'white',ground:'dwd',rows:['ww','ww'],entryWidths:{1:1.22,3:1.22},
    entryHeights:{1:2.82,3:2.82},entryHeads:'F-F',shop:'doorRed',paneGrid:{2:[2,3],3:[2,3]},
    upperHalf:.62,upperTop:2.8,blindEdges:[1,2,6,7,8,9]
  },[[0,.36,96.36],[0,-.38,101.34]],{
    panels:[light(19.2,4.69,2.95,2.02,5),light(19.2,6.71,2.95,1.93,5),
      light(19.72,2.23,.59,.79),light(18.9,9.52,.62,.65)],
    caps:[stack(21.4,9.79,98.49,.59,.5),stack(22.35,3.71,98.65,.43,.48)]
  });
  add(6407,[c,[-12.6,249.7],[-20.8,253.3],[-19,257.9]],94.91,97.43,{
    wall:'limeFaint',frame:'timberDark',ground:'dw',rows:['ww','ww'],shop:'doorRed',
    entryWidths:{1:1.22},paneGrid:{2:[3,3],3:[3,3]},blindEdges:[1,3]
  },[[0,.535,94.61],[0,-.524,100.2]],{
    caps:[dormer(24.97,2.96,1.27,3.93,96.61,.51),dormer(25.14,1.98,8.43,6.52,96.69,.39),
      stack(23.62,4.12,97.25,.42,.48),stack(23.78,8.76,97.28,.61,.41)]
  });
}

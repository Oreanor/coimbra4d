// 2026 only. See dossiers/today/avenida-emidio-navarro.
const lerp=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t];
const same=(o,ring)=>o && !o.cleared && !o.front?.profile && JSON.stringify(o.ring)===JSON.stringify(ring);
function slab(ring,edges,eaves,finish='gravel') {
  return {ring,edges,eaves,ridge:eaves,planes:[[0,0,eaves]],finish};
}
function axes([a,b]) {
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;
  const vector=(u,v)=>[u*x+v*z,u*z-v*x];
  const point=(u,v)=>vector(u,v).map((w,i)=>w+a[i]);
  const rect=(u,v,w,d)=>[point(u,v),point(u+w,v),point(u+w,v+d),point(u,v+d)];
  const light=(u,v,w=.79,d=.74)=>({kind:'skylight',corner:point(u-w/2,v-d/2),across:vector(w,0),up:vector(0,d)});
  const stack=(u,v,w,d,y)=>({ring:rect(u-w/2,v-d/2,w,d),plane:[0,0,y],chimney:true});
  const dormer=(u,v,w,d,y,gable)=>{
    const [a,b,c,e]=rect(u-w/2,v,w,d);
    return {ring:[b,c,e,a],plane:[0,0,y],dormer:true,gable};
  };
  return {point,vector,rect,light,stack,dormer};
}

function terraces(plots) {
  // The repeated street observations determine the floor count. Where a
  // deep attic raises the external roof, retain the two occupied levels.
  function apply(n,outline,floors,bays,eaves,ridge,make) {
    const o=plots[n];
    if (!o?.front || o.front.profile || o.front.setback || o.front.terrace || o.front.roofRooms ||
        o.floors!==floors || o.front.bays!==bays || o.cleared || !Number.isInteger(o.edge) ||
        JSON.stringify([...o.ring.slice(o.edge),...o.ring.slice(0,o.edge)])!==JSON.stringify(outline)) return;
    const {adjoining,...roof}=make(axes(outline));
    roof.groups??=[roof.slopes.map((_,i)=>i)];
    o.front={...o.front,roof:o.front.roof==='flat'?'eaves':o.front.roof,
      profile:{eaves,ridge,fullDepth:true,measured:{outline,roof,adjoining}}};
  }
  apply(465,[[-10.8,505.1],[17,530.6],[20.2,529.3],[20.7,530.2],[25.7,525.6],[19.8,516.5],
    [15.7,513.3],[16.6,511.9],[8.8,505.5],[9.7,504.6],[-.8,496]],7,11,44.47,45.89,({rect,stack})=>({
    slopes:[[.10788,-.11534,44.9964],[-.10726,.11529,46.77706]],
    adjoining:{edge:4,start:0,end:10.85,top:36.46},
    caps:[
      {ring:rect(5.04,3.8,7.88,5.63),plane:[0,0,47.41]},
      {ring:rect(29.95,5.13,7.82,4.87),plane:[0,0,47.43]},
      ...[[4,6.35],[9.1,3.1],[10.94,10.8],[13.74,11.63],[14.2,6.3],[21.1,5.1],
        [24.36,6.4],[24.36,2.52],[30.87,2.6],[37.24,2.46],[35.96,4.43]].map(
        ([u,v])=>stack(u,v,.58,.58,46.68-.14*Math.abs(v-5.65))),
    ],
  }));
  apply(2768,[[-173.2,353.7],[-165.9,360.5],[-155.4,349.1],[-162.7,342.3]],3,4,32.84,36.03,()=>({
    slopes:[[.23612,-.25767,33.70789],[-.24041,.25445,38.31885]],
  }));
  // DGT 2025 shows the repaired covering. Do not copy the open 2024 site.
  apply(1866,[[-165.9,360.5],[-155.8,370.1],[-145.3,357.8],[-155.4,349.1]],2,5,30.54,34.36,({light,vector})=>({
    slopes:[[...vector(0,.52),30.57],[...vector(0,-.44),37.61],
      [...vector(.46,0),30.57],[...vector(-.46,0),36.97],[...vector(0,-.55),33.77]],
    groups:[[0,1],[2,3,4]],
    panels:[light(3.24,3.83),light(6.94,3.93),light(10.11,4.03),light(3.23,9.62),light(9.51,9.89)],
  }));
  apply(2300,[[-155.8,370.1],[-147.6,377.4],[-136.7,365.5],[-145.3,357.8]],4,4,35.42,39.46,({light,vector,stack})=>({
    slopes:[[.32869,-.34635,35.67519],[-.31324,.3498,43.02327],
      [-.15997,.1966,41.42186],[-.3339,-.30699,41.63507],[.31824,.29543,37.21078],
      [...vector(0,.41),34.4]],
    groups:[[0,1],[2,3,4,5]],
    panels:[light(1.75,6.45,1.08,1.17),light(1.75,8.94,1.08,1.17)],
    caps:[stack(.61,13.3,.65,1.08,39.82)],
  }));
  apply(2761,[[-147.6,377.4],[-140.8,383.8],[-129.4,371.9],[-136.7,365.5]],2,3,30.78,38.02,({stack,dormer,rect})=>({
    slopes:[[.40231,-.43209,34.09729],[-.39805,.43233,41.92216]],
    caps:[dormer(4.68,.06,2.1,1.49,34.99,.53),stack(2.42,7.99,1.26,.94,39.72),
      {ring:rect(3.28,10.05,2.79,3.18),plane:[0,0,36.57],tiled:true}],
  }));
  apply(1330,[[-138.5,386.1],[-128.5,395.2],[-115.2,380.6],[-125.3,371.5]],4,4,37.34,41.85,({light,stack})=>({
    slopes:[[-.43031,-.37886,45.774],[.4312,.38496,38.05515],
      [-.38324,.4206,48.69219],[.39634,-.4276,38.15626]],
    panels:[light(1.89,10.96,1.02,1.24)],
    caps:[stack(1.26,17.42,1.21,1.12,42.38)],
    adjoining:{edge:2,start:0,end:13.6,top:26.49},
  }));
  apply(2215,[[-127.1,396.1],[-119.3,403.4],[-107.9,391.1],[-117.1,382.4],[-119.8,385.6],[-118.9,387]],2,5,30.63,35.89,({vector})=>({
    slopes:[[.48947,.44112,32.40511],[-.47561,-.43025,39.49212],
      [-.49273,.52801,42.16297],[...vector(0,.62),32.46],[0,0,30.65]],
    groups:[[0,1,2,3],[4]],
  }));
  apply(2721,[[-116.6,405.7],[-109.3,412.5],[-98.8,401.1],[-107,394.3]],2,5,30.82,36.86,({dormer,stack})=>({
    slopes:[[.31227,-.33132,34.15953],[-.29359,.31175,39.23687]],
    caps:[dormer(5.18,.06,1.7,1.91,35.06,.39),stack(8.43,5.81,1.9,.82,38.14)],
    adjoining:{edge:2,start:0,end:10.66,top:26.47},
  }));
  apply(2889,[[-109.3,412.5],[-101.1,419.8],[-92,409.8],[-99.7,402.5]],3,4,33.04,38.03,({stack})=>({
    slopes:[[.41764,-.4466,34.33255],[-.39968,.43937,41.47945]],
    caps:[stack(1.07,9.16,.94,1.31,39.13)],
    adjoining:{edge:2,start:6.42,end:10.61,top:26.75},
  }));
}

function arches(plots) {
  const red=plots[1273];
  if (same(red,[[-212.8,288.9],[-213.7,290.3],[-217.8,286.2],[-230.6,299.4],[-220.1,309.4],[-206.4,294.8]]) &&
      red.edge===3 && red.floors===2 && red.front?.oculi===3 && red.front.roof==='eaves') {
    const outline=[...red.ring.slice(3),...red.ring.slice(0,3)];
    const {rect,light}=axes(outline);
    const roof={
      slopes:[[.41366,.35774,33.14643],[-.39591,-.36905,40.64871],[-.32272,.35681,41.91248],[.42754,-.45099,34.14508]],
      groups:[[0,1,2,3]],
      panels:[
        ...[2.89,6.33,9.67,13.32].map(v=>light(2.07,v,.68,.77)),
        ...[3.01,6.35,9.89,13.43].map(v=>light(11.64,v,.68,.77)),
        light(5.34,.83),light(8.83,.83),light(5.91,15.56),light(8.11,15.91),
      ],
      caps:[
        {ring:rect(.37,4.42,.84,.97),plane:[0,0,36.24],chimney:true,inferred:true},
        {ring:rect(3.21,7.36,1.36,1.16),plane:[0,0,38.39],chimney:true},
        {ring:rect(9.68,15.56,1.27,1.02),plane:[0,0,37.57],chimney:true},
      ],
    };
    red.front={...red.front,profile:{eaves:31.04,ridge:36.98,fullDepth:true,measured:{outline,roof}}};
  }
  const hall=plots[417];
  if (same(hall,[[-220.1,309.4],[-206.4,322.2],[-202.8,318.1],[-201.4,319.5],[-198.2,315.8],[-199.6,314.5],
      [-195,309.9],[-194.1,311.3],[-190.9,307.6],[-192.3,306.7],[-186.4,300.3],[-200.5,291.7],
      [-201.4,293],[-202.8,292.1],[-203.7,293],[-204.2,292.6]]) &&
      hall.edge===0 && hall.floors===2 && hall.front?.oculi===1 && hall.front.roof==='gable') {
    const outline=hall.ring,{rect,vector}=axes(outline);
    // Terminate the hipped end over the lower yard slab. Keep the
    // continuous street elevation so the documented oculus survives.
    const roof={
      slopes:[[.39869,.3765,31.95258],[-.41455,-.37888,42.38043],[-.30295,.32661,44.89212],
        [...vector(0,-9),35+9*22.48],[0,0,31.05]],
      groups:[[0,1,2,3],[4]],
      caps:[
        {ring:rect(7.11,17.92,.88,1.05),plane:[0,0,37.51],chimney:true},
        {ring:rect(10.47,18.26,.94,.92),plane:[0,0,37.56],chimney:true},
        {ring:rect(.46,16.98,.63,.88),plane:[0,0,34.08],chimney:true,inferred:true},
        {ring:rect(.57,20.22,.65,.82),plane:[0,0,33.73],chimney:true,inferred:true},
      ],
    };
    hall.front={...hall.front,profile:{eaves:31.04,ridge:37.03,fullDepth:true,measured:{outline,roof}}};
  }
  const white=plots[588];
  if (same(white,[[-161.3,340.9],[-168.1,334.5],[-159.5,325.9],[-166.3,319.5],[-170.4,323.6],[-169.5,324.5],
      [-175.9,331.8],[-177.7,330],[-187.3,340],[-173.2,353.7]]) &&
      white.edge===8 && white.floors===4 && white.front?.bays===8 && white.front.roof==='flat') {
    const [c,d,e,f,g,h,i,j,a,b]=white.ring;
    const x=lerp(a,j,.226),y=lerp(b,c,.18);
    const {rect}=axes([a,b]);
    const back=slab([x,y,c,d,e,f,g,h,i,j],[-1,1,2,3,4,5,6,7,8,9],37.77,'white');
    back.masonry=[{ring:rect(7.64,8.48,4.28,5.25),bottom:37.72,top:39.63}];
    white.front={...white.front,profile:{eaves:34.41,ridge:39.63,fullDepth:true,
      parts:[slab([a,b,y,x],[0,1,-1,9],34.41,'white'),back]}};
  }
}

function west(plots) {
  const long=plots[587];
  if (same(long,[[-465,104.2],[-453.6,90.1],[-462.3,76.9],[-473.2,81],[-472.8,82.3],[-481.4,86.4],[-483.7,89.2]]) &&
      long.edge===6 && long.floors===6 && long.front?.bays===7 && long.front.roof==='flat' && long.front.sideGate==='left') {
    const [b,c,d,e,f,g,a]=long.ring;
    const {rect}=axes([a,b]);
    const right=lerp(b,c,.9),left=lerp(e,d,.34);
    const front=slab([a,b,right,left,e,f,g],[0,1,-1,3,4,5,6],43.95);
    front.masonry=[
      {ring:rect(19.67,2.4,3.04,4.35),bottom:43.9,top:46.46},
      {ring:rect(16.85,6.75,6.92,4.1),bottom:43.9,top:46.54},
    ];
    front.covers=[{corners:rect(.48,.25,18.75,3.42).map(p=>[...p,43.99]),finish:'white'}];
    long.front={...long.front,profile:{eaves:43.95,ridge:46.54,fullDepth:true,
      parts:[front,slab([left,right,c,d],[-1,1,2,3],30.35)]}};
  }
  const narrow=plots[2439];
  if (same(narrow,[[-459.6,108.8],[-444,97.8],[-454.1,90.5],[-465,104.2]]) &&
      narrow.edge===3 && narrow.floors===6 && narrow.front?.bays===6 && narrow.front.roof==='flat') {
    const [b,c,d,a]=narrow.ring;
    const {rect}=axes([a,b]);
    const street=slab([a,b,c,d],[0,1,2,3],44.14);
    street.masonry=[
      {ring:[lerp(a,d,.245),lerp(b,c,.232),lerp(b,c,.566),lerp(a,d,.598)],bottom:44.1,top:47.02},
      {ring:rect(2.42,10.48,2.52,4.74),bottom:44.1,top:46.65},
      {ring:rect(4.94,10.48,3.8,4.84),bottom:44.1,top:45.32},
    ];
    narrow.front={...narrow.front,profile:{eaves:44.14,ridge:47.02,fullDepth:true,parts:[street]}};
  }
  const corner=plots[1926];
  if (same(corner,[[-493.8,76.9],[-485.1,70.5],[-495.6,54.5],[-504.7,60.9]]) &&
      corner.edge===3 && corner.floors===3 && corner.front?.bays===8 && corner.front.roof==='flat') {
    const [b,c,d,a]=corner.ring,outline=[a,b,c,d];
    const {rect,point,vector,light}=axes(outline);
    const roof={
      slopes:[[.50733,-.34516,34.95943],[-.50496,.33956,40.87006],[-.38202,-.51335,47.03869]],
      groups:[[0,1,2]],
      panels:[
        ...[2.64,8.16,12.36,15.81].map(u=>light(u,1.3)),
        ...[6.26,8.34,12.36,15.67].map(u=>light(u,8.82,.67,.67)),
        {kind:'solar',corner:point(17.33,2.6),across:vector(0,4.86),up:vector(-1.11,0),count:4},
      ],
      caps:[
        {ring:rect(3.02,3.95,1.94,1.98),plane:[0,0,38.85]},
        {ring:rect(.25,6.42,1.13,.91),plane:[0,0,37.83],chimney:true},
        {ring:rect(14.03,9.21,1.84,1.11),plane:[0,0,37.14],chimney:true},
      ],
    };
    corner.front={...corner.front,roof:'eaves',profile:{eaves:34.04,ridge:37.92,fullDepth:true,
      measured:{outline,roof,adjoining:{edge:2,start:0,end:13.54,top:28.91}}}};
  }
}

function easternBlocks(plots) {
  const blue=plots[2544];
  if (same(blue,[[-10.8,505.1],[-.3,495.5],[-2.6,493.2],[-3,493.7],[-9.4,487.3],[-19.5,496.4]]) &&
      blue.floors===7 && blue.edge===5 && blue.front?.bays===4 && blue.front.roof==='flat') {
    const ring=[blue.ring[5],...blue.ring.slice(0,5)],{rect}=axes(ring);
    const part=slab(ring,[0,1,2,3,4,5],45.59);
    part.masonry=[
      {ring:rect(8.92,4.82,3.37,3.82),bottom:45.53,top:48.89},
      {ring:rect(9.64,8.64,2.83,5.26),bottom:45.53,top:48.42},
      {ring:rect(4.23,5.06,.53,.74),bottom:45.53,top:46.34},
    ];
    blue.front={...blue.front,profile:{eaves:45.59,ridge:48.89,fullDepth:true,parts:[part]}};
  }
  const yard=plots[7639];
  if (same(yard,[[2,485],[-1.2,487.8],[3.3,492.3],[6.1,489.6]]) && !yard.front && !yard.sure && yard.floors===1) {
    const part=slab([yard.ring[3],...yard.ring.slice(0,3)],[0,1,2,3],25.69);
    plots[7639]={...yard,edge:3,front:{from:2026,roof:'flat',profile:{eaves:25.69,ridge:25.69,fullDepth:true,parts:[part]}}};
  }
  const hotel=plots[193];
  if (!same(hotel,[[-63.2,455.4],[-54.1,445.3],[-59.6,440.8],[-55,435.8],[-87.9,405.7],[-101.1,419.8]]) ||
      hotel.edge!==5 || hotel.floors!==6 || hotel.front?.setbackLevels!==2 || hotel.front.bays!==16) return;
  const [b,c,d,e,f,a]=hotel.ring;
  const {point:p,rect,light}=axes([a,b]);
  // The recessed block starts behind a single glazed floor on the right,
  // but behind the fourth storey on the left. Keep the two roofs separate.
  const x=p(18.14,0),y=p(18.14,4.56),z=p(18.14,5.92),j=p(11.62,5.92);
  const k=p(11.62,13),m=lerp(a,f,13/Math.hypot(f[0]-a[0],f[1]-a[1]));
  const atBack=lerp(f,e,11.62/44.6),t=p(44.6,4.56);
  const left=slab([a,x,y,z,j,k,m],[0,-1,-1,-1,-1,-1,5],35.2);
  const right=slab([x,b,c,d,t,y],[0,1,-1,-1,-1,-1],25.95);
  right.panels=Array.from({length:5},(_,i)=>[-.76,.76].map(du=>light(21.86+5.88*i+du,1.71,.89,.82))).flat();
  const main=slab([y,t,d,e,atBack,k,j,z],[0,-1,-1,-1,-1,-1,0,-1],40.81);
  main.masonry=[
    {ring:Array.from({length:28},(_,i)=>p(15.56+3.89*Math.cos(i*Math.PI/14),12.1+3.89*Math.sin(i*Math.PI/14))),
      bottom:40.76,top:44.11},
    {ring:rect(28.7,13.8,15.77,5.3),bottom:40.76,top:44.82},
  ];
  const yardWing=slab([m,k,atBack,f],[-1,-1,-1,5],27.42);
  hotel.front={...hotel.front,setback:false,profile:{eaves:40.81,ridge:44.82,fullDepth:true,parts:[left,right,main,yardWing]}};
}

export function navarroRoofs(plots) {
  easternBlocks(plots);
  west(plots);
  arches(plots);
  terraces(plots);
  const tower=plots[161];
  if (same(tower,[[-19.5,496.4],[2.4,476.8],[-27.7,448.5],[-47.7,470.4]]) &&
      tower.edge===3 && tower.floors===8 && tower.front?.roofRooms===2 && tower.front.roof==='flat') {
    // Keep the entire observed frontage in one volume. The north-east
    // terrace is 18 m below the street roof, separated by the tall spine.
    const [b,c,d,a]=tower.ring;
    const at=(u,v)=>lerp(lerp(a,d,v),lerp(b,c,v),u);
    const left=at(0,.37),right=at(1,.37);
    const x=at(.14,.37),y=at(.51,.37),z=at(.79,.37);
    const u=at(.135,1),v=at(.49,1),w=at(.76,1);
    const front=slab([a,b,right,left],[0,1,-1,3],46.17);
    front.masonry=[{ring:[at(.144,.145),at(.518,.145),y,x],bottom:46.12,top:58.14}];
    tower.front={...tower.front,profile:{eaves:46.17,ridge:58.14,fullDepth:true,parts:[
      front,
      slab([left,x,u,d],[-1,-1,2,3],33.64),
      slab([x,y,v,u],[-1,-1,2,-1],55.02),
      slab([y,z,w,v],[-1,-1,2,-1],27.77),
      {...slab([z,right,c,w],[-1,1,2,-1],28.84),
        windowSpan:{edge:2,start:3.85,end:9.91,above:25.97}},
    ]}};
  }
  const yard=plots[5383];
  if (same(yard,[[-96.5,405.2],[-86,394.7],[-89.2,391.5],[-99.7,402.5]]) &&
      !yard.front && !yard.seen && !yard.sure && yard.floors===4) {
    const [a,b,c,d]=yard.ring;
    const x=lerp(a,b,.452),y=lerp(d,c,.45);
    const parts=[
      {ring:[a,x,y,d],edges:[0,-1,2,3],eaves:25.48,ridge:26.73,planes:[[-.12893,.12255,26.728]]},
      {ring:[x,b,c,y],edges:[-1,1,2,-1],eaves:22.71,ridge:22.87,planes:[[-.029,-.00923,22.79]],finish:'white'},
    ];
    plots[5383]={...yard,edge:0,floors:1,front:{from:2026,blindEdges:[2,3],
      profile:{eaves:25.48,ridge:26.73,fullDepth:true,parts}}};
  }
}

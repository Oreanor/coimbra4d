// Rua da Fornalhinha. CMC 2021/24, DGT LO-174361, and the 2022 Corvo
// field notes. Coordinates for the roof features use the first wall as axis.
const sites={
  1153: [2,[[-393,-148],[-394.3,-148],[-390.2,-137.9],[-372.4,-143.4],[-377.9,-159.4],[-394.3,-152.1]],3,"ssw"],
  1208: [1,[[-372.4,-117.4],[-376.1,-127],[-389.8,-122.4],[-388.4,-115.6],[-383.8,-102.8],[-376.6,-106.9],[-377,-107.8],[-369.7,-111.9]],4,"ssds"],
  2797: [0,[[-372,-129.7],[-358.3,-134.7],[-362.4,-144.8],[-375.2,-140.2]],5,null],
  4992: [1,[[-375.2,-140.2],[-382,-137.5],[-378.4,-127.9],[-372,-129.7]],4,"ddd"],
  5242: [1,[[-348.3,-138.9],[-356.5,-136.1],[-352.4,-127.9],[-345.5,-132]],5,null],
  6686: [1,[[-368.8,-118.8],[-372,-128.4],[-376.1,-127],[-372.4,-117.4]],5,null],
  6863: [0,[[-366.5,-129.7],[-372,-128.4],[-369.3,-121.1],[-364.7,-122.9]],5,null],
  7161: [3,[[-364.2,-122],[-359.7,-124.3],[-361,-126.1],[-362.4,-131.1],[-366.5,-129.7]],3,null],
  7486: [1,[[-355.1,-128.4],[-357.4,-132.5],[-362.4,-131.1],[-361,-126.1]],4,null],
};

export function fornalhinhaRoofs(plots){
  for(const [idText,[edge,expected,floors,ground]] of Object.entries(sites)){
    const id=Number(idText),o=plots[id];
    if(!o || o.cleared || o.front?.profile || (o.front?.ground??null)!==ground ||
        (o.edge!=null && o.edge!==edge) || JSON.stringify(o.ring)!==JSON.stringify(expected))continue;
    const r=[...o.ring.slice(edge),...o.ring.slice(0,edge)];
    const [x,z]=r[0],l=Math.hypot(r[1][0]-x,r[1][1]-z),dx=(r[1][0]-x)/l,dz=(r[1][1]-z)/l;
    const p=(u,v)=>[x+dx*u+dz*v,z+dz*u-dx*v];
    const rect=(u,v,w,d)=>[p(u,v),p(u+w,v),p(u+w,v+d),p(u,v+d)];
    const light=(u,v,w=.62,d=.89)=>({kind:'skylight',corner:p(u-w/2,v-d/2),across:[dx*w,dz*w],up:[dz*d,-dx*d]});
    const stack=(u,v,h,w=.58,d=w)=>({ring:rect(u-w/2,v-d/2,w,d),plane:[0,0,h],chimney:true});
    const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    const rebase=(a,[m,n,c])=>[m,n,c+(a[0]-x)*m+(a[1]-z)*n];
    function fit(eaves,ridge,slopes,{outline=r,blindEdges,adjoining,parts,overrides,...items}={}){
      const profile={eaves,ridge,fullDepth:true};
      if(parts)profile.parts=parts;
      else profile.measured={outline,adjoining,roof:{slopes,groups:[slopes.map((_,j)=>j)],...items}};
      plots[id]={...o,edge,floors,front:{...o.front,from:2026,profile,blindEdges,...overrides}};
    }
    if(id===1153){
      // The visible left terrace stops below the two uninterrupted rear pitches.
      const start=.197,first=p(start*l,0),cut=lerp(r[0],r[5],.49);
      const outline=[first,...r.slice(1),cut,p(start*l,5.32)];
      const planes=[[-.1472,-.4121,32.0509],[.1692,.4252,38.5798]];
      fit(32.03,35.42,planes.map(q=>rebase(first,q)),{outline,blindEdges:[4],
        overrides:{setbackStart:start,storeyWeights:[4.98,4.05,4.06]},
        panels:[light(6.6,5.89),light(11.02,6.04),light(6.45,9.54),light(10.98,9.66)]});
    }
    if(id===1208){
      // Split at the two visible drops. Keep all six window axes and the
      // entrance of the street front together on the first piece.
      const a=lerp(r[1],r[2],.55),q=p(11.1,3.8);
      const b=lerp(r[2],r[3],.121),c=p(11.1,8.54),d=p(11.1,7.21),e=p(5.56,7.21);
      const f=p(5.56,11.25),g=lerp(r[7],r[6],.16),h=lerp(r[6],r[5],.83),j=lerp(r[4],r[3],.518);
      fit(32.89,36.98,[],{blindEdges:[3,5],parts:[
        {ring:[r[0],r[1],a,q,d,e,f,g,r[7]],edges:[0,1,-1,-1,-1,-1,-1,7,7],
          planes:[[.1408,.3491,32.8877]],eaves:32.89,ridge:37.24,panels:[light(3.21,4.48,.46,.54)]},
        {ring:[q,a,r[2],b,c,d],edges:[-1,1,2,-1,-1,-1],eaves:32.64,ridge:34.2,
          planes:[rebase(q,[-.0856,-.2844,35.2661])]},
        {ring:[g,f,h,r[6]],edges:[-1,-1,5,6],eaves:32.41,ridge:35.8,
          planes:[rebase(g,[.4588,-.2034,35.6509])],caps:[stack(.04,13.43,37.68,1.05,1.9)]},
        {ring:[e,d,c,j,r[4],r[5],h,f],edges:[-1,-1,-1,3,4,5,-1,-1],eaves:28.99,ridge:30.98,
          planes:[rebase(e,[.2942,-.1211,32.7212])],caps:[stack(8.45,9.94,31.76,1.29,.68),
            {ring:rect(5.58,7.24,1.93,1.73),plane:[0,0,32.35],finish:'tile'}],
          panels:[light(7.13,10,.64,.68)]},
        {ring:[c,b,r[3],j],edges:[-1,2,3,-1],eaves:28.54,ridge:29.72,
          planes:[rebase(c,[-.0507,-.165,31.207]),rebase(c,[.057,.128,26.83])],groups:[[0],[1]]}
      ]});
    }
    if(id===4992)fit(32.6,34.77,[[.1375,.37,32.5291],[-.0619,-.3613,36.1403],[.3728,-.1292,32.9399]],{
      blindEdges:[2],caps:[{ring:rect(2.2,6.33,1.89,.59),plane:[0,0,36.26],finish:'tile'},
        {ring:rect(5.4,5.27,1.93,1.24),plane:[0,0,35.76],finish:'tile'}]});
    if(id===2797)fit(32.71,35.29,[[-.1579,-.4108,32.5547],[.1434,.416,37.782],[-.469,.023,38.221]],{
      panels:[light(2.84,3.54,.59,.78),light(5.33,2.61,.42,.58),light(1.95,8.1,.89,1.55)],
      caps:[stack(12.54,8.05,34.31,.48),stack(9.56,9.6,33.96,.51)]});
    if(id===5242){
      const dormer=(u,v,s)=>{
        const q=(a,b)=>p(u+s*a,v+s*b);
        const w=s>0?.95:.63,d=s>0?2.34:1.92;
        return {ring:[q(w,0),q(w,d),q(-w,d),q(-w,0)],
          plane:[0,0,36.98],dormer:true,tiled:true,gable:.12};
      };
      const rim=Array.from({length:12},(_,k)=>p(6.84+.88*Math.cos(k*Math.PI/6),5.36+.88*Math.sin(k*Math.PI/6)));
      fit(34.84,37.04,[[.4787,-.2067,34.6783],[-.4233,.1629,38.8241]],{
        caps:[dormer(2.8,.84,1),dormer(6.94,.84,1),dormer(3.03,7.44,-1),
          stack(1.63,5.94,38.36,.72,.95),{ring:rim,plane:[0,0,37.22],finish:'slate'}]});
    }
    if(id===6686)fit(34.49,36.73,[[.1418,.4214,34.3034],[-.1216,-.3702,38.8342]],{
      adjoining:[{edge:2,start:0,end:3.88,top:21.94}],caps:[stack(.89,8.64,37.04,.98,1.13)],panels:[light(2.11,6.39,1.03,.68)]});
    if(id===6863)fit(33.06,35.08,[[-.1433,-.4517,36.8505],[.1829,.5485,32.9565]],{panels:[light(2.28,2.72,.69,1.08)]});
    if(id===7161)fit(32.79,35.15,[[.12,.2784,32.763]],{panels:[light(1.12,7.22,.55,.49)]});
    if(id===7486)fit(31.48,32.91,[[-.2283,.1087,31.4126],[.1075,.2823,31.6458]],{
      finish:'white',blindEdges:[2]});
  }
}

// CMC 2021/24 + DGT LO-174361 / LO-175361.
// sites/coimbra-timeline/dossiers/today/olimpio-matematica/pass-88.md
import {readFileSync} from 'node:fs';

const original=JSON.parse(readFileSync(new URL('../../sites/coimbra-timeline/data-in/olimpio-matematica-2026.json',import.meta.url)))
  .find(row=>row.seed===1741633224);

function pavilion([a,b],x,z,eave,pitches) {
  const slopes=[[0,0,eave]], groups=[[0]];
  for (const [top,k] of pitches) {
    const plane=(u,v)=>[u,v,top+u*(a-x)+v*(b-z)];
    const i=slopes.length;
    slopes.push(plane(k,.1*k),plane(-k,-.1*k),plane(-.1*k,k),plane(.1*k,-k));
    groups.push([i,i+1,i+2,i+3]);
  }
  return {slopes,groups};
}

export function olimpioRoofs(plots) {
  const matches=(no,ring)=>{
    const o=plots[no];
    return o && !o.front && !o.seen && !o.cleared && JSON.stringify(o.ring)===JSON.stringify(ring);
  };
  const add=(no,edge,eaves,ridge,roof,floors,ring=plots[no].ring)=>{
    const outline=[...ring.slice(edge),...ring.slice(0,edge)];
    const profile={eaves,ridge,fullDepth:true,measured:{outline,roof}};
    plots[no]={...plots[no],ring,edge,floors,front:{from:2026,profile}};
  };
  // Do not extend the little pyramidal roof into the footway at 7945.
  if(matches(7945,[[-14.4,-302.6],[-13.5,-307.1],[-18.1,-307.6],[-18.6,-303]])) {
    add(7945,3,38.35,41.49,pavilion(plots[7945].ring[3],-16.61,-304.66,38.35,
      [[41.49,1.8],[39.58,.485]]),2);
    plots[7945].use ??= 'house';
  }
  if(matches(8266,[[-13.5,-310.8],[-13.1,-314.9],[-16.7,-315.3],[-17.2,-311.2]])) {
    add(8266,0,38.77,39.86,pavilion(plots[8266].ring[0],-15.28,-313.02,38.66,[[39.86,.57]]),1);
  }
  if(matches(8315,[[59.9,-309.4],[61.7,-311.7],[59.4,-315.3],[56.7,-313.1]])){
    const p=(u,v)=>[56.7+.65*u+.76*v,-313.1+.76*u-.65*v];
    add(8315,3,42.18,43.14,{slopes:[[.213,-.139,42.16]],groups:[[0]],
      caps:[{ring:[p(.03,.24),p(.55,.24),p(.55,2.1),p(.03,2.1)],plane:[0,0,43.14]}]},1);
  }
  // Carry over the two pitches and return of the earlier survey. Clip only
  // the back corner against 5918, leaving the origin of the planes fixed.
  const old=original?.outline;
  if(old && matches(733,[...old.slice(4),...old.slice(0,4)]) &&
     matches(5918,[[67.6,-304.4],[68.1,-306.7],[67.2,-306.7],[68.1,-314.4],[62.6,-314.9],[61.7,-305.3]])){
    const ring=[...old.slice(0,2),[61.7,-305.3],[61.9,-307.6],...old.slice(3)];
    const stack=(x,z,r,y)=>({ring:[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],plane:[0,0,y],chimney:true});
    const panel=(x,z)=>({kind:'skylight',corner:[x,z],across:[.62,.08],up:[.09,-.68]});
    const {eaves,ridge,measured}=original.profile;
    add(733,0,eaves,ridge,{...measured.roof,
      caps:[stack(42.67,-308.06,.22,40.5),stack(44.43,-305.08,.42,42.04),
        stack(47.51,-307.33,.25,40.95),stack(48.55,-307.03,.31,41.05)],
      panels:[panel(53.2,-297.41),panel(58.3,-297.66)]},original.floors,ring);
  }
}

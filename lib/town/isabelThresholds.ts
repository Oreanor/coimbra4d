import type { House } from './city.ts';
import type { Look } from './houses.ts';

// Heights at the ends of the frontage from the final pavement mesh
// (4647, 5200) or the terrain right against the wall (2289, 7493).
const levels=new Map<number,[number,number,number]>([
  [448179581,[74.03,66.4,68.3]],
  [1338512848,[69.07,63.04,64.11]],
  [1784037929,[68.49,62.12,62.96]],
  [703593351,[57.1,55.21,52.89]],
]);

export function isabelThresholds(h:House,look:Look):Look {
  const range=levels.get(h.seed);
  if (!range || h.front?.profile?.eaves!==range[0]) return look;
  const [,a,b]=range;
  return {...look,raisedBase:Math.max(a,b)-h.floor,holes(side,storey,length) {
    const row=look.holes(side,storey,length);
    if (storey || !side.first) return row;
    return row.map(o=>{
      const upper=o.u+Math.sign(b-a)*(o.half+look.wide);
      const level=a+(b-a)*(.5+upper/length)-h.floor+.05;
      const base=Math.max(o.y0,level+(o.y0>.3 ? .55 : 0));
      const head=Math.min(look.floors[0]-.16-look.wide-(o.rise??0),o.y1+base-o.y0);
      return {...o,y0:base,y1:head,raisedEntry:o.y0<.3};
    });
  }};
}

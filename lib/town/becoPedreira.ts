import { onFloor } from './sameFloor.ts';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { ninetyOne } from './couracaBeco.ts';

// Beco da Pedreira, survey 2852. The long half of the west party wall
// coincides with 3786. The shorter return still opens into the gap.
export function becoPedreira(h:House,look:Look):Look {
  if(h.seed!==1731631814 || h.front || h.streetWalls || !onFloor(h,76.08) ||
    h.floors!==4 || h.lidar?.eaves!==86.6 || h.outline?.length!==5 ||
    h.outline[3][0]!==-70.1 || h.outline[3][1]!==283 ||
    h.outline[4][0]!==-72.4 || h.outline[4][1]!==290.3) return look;
  const roof=look.roof.compound;
  if (!roof || roof.caps?.length!==3) return look;
  const street=ninetyOne(look);
  return {...street,holes:(s,i,l)=>s.edge===3 ? [] : street.holes(s,i,l),
    roof:{...look.roof,compound:{...roof,
      caps:[...roof.caps,{chimney:true,plane:[0,0,90.8],
        ring:[[-62.38,281.27],[-62.38,281.94],[-61.18,281.94],[-61.18,281.27]]}],
      panels:[...(roof.panels??[]),
        {kind:'skylight',corner:[-68.97,279.52],across:[1.96,.07],up:[-.02,.61],count:2},
        {kind:'skylight',corner:[-62.65,277.98],across:[.86,.03],up:[-.03,1.02],count:1}],
    }}};
}

// №5120. Retain the three measured planes. Openings and shared-edge stacks
// from CMC 2021/24 and DGT LO-175360, see dossiers/today/rua-jose-falcao.
const stack = (x,z,top,inferred) => ({
  chimney:true, inferred, plane:[0,0,top],
  ring:[[x-.22,z-.22],[x-.22,z+.22],[x+.22,z+.22],[x+.22,z-.22]]
});
export const ruaJoseFalcao = new Map([[1362310834, {
  outline:[[-15.4,243.3],[-24.5,245.6],[-20.8,253.3],[-12.6,249.7]],
  slopes:[[-.497,.1813,94.47],[.123,.5058,94.65],[.4866,-.2126,100.18]],
  panels:[
    {kind:'skylight',corner:[-20.04,251.12],across:[.22,.5],up:[.52,-.23]},
    {kind:'skylight',corner:[-16.87,249.86],across:[.2,.51],up:[-.81,.32],count:2}
  ],
  caps:[stack(-19.25,252.23,97.67,true),stack(-14.35,249.97,96.93,false)]
}]]);

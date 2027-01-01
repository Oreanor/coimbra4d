# the fountain on the slide arquin-26378 of 1952, by the camera of court-1185.py: its rim at several heights, its foot, the edges of the beds round it
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): m=__import__('court-1185')
on=m.on
for y in (1.95,2.1,2.2,2.3): print('rim y',y,'left',on((1283,3920),1,y),'right',on((2247,3880),1,y),'far',on((1850,3690),1,y),'near',on((1750,4075),1,y))
print('ground: kerb of the bed',[on(p,1,1.1).tolist() for p in ((900,3740),(1400,3625),(1920,3595),(2350,3190),(2610,3690))],'plinth left',on((1055,4200),1,1.1),'right',on((2505,4200),1,1.1))
for z in (-11,-10,-9,-8): print('z',z,'top of the vase',on((1735,3000),2,z),'bowl rim',on((1735,3520),2,z))

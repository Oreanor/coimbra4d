"""DGT LO-174361, overview and leaf blocks at the top of Rua do Corpo de Deus."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from court import *
import struct,io
meta=files(TILE)[1].read_bytes()
vlr,records,spans=chunks(meta,TILE)
offset=struct.unpack_from('<I',meta,96)[0]
table=lazrs.read_chunk_table_only(io.BytesIO(meta[offset+8:]),lazrs.LazVlr(vlr))
def pos(i):return offset+8+sum(b for n,b in table[:i])
points=list(survey(Path('tmp/six-105.lazpart').read_bytes(),radius=280))
for name,i,j in [('107-108',151,159),('110',163,167)]:
 block=Path('tmp/cdr'+name+'.lazpart').read_bytes()
 assert len(block)==pos(j)-pos(i)
 p=np.empty(sum(n for n,_ in table[i:j]),dtype=DTYPE)
 lazrs.decompress_points_with_chunk_table(block,vlr,p.view('u1'),table[i:j])
 points.append(local(p,280))
x,z,h=np.vstack(points).T
m=(x>-255)&(x<-102)&(z>-220)&(z<-138)
np.savetxt('tmp/cdr-high.txt',np.column_stack([x,z,h])[m],fmt='%.5f')

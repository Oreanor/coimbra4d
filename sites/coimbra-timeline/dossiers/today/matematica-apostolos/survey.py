"""July 2024 DGT, LO-174361 and LO-175361. See README for the byte ranges."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'corpo-luz'))
import numpy as np
from court import files, chunks, read, world, DTYPE, lazrs
import struct,io
def info(T):
 meta=files(T)[1].read_bytes()
 vlr,_,_=chunks(meta,T)
 offset=struct.unpack_from('<I',meta,96)[0]
 table=lazrs.read_chunk_table_only(io.BytesIO(meta[offset+8:]),lazrs.LazVlr(vlr))
 def pos(i):return offset+8+sum(b for n,b in table[:i])
 return vlr,table,pos
points=[]
for T,leaf in [((-26,60),[151,163]),((-25,60),[4,12,16])]:
 name,p=read(T)
 vlr,table,pos=info(T)
 for i in [None]+leaf:
  if i is not None:
   block=Path(f'tmp/omt-{pos(i)}.lazpart').read_bytes()
   assert len(block)==pos(i+4)-pos(i)
   group=table[i:i+4]
   p=np.empty(sum(n for n,b in group),dtype=DTYPE)
   lazrs.decompress_points_with_chunk_table(block,vlr,p.view('u1'),group)
  p=p[p['cls']==6]
  x,z=world(p['x']/100,p['y']/100)
  ok=((x>-145)&(x<55)&(z<-127)&(z>-205))|((x>-85)&(x<62)&(z<-44)&(z>-142))
  points.append(np.column_stack([x,z,p['h']/100])[ok])
np.savetxt('tmp/tma.txt',np.vstack(points),fmt='%.5f')

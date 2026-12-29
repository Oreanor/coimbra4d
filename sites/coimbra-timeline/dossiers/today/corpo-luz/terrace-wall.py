"""Cross-check class 6 against other returns in the same DGT nodes."""
from pathlib import Path
import sys
import numpy as np
from court import TILE, LEAVES, DTYPE, chunks, files, read, world, lazrs

name, overview = read(TILE)
block = Path(sys.argv[1]).read_bytes()
if name != 'LO-174361-07-2024_v01.laz' or len(block) != sum(b for _, b in LEAVES):
    raise ValueError('Expected DGT July 2024, bytes 39478563–40355324')
vlr, _, _ = chunks(files(TILE)[1].read_bytes(), TILE)
extra = np.empty(sum(n for n, _ in LEAVES), dtype=DTYPE)
lazrs.decompress_points_with_chunk_table(block, vlr, extra.view('u1'), LEAVES)
def crop(p):
    return p[(abs(p['x']+2521127)<7500)&(abs(p['y']-6019133)<7500)]
p = np.concatenate([crop(overview), crop(extra)])
x, z = world(p['x']/100, p['y']/100)
h, cls = p['h']/100, p['cls']
for xyz in [(-306.4723,-141.9115,23.76),(-305.873,-141.8634,23.54)]:
    dx, dz, dh = xyz
    d = np.sqrt((x-dx)**2+(z-dz)**2+(h-dh)**2)
    print(xyz, 'nearest vegetation', d[np.isin(cls,[4,5])].min().round(3))
for label,i,j,k,l,a,b in [
    ('base',-306,-303,-142.1,-141.65,21.5,22),
    ('lower',-302.35,-300.8,-143.55,-141.82,25.7,26.01),
    ('upper',-301.8,-300.75,-142.25,-141.66,27.9,28.2),
    ('5617',-301.1,-300.8,-138.9,-137.65,35.25,35.55),
    ('parapet',-308,-302,-141.6,-140.9,31.4,31.9)]:
    q = (x>i)&(x<j)&(z>k)&(z<l)&(h>a)&(h<b)&(cls==6)
    print(label, q.sum(), np.percentile(h[q],[0,50,100]))

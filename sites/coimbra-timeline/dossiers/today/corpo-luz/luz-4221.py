"""Survey of Visconde da Luz 4221. Input as in court.py, output for luz-4221.mjs."""
from pathlib import Path
import sys
import numpy as np
from court import survey

base, extra = survey(Path(sys.argv[1]).read_bytes())
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rim = np.array([[-291.3,-101.5],[-291.3,-108.3],[-299.9,-107.8],
                [-300.4,-109.2],[-304.5,-108.3],[-303.1,-100.1]])
inner = np.zeros(len(x), bool)
for (a,b), (u,v) in zip(rim, np.roll(rim,-1,axis=0)):
    if b != v:
        inner ^= ((b>z) != (v>z)) & (x < a+(z-b)*(u-a)/(v-b))
rows = np.column_stack((x, z, h, overview))
np.savetxt(sys.argv[2], rows[inner], fmt='%.5f')

# Estimate each pitch separately, reserving the overview points for testing.
design = np.column_stack((x+302, z+98, np.ones_like(h)))
def fit(name, mask):
    sample = inner & ~overview & mask
    keep = sample
    for _ in range(6):
        coef = np.linalg.lstsq(design[keep], h[keep], rcond=None)[0]
        delta = abs(h - design @ coef)
        keep = sample & (delta < max(.12, 2.7*np.median(delta[sample])))
    print(name, keep.sum(), sample.sum(), coef, np.quantile(delta[keep], [.5,.9]))

fit('street', (x>-297.8) & (h>37.5) & (h<40.5) & (z>-107.45))
fit('rear', (x<-298.6) & (h>39.8) & (h<42.1) & (z>-107.3))

# Keep the disputed point out of the west strip. Report horizontal distances.
strip = (x>-305.6) & (x<-303.25) & (z>-107.7) & (z<-99.25) & (h>37.9) & (h<38.3)
distance = np.hypot(x+302.858,z+100.118)
print('west', strip.sum(), np.quantile(h[strip],[0,.1,.5,.9,1]), distance[strip].min())
print('joint', rows[distance<.27])

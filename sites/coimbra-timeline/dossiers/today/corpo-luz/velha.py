"""Repeat the full-density check for Rua Velha 4716. See velha.md."""
import sys
from pathlib import Path
import numpy as np
from court import survey

# Compare before and after on the same initial footprint, excluding the gap
# that was closed along the shared eastern wall.
rim = np.array([[-311.3,-92.8],[-307.2,-93.2],[-307.2,-94.6],
                [-302.7,-95.1],[-303.6,-103.7],[-312.2,-102.4]])
base, extra = survey(Path(sys.argv[1]).read_bytes())
points = np.vstack((base, extra))
x, z, y = points.T
inside = np.zeros(len(x), bool)
for (a,b), (u,v) in zip(rim, np.roll(rim,-1,axis=0)):
    if b != v:
        inside ^= ((b>z) != (v>z)) & (x < a+(z-b)*(u-a)/(v-b))
initial = np.arange(len(points)) < len(base)
rows = np.column_stack((x, z, y, initial))
np.savetxt(sys.argv[2], rows[inside], fmt='%.5f')

# The north plane and both eastern steps continue the fits in court.py.
# Place the edge between high and low returns, then fit the street pitch.
north = .0479*(x+302) + .3145*(z+98) + 35.7389
middle = -.0676*(x+302) - .3221*(z+98) + 34.0229
low = .0412*(x+302) - .2824*(z+98) + 33.3669
design = np.column_stack((x+302, z+98, np.ones_like(y)))
street = -.0506*(x+302) - .3007*(z+98) + 34.5859
west = x < -306.23+.053*(z+97.95)
south = np.where(west, street, np.where(x < -303.995+.047*(z+97.95), middle, low))
belt = inside & ~initial & (z > -98.6) & (z < -96.45)


def loss(pitch):
    delta = z+97.95+pitch*(x+302.99825581)
    wrong = belt & (((delta<0) & (abs(y-south)<.14)) | ((delta>0) & (abs(y-north)<.14)))
    return wrong.sum(), np.minimum(.24, abs(delta[wrong])).sum()


pitch = min(np.arange(.085,.18,.001), key=loss)
print('slope of break in plan', round(pitch,3))
# Anchor the eastern endpoint to the shared corner of the corrected outlines.
mask = inside & ~initial & west & (z >= -97.95-.13*(x+302.99825581))
keep = mask & (y > 33.18) & (y < 35.86)
for _ in range(5):
    coef = np.linalg.lstsq(design[keep], y[keep], rcond=None)[0]
    keep = mask & (abs(y-design@coef) < .12)
print('street', keep.sum(), coef.round(4))

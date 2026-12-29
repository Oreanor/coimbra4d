"""Independent fits of the 6964 and 6053 roofs. See luz-6964.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

# The default crop around the 5704 courtyard stops halfway up 6964.
base, extra = survey(Path(sys.argv[1]).read_bytes(), radius=24)
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -303) & (x < -290) & (z > -119) & (z < -106)
np.savetxt(sys.argv[2], rows[study], fmt='%.7f')
design = np.column_stack((x+302, z+98, np.ones_like(h)))


def fit(label, sample):
    sample = sample & ~overview
    keep = sample
    for _ in range(6):
        plane = np.linalg.lstsq(design[keep], h[keep], rcond=None)[0]
        delta = abs(h - design @ plane)
        keep = sample & (delta < max(.12, 2.7*np.median(delta[sample])))
    print(label, keep.sum(), sample.sum(), plane.round(6), np.quantile(delta[keep],[.5,.9]))
    return plane


# Neither fit uses the disputed strip, or any of the overview points.
north = (z > -117.05) & (z < -114) & (x > -301.3) & (x < -291.7)
west = fit('6964 west', north & (x < -297.55))
east = fit('6964 east', north & (x > -296.95))
south = (z > -112.65) & (z < -109.65) & (h > 37) & (h < 39.05)
fit('6053 west', south & (x > -301.38) & (x < -297.55))
fit('6053 east', south & (x > -297.05) & (x < -291.83))
for level in [-117.6,-113.1]:
    ridge = -302+(east[2]-west[2]+(east[1]-west[1])*(level+98))/(west[0]-east[0])
    print('ridge X, Z', ridge, level)

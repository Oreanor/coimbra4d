"""Independent fits of the 5683 and 6964 roofs. See luz-5683.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

# The default crop around the 5704 courtyard stops halfway up 6964.
base, extra = survey(Path(sys.argv[1]).read_bytes(), radius=35)
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -303) & (x < -290) & (z > -126) & (z < -113)
np.savetxt(sys.argv[2], rows[study], fmt='%.7f')
design = np.column_stack((x+297, z+120, np.ones_like(h)))


def fit(label, sample):
    sample = sample & ~overview
    keep = sample
    for _ in range(6):
        plane = np.linalg.lstsq(design[keep], h[keep], rcond=None)[0]
        delta = abs(h - design @ plane)
        keep = sample & (delta < max(.12, 2.7*np.median(delta[sample])))
    print(label, keep.sum(), sample.sum(), plane.round(6), np.quantile(delta[keep],[.5,.9]))
    return plane



north=(z < -117.85)&(z > -123.45)&(h>37.5)&(h<41)
fit("west",north&(x>-301.15)&(x<-297.7))
fit("east",north&(x>-296.8)&(x<-292.35))
fit("low", (x>-292.76)&(x<-291.55)&(z<-117.6)&(z>-123.4)&(h>36)&(h<36.55))

# All six were inside the old 6964 perimeter. Do not use any of them to fit 5683.
strip = (x > -292.60) & (x < -291.7) & (z > -117.4+(x+291.7)*.5/9.6) & (z < -116.82)
print('at the step, including the return within 1 m',rows[strip & (h>36)])

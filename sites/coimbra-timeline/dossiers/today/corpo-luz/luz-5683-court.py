"""Independent fits of the 5683 and 3438 roofs. See luz-5683-court.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

# The default crop around the 5704 courtyard stops halfway up 6964.
base, extra = survey(Path(sys.argv[1]).read_bytes(), radius=45)
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -311) & (x < -290) & (z > -137) & (z < -113)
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



n=(z<-124.3)&(z>-131.6)&(h>36)&(h<41)
fit("west",n&(x<-297.55)&(x>-301.3))
fit("east",n&(x>-296.45)&(x<-294))
fit("drip",n&(x>-293.8)&(x<-291.7))
for tag,m in [('n', (z<-132.1)&(z>-133.5)),('s',(z>-131.65)&(z<-129.2))]:
 fit(tag,m&(x<-301.8)&(x>-305.5)&(h>36.9)&(h<39))
fit("end",(x<-306)&(x>-307.6)&(z>-133)&(z<-130)&(h>36)&(h<39))
fit("low",(x<-302.2)&(x>-304.5)&(z<-119.1)&(z>-123)&(h>27)&(h<29))
fit("low-s",(x<-302.2)&(x>-304.5)&(z>-118.98)&(z<-117.5)&(h>27)&(h<29))

# The whole east pitch is represented by one plane including the shallower lip.
fit("full west",n&(x<-297.7)&(x>-301.8))
fit("full east",n&(x>-296.9)&(x<-291.8))

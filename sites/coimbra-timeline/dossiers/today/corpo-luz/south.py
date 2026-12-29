"""Courtyard south of 3438. See south.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

# Include the western end of the neighbouring light roof.
base, extra = survey(Path(sys.argv[1]).read_bytes(), radius=75)
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -325) & (x < -290) & (z > -134) & (z < -109)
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



fit("hall north",(x>-320)&(x<-302)&(z>-122.3)&(z<-119)&(h>27)&(h<28.65))
fit("hall south",(x>-320)&(x<-308)&(z>-118.4)&(z<-114.6)&(h>27)&(h<28.65))
fit("court",(x>-312.7)&(x<-309.4)&(z>-126.5)&(z<-124.9)&(h>28)&(h<28.5))
fit("wing",(x>-307.7)&(x<-302)&(z>-130.2)&(z<-129.0)&(h>36)&(h<37.8))
fit("main",(x>-301.9)&(x<-299.8)&(z>-129.4)&(z<-124)&(h>37.6)&(h<38.8))
fit("sheet",(x>-308)&(x<-302)&(z>-128.9)&(z<-123.2)&(h>30)&(h<32))

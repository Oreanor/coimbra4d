"""Independent fits of the 3438 and 5617 roofs. See luz-3438.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

# The default crop around the 5704 courtyard stops halfway up 6964.
base, extra = survey(Path(sys.argv[1]).read_bytes(), radius=55)
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -318) & (x < -290) & (z > -145) & (z < -113)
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




q=(z<-134.5)&(z>-139.55)&(h>40.5)&(h<43)
fit('west',q&(x>-300.4)&(x<-296.8))
fit('east',q&(x>-295.88)&(x<-291.7))
fit('flat',(x<-300.65)&(x>-308)&(z<-135)&(z>-140.6)&(h>30)&(h<31))

fit('southern sheet', (x<-302)&(x>-307.8)&(z>-128.95)&(z<-123.8)&(h>30)&(h<32))
k=(x<-300.81)&(x>-307.9)&(z>-134.7)&(z<-133.4)&(h>31.3)&(h<32.3)
fit("lower lip",k)

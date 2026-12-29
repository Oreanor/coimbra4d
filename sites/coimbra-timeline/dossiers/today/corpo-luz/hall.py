"""Western passage behind the skylights. See hall.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

# Continue west across both rows between the court and the street.
base, extra = survey(Path(sys.argv[1]).read_bytes(), radius=95)
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -344) & (x < -290) & (z > -134) & (z < -98)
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



q=(x>-327)&(x<-320)&(h>34)&(h<36.5)
fit('north house south',q&(z>-125.3)&(z<-121.6))
fit('north house north',q&(z<-126.1)&(z>-128.6))
fit('north house hip',(z<-123)&(z>-127.5)&(x>-329)&(x<-327)&(h>34)&(h<36))
fit('west',(x>-328.6)&(x<-324.1)&(z>-120.3)&(z<-112.5)&(h>30)&(h<32.3))
fit('sheet west edge',(x>-309.4)&(x<-308)&(z>-129)&(z<-123.2)&(h>30)&(h<31.6))
fit("inner",(x>-314.1)&(x<-309.7)&(z>-132)&(z<-127.5)&(h>23)&(h<24.75))
fit("low",(x>-308.2)&(x<-303)&(z>-116.65)&(z<-114.15)&(h>26.4)&(h<27.6))
for j in range(-120,-112):
    q=(z>=j)&(z<j+1)&(x>-324)&(x<-322.5)&(h<27.6)
    if q.any():
        print('passage',j,len(h[q]),np.percentile(h[q],[10,50,90]).round(2))

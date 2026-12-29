"""Northern terrace and adjoining roof fits. See terrace.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

# Include the ridges beyond the narrow north court.
base, extra = survey(Path(sys.argv[1]).read_bytes(), radius=75)
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -318) & (x < -290) & (z > -155) & (z < -113)
np.savetxt(sys.argv[2], rows[study], fmt='%.7f')
design = np.column_stack((x+297, z+120, np.ones_like(h)))


def fit(label, sample):
    keep = sample & study
    for _ in range(4):
        plane = np.linalg.lstsq(design[keep], h[keep], rcond=None)[0]
        delta = abs(h - design @ plane)
        keep = keep & (delta < .12)
    print(label, keep.sum(), sample.sum(), plane.round(6), np.quantile(delta[keep],[.5,.9]))
    return plane




fit('5502 low west',(z<-141.6)&(z>-150)&(h>39)&(h<40)&(x<-299)&(x>-301.5))
fit('5502 upper west',(z<-141.5)&(z>-148.8)&(h>41.5)&(h<43)&(x<-296.8)&(x>-299.5))
fit('5502 upper east',(z<-141)&(z>-147.8)&(h>41)&(h<43)&(x<-293)&(x>-295.3))
fit('5502 low east',(z<-141)&(z>-147.8)&(h>39)&(h<40)&(x<-291.5)&(x>-293))
fit('west flat',(x>-314.1)&(x<-309.8)&(z>-140.5)&(z<-136.8)&(h>23)&(h<24.9))
north=(x>-308)&(x<-302.2)&(z<-142.7)&(z>-153)&(h>31)&(h<34.15)
for side,coef in [('south',[.191,-.438,22.824]),('north',[-.235,.44,44.56])]:
    fit(side,north&(abs(design@coef-h)<.28))
for label,a in [
    ('north wall Z',z[(x>-308)&(x<-302)&(z>-142)&(z<-140.9)&(h>22)&(h<29)]),
    ('north parapet',h[(x>-308)&(x<-302)&(z>-141.6)&(z<-140.9)&(h>31.4)&(h<31.9)]),
    ('west parapet',h[(x>-308.8)&(x<-308)&(z>-141)&(z<-134)&(h>31.4)&(h<31.9)])]:
    print(label,len(a),np.percentile(a,[10,50,90]))

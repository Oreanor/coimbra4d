"""Fit the adjoining roof independently of the shadow at 4221. See luz-norte.md."""
from pathlib import Path
import sys
import numpy as np
from court import survey

base, extra = survey(Path(sys.argv[1]).read_bytes())
x, z, h = np.vstack((base, extra)).T
overview = np.arange(len(x)) < len(base)
rows = np.column_stack((x, z, h, overview))
study = (x > -305) & (x < -291) & (z > -114) & (z < -100)
np.savetxt(sys.argv[2], rows[study], fmt='%.6f')

# Use the centre of 6053 only. Neither boundary nor the shadow is in the fit.
design = np.column_stack((x+302, z+98, np.ones_like(h)))
sample = ~overview & (z > -112.65) & (z < -109.65) & (h > 37) & (h < 39.05)
def fit(name, mask):
    use = sample & mask
    coef = np.linalg.lstsq(design[use], h[use], rcond=None)[0]
    err = abs(h[use] - design[use] @ coef)
    print(name, use.sum(), coef.round(6), np.quantile(err,[.5,.9]))
    return coef

west = fit('west', (x > -301.38) & (x < -297.55))
east = fit('east', (x > -297.05) & (x < -291.83))
shadow = (x > -300.75) & (x < -298.47) & (z > -109.35) & (z < -107.65)
for name, use in [('shadow',shadow), ('overview in shadow',shadow & overview)]:
    err = abs(h[use] - design[use] @ west)
    print(name, use.sum(), (err < .15).sum(), np.quantile(err,[.5,.9]))

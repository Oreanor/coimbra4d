"""Synthetic laser returns with known planes and controlled outliers."""
import unittest
import numpy as np
from shapely import Polygon
from lidar_planes import fit, partition, recover

RING = [[721,-81], [721,-65], [745,-65], [745,-81]]


def cloud(planes):
    rng = np.random.default_rng(2026)
    xy = rng.uniform([0,0],[24,16],size=(1200,2))
    y = (np.column_stack((xy,np.ones(len(xy)))) @ np.asarray(planes).T).min(axis=1)
    y += rng.normal(0,.035,len(y))
    y[::17] += rng.uniform(1,3,len(y[::17]))  # chimneys and dormers
    return np.column_stack((xy+RING[0],y))


class PlaneFit(unittest.TestCase):
    def assert_recovers(self, planes):
        train, check = partition(cloud(planes),Polygon(RING))
        bins = lambda pts: set(map(tuple,np.floor(pts[:,:2])))
        self.assertFalse(bins(train) & bins(check))
        model = fit(train, RING, 131)
        self.assertIsNotNone(model)
        self.assertEqual(len(model),len(planes))
        for a,b,y in planes:
            self.assertTrue(any(abs(aa-a)<.012 and abs(bb-b)<.012 and abs(yy-y)<.12
                                for aa,bb,yy in model),model)

    def test_offset_ridge_oblique_to_the_front_with_unequal_pitches(self):
        self.assert_recovers([[.36,.12,56],[-.27,-.09,62.3]])

    def test_hip_and_shed(self):
        self.assert_recovers([[.44,0,40],[-.44,0,50.56],[0,.4,40],[0,-.4,46.4]])
        self.assert_recovers([[-.17,.23,80]])

    def test_low_wall_returns_do_not_form_a_third_slope(self):
        points = cloud([[.36,.12,56],[-.27,-.09,62.3]])
        points[::5,2] -= 6
        self.assertIsNone(fit(points,RING,131))
        model = recover(points,RING,131)
        self.assertIsNotNone(model)
        self.assertEqual(len(model),2)
        self.assertAlmostEqual(max(p[0] for p in model), .36, delta=.012)
        self.assertAlmostEqual(min(p[0] for p in model), -.27, delta=.012)

    def test_flat_terrace_valley_and_sparse_data_abstain(self):
        self.assertIsNone(fit(cloud([[0,0,24]]),RING,131))
        self.assertIsNone(fit(cloud([[.25,.25,40]])[:20],RING,131))
        valley = cloud([[.35,0,55],[-.35,0,63.4]])
        valley[:,2] = 100-valley[:,2]
        self.assertIsNone(fit(valley,RING,131))


if __name__ == '__main__':
    unittest.main()

"""Small independent fixtures for the offline segmentation."""
import unittest
import numpy as np
from shapely import Polygon
from lidar_volumes import volumes, courts, WEST, NORTH

OUTLINE = [[0,0],[0,20],[30,20],[30,0]]
POLY = Polygon(OUTLINE)
Z, X = (np.indices((18,28)).reshape(2,-1) + 1)
XY = np.column_stack((X+.5,Z+.5))
KEEP = (Z-NORTH+2*(X-WEST))%5 != 0


class Volumes(unittest.TestCase):
    def test_annex(self):
        y = np.where(X<18, 30., 23.)
        parts = volumes(OUTLINE,POLY,XY[KEEP],y[KEEP])
        self.assertEqual(len(parts),2)
        self.assertEqual(parts[0]['ring'][:2],OUTLINE[:2])
        self.assertEqual([p['eaves'] for p in parts],[30,23])
        self.assertEqual(Polygon(parts[0]['ring']).area,360)
        self.assertEqual(Polygon(parts[1]['ring']).area,240)

    def test_slope_chimney_and_front(self):
        for y in [30-.34*X, 30+5*((X<5)&(Z>4)&(Z<7)), np.where(Z<9,30,22)]:
            self.assertIsNone(volumes(OUTLINE,POLY,XY[KEEP],y[KEEP]))

    def test_open_air_requires_a_rim_and_a_floor(self):
        hole = (X>=10)&(X<17)&(Z>=7)&(Z<13)
        def detect(gap, land, roof=3000):
            ground = np.where(np.broadcast_to(land, gap.shape),2000,0)
            return courts(POLY,Z-NORTH,X-WEST,np.where(gap,0,roof),ground)
        self.assertEqual(len(detect(hole,hole)),1)
        self.assertFalse(detect(hole,False))
        self.assertFalse(detect(hole,hole,2200))
        self.assertFalse(detect(hole,True))
        self.assertFalse(detect(hole | ((X<12)&(Z>=8)&(Z<12)),hole))


if __name__ == '__main__':
    unittest.main()

"""Regression checks for the independent, second-view screening."""
import unittest

import numpy as np

from reverse_flights import NORTH, WEST, angle, observe, survey


class ReverseTests(unittest.TestCase):
    def setUp(self):
        self.layers = {k: np.zeros((128,128)) for k in ('ground', 'roof', 'canopy')}
        self.centre = np.array([WEST+60., NORTH+60.])
        self.camera = np.r_[self.centre+[0, 40], 30., 0., 0., 0., 400.]
        self.size = [960, 540]

    def test_angle_uses_roof_not_camera_heading(self):
        old = self.camera.copy()
        old[3] = np.pi
        self.assertAlmostEqual(angle(self.centre, self.camera, [old]), 0)
        old[1] -= 80
        self.assertAlmostEqual(angle(self.centre, self.camera, [old]), 180)
        old[:2] = self.centre
        self.assertEqual(angle(self.centre, self.camera, [old]), 0)

    def test_occlusion_and_scale(self):
        point = np.r_[self.centre, 30]
        self.assertTrue(observe(point, self.camera, self.size, self.layers)['usable'])
        small = self.camera.copy()
        small[-1] = 100
        self.assertFalse(observe(point, small, self.size, self.layers)['usable'])
        self.layers['canopy'][80,60] = 3500
        self.assertFalse(observe(point, self.camera, self.size, self.layers)['clear'])
        self.assertIsNone(observe(point+[0,80,0], self.camera, self.size, self.layers))

    def test_previous_publication_excluded_and_outline_retained(self):
        self.layers['roof'][60,60] = 2900
        old = self.camera.copy()
        old[1] -= 80
        row = dict(seed=1, street='Comércio', sameOutline=False, flight='move', details=[])
        old_flight = dict(candidates={'1':[1,1,1,10]}, frames=[1,2], cameras=[old,self.camera])
        win = dict(frames=[2], cameras=[self.camera], size=self.size)
        hits = survey([win], [row,dict(row,seed=2,published=True)], {'move':old_flight},
                      {1:dict(ring=[self.centre])}, self.layers)
        self.assertEqual(len(hits), 1)
        self.assertFalse(hits[0]['sameOutline'])
        self.assertTrue(hits[0]['views'][0]['reverse'])

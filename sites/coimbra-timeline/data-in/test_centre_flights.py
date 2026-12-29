import unittest

import numpy as np

from centre_flights import NORTH, WEST, controls, initialise, project
from centre_review import screen


class CentreTest(unittest.TestCase):
    def test_projected_grid_and_height(self):
        shot = dict(grid=[WEST+10,NORTH+10,100,2,90],pairs=[[52,54,10,20]]*8)
        roof = np.zeros((20,20))
        roof[11,8] = 4350
        np.testing.assert_allclose(controls(shot,roof)[0], [WEST+8,NORTH+11,43.5,10,20])
        with self.assertRaises(ValueError):
            controls(shot,np.zeros_like(roof))

    def test_camera_scales_to_video(self):
        xyz = np.array([[x,z,h] for x in (-5,5) for z in (-70,-95) for h in (24,35)])
        pose = np.array([0,0,60,0,np.deg2rad(22),0,600])
        shot = dict(size=[800,450],initial=[0,0,60,0,22,600],lensSigma=18)
        ties = np.column_stack((xyz,project(xyz,pose,shot['size'])[0]))
        fitted = initialise(shot,ties,[1280,720])
        np.testing.assert_allclose(fitted[:-1],pose[:-1],atol=1e-6)
        self.assertAlmostEqual(fitted[-1],960)
        with self.assertRaises(ValueError):
            initialise(shot,ties,[960,720])

    def test_stationary_and_short_tracks_are_not_parallax(self):
        report = dict(cameras=[[x,0,60,0,0,0,640] for x in (-10,0,10)],
                      size=[1280,720],frames=[1,4,7])
        def feature(seed,x):
            return dict(properties=dict(seed=seed,frames=report['frames'][:len(x)],
                                        pixels=[[i,360] for i in x]))
        geo = dict(features=[feature(1,[640,640,640]),feature(2,[900,380]),
                             feature(3,[704,640,576])])
        self.assertEqual(screen(geo,report),{3:[1,7,3,11.42]})

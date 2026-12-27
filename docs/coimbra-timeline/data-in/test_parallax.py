import unittest
from importlib.util import find_spec

import numpy as np

from oblique import project

if find_spec('cv2'):
    from parallax import SIZE, adjust, detail, poses, triangulate, upright


@unittest.skipUnless(find_spec('cv2'), 'install opencv-python-headless for the video tests')
class ParallaxTest(unittest.TestCase):
    def setUp(self):
        self.cams = np.array([[x, 135, 80, .04, .42, .01, 2020] for x in range(-15, 16, 5)])
        self.segment = np.array([[6., 12., 22.], [6., 12., 24.7]])

    def tracks(self, points):
        return np.array([project(points,c,SIZE)[0] for c in self.cams])

    def test_project_and_recover_vertical(self):
        tracks = self.tracks(self.segment)
        xyz, angle, residual = triangulate(tracks,self.cams)
        np.testing.assert_allclose(xyz,self.segment,atol=1e-7)
        self.assertGreater(min(angle),10)
        self.assertLess(max(residual),1e-6)
        np.testing.assert_allclose(upright(tracks,self.cams)[0],[6,12,22,2.7],atol=1e-6)

    def test_reject_rotation_and_lost_track(self):
        self.cams[:,0] = 0
        self.cams[:,3] = np.linspace(-.1,.1,len(self.cams))
        tracks = self.tracks(self.segment)
        self.assertEqual(detail(tracks,self.cams,None)['reason'],'view')
        tracks[2,0] = np.nan
        self.assertEqual(detail(tracks,self.cams,None)['reason'],'lost')

    def test_calibration_and_bundle(self):
        points = np.random.default_rng(42).uniform([-30,-10,5],[30,25,32],(80,3))
        tracks = self.tracks(points)
        stations = poses(points[:14],tracks,self.cams[3])
        stations[1::2,0] += .04
        fit,n = adjust(stations,tracks,points[:14])
        self.assertEqual(n,66)
        np.testing.assert_allclose(fit,self.cams,atol=1e-5)

    def test_reject_missing_laser_support(self):
        class Empty:
            def window(self, bounds):
                return np.empty((0,3))
        self.assertEqual(detail(self.tracks(self.segment),self.cams,Empty())['reason'],'no ground support')

import unittest
from importlib.util import find_spec
from unittest.mock import patch

import numpy as np

if find_spec('cv2'):
    from flight_location import (Segments, check_lines, lonlat, roof_lines, search_frame,
                                 start_pose, project, WEST, NORTH)
    from parallax import load_location, SIZE, FRAMES, STATIONS


@unittest.skipUnless(find_spec('cv2'), 'install opencv-python-headless for flight registration')
class LocationTest(unittest.TestCase):
    def test_roof_sides_and_central_ridge(self):
        roof = np.zeros((60,65),np.float32)
        roof[10:51,15:46] = 125-abs(np.arange(-15,16))*.35
        lines = roof_lines(roof,[100,50])
        ridge = lines[lines[:,5]==1]
        edges = lines[lines[:,5]==0]
        self.assertGreater(len(ridge),25)
        self.assertLess(np.max(abs(ridge[:,0]-130.5)),2.)
        self.assertGreater(len(edges),100)
        self.assertTrue(np.all(edges[:,2]>118))
        self.assertFalse(roof_lines(np.zeros_like(roof),[0,0]).size)

    def test_origin_and_orientation(self):
        np.testing.assert_allclose(lonlat([0,0]),[-8.4257,40.2091],atol=1e-8)
        lon,lat = lonlat([100,100])
        self.assertGreater(lon,-8.4257)
        self.assertLess(lat,40.2091)
        roof = np.zeros((200,200),np.uint16)
        roof[60:140,60:140] = 8400
        centre = [WEST+100,NORTH+100]
        c = start_pose([.7,*centre,65,123,40],roof,1000)
        np.testing.assert_allclose(project([*centre,84],c,(1000,600))[0],[500,300],atol=1e-7)

    def test_reject_featureless_and_insufficient_lines(self):
        grey = np.zeros((300,540),np.uint8)
        rgb = np.repeat(grey[:,:,None],3,axis=2)
        self.assertFalse(search_frame(rgb,grey.astype(np.float32),[0,0]).size)
        with self.assertRaises(ValueError):
            Segments(grey)
        with self.assertRaises(ValueError):
            check_lines(type('Scene',(),{'size':np.array([540,300])})(),np.empty((0,6)),
                        np.array([0,0,100,0,.5,0,450]))

    def test_find_an_unlabelled_quarter(self):
        # A synthetic nadir-like view with an unknown translation and heading.
        import cv2 as cv
        rng = np.random.default_rng(128)
        town = np.zeros((1600,1800),np.float32)
        for x,z,w,h in rng.integers([0,0,13,16],[1800,1600,65,58],(380,4)):
            town[z:z+h,x:x+w] = 1
        origin = np.array([-800,-500])
        focus = np.array([-252,-116])
        w,h,f = 800,480,640
        yaw,b = np.deg2rad([140,60])
        u,v = np.meshgrid((np.arange(w)-w/2)/f,(np.arange(h)-h/2)/f)
        divisor = np.sin(b)+v*np.cos(b)
        x,z = 112*u/divisor,112*((v*np.sin(b)-np.cos(b))/divisor+1/np.tan(b))
        col = 2*(focus[0]-origin[0]+x*np.cos(yaw)-z*np.sin(yaw))
        row = 2*(focus[1]-origin[1]+x*np.sin(yaw)+z*np.cos(yaw))
        image = np.full((h,w,3),80,np.uint8)
        image[:,:,2] += np.uint8(120*cv.remap(town,col.astype('f'),row.astype('f'),cv.INTER_LINEAR))
        best = search_frame(image,town,origin,angles=[40,60])[0]
        self.assertLess(np.linalg.norm(best[1:3]-focus),8)
        self.assertEqual(best[4],140)
        self.assertEqual(best[5],60)

    def test_reject_other_clip_or_unreviewed_poses(self):
        report = dict(accepted=False,size=list(SIZE),frames=FRAMES[STATIONS].tolist(),
                      sha256='wrong',cameras=[[0,0,180,0,.5,0,2000]]*8)
        with self.assertRaises(ValueError):
            load_location(report)
        with patch('parallax.CLIP') as clip:
            clip.read_bytes.return_value = b'fixture'
            report['accepted'] = True
            with self.assertRaises(ValueError):
                load_location(report)
            import hashlib
            report['sha256'] = hashlib.sha256(b'fixture').hexdigest()
            self.assertEqual(load_location(report).shape,(8,7))
            report['cameras'][0][0] = np.nan
            with self.assertRaises(ValueError):
                load_location(report)

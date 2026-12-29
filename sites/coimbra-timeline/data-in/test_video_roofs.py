import unittest

import numpy as np

from oblique import project
from video_profiles import align_peaks, section_fit
from video_tracks import solve
from video_roofs import independent, local_ground


class StereoTests(unittest.TestCase):
    def test_native_size_and_lost_tracks(self):
        size=[1280,720]
        poses=np.array([[x,0,60,0,.2,0,830] for x in range(-10,11,4)])
        target=np.array([[3,-60,40],[1,-100,33],[0,-72,35],[0,-900,30]])
        traces=np.array([project(target,p,size)[0] for p in poses])
        traces[:3,1]=np.nan
        traces[-1,2]=np.nan
        rows=solve(traces,poses,size)
        self.assertEqual(len(rows),2)
        for row in rows:
            np.testing.assert_allclose(row[:3],target[int(row[6])],atol=1e-6)
            self.assertGreaterEqual(row[3],3)

    def test_an_upper_wall_point_cannot_set_its_own_base(self):
        grid=np.arange(-3,3.01,.35)
        xy=np.array(np.meshgrid(grid,grid)).reshape(2,-1).T
        z=30+.28*xy[:,0]
        z[np.linalg.norm(xy,axis=1)<1]+=2
        model=local_ground(np.column_stack((xy,z)),np.array([[0,0]]))
        np.testing.assert_allclose(model,[[.28,0,30]],atol=.01)

    def test_cross_section_ignores_a_few_protrusions(self):
        u,d=np.array(np.meshgrid(np.arange(1,12,.5),np.arange(.8,3.5,.4))).reshape(2,-1)
        h=34+.52*d
        h[::5]+=1.4
        np.testing.assert_allclose(section_fit(u,d,h,12),[.52,34],atol=.01)
        self.assertIsNone(section_fit(u,d,np.full_like(h,34),12))

    def test_repeated_corners_do_not_create_independent_samples(self):
        tracks=np.array([[4,4,43,5,.9],[4.01,4,43,5,.3]])
        self.assertAlmostEqual(independent(tracks)[0,4],.3)
        self.assertEqual(len(independent(tracks)),1)

    def test_shared_translation_needs_evidence_for_each_peak(self):
        peaks=[dict(along=x,inset=1,top=39) for x in [2,6,10]]
        points=np.array([[x-.8,y,39.3] for x in [2,6,10] for y in (.38,.42)])
        self.assertIsNone(align_peaks(peaks,*points[:-2].T))
        np.testing.assert_allclose(align_peaks(peaks,*points.T),[-.8,-.6,.3])
        self.assertEqual([p['video'] for p in peaks],[2,2,2])

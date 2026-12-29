"""Known translations, line geometry, degeneracy and unsupported roofs."""
import unittest
import numpy as np
import shapely as geo
from cmc_roofs import FinePhoto
from roof_registration import register, observe, edge, seams, eaves
from dormer_rows import ridge_fit, rows, tiled_front

R=np.array([[0.,0.],[0,10],[14,10],[14,0]])
GABLE={'slopes':[[0,.44,20],[0,-.44,24.4]],'groups':[[0,1]]}


class Registration(unittest.TestCase):
    def test_dormer_ridge_and_isolated_wall_return(self):
        u=np.array([1.13,1.42,1.81,2.1,2.25,2.66,2.94,2.0])
        y=25-.52*abs(u-2)
        y[-1]-=3.0
        x,pitch,alt=ridge_fit(u,y)
        np.testing.assert_allclose([x,pitch,alt],[2.,.52,25.],atol=.06)
        self.assertEqual(rows(GABLE,np.empty((0,3)),R),[])

    def test_front_cannot_start_inside_band_of_wall_echoes(self):
        photo=FinePhoto(np.full((181,221,3),110.),np.array([40.,40.]))
        group=[dict(front=.62,limit=.84,mid=i,axes=np.eye(2)) for i in [3.,7.,11.]]
        self.assertAlmostEqual(tiled_front(photo,group),.84)

    def test_intersections_and_orientation(self):
        lines=list(seams(GABLE,geo.Polygon(R)))
        self.assertEqual(len(lines),1)
        kind,p,q,_=lines[0]
        self.assertEqual(kind,'ridge')
        np.testing.assert_allclose([p[1],q[1]],[5,5])
        self.assertGreater(abs(p[0]-q[0]),12)

    def test_prediction_with_unseen_lines(self):
        # Synthetic roof with 10 cm pixels, distinct slopes and red edges.
        z,x=np.mgrid[:181,:221]*.1-4
        truth=np.array([.31,-.27])
        x-=truth[0]
        z-=truth[1]
        on=(x>0)&(x<14)&(z>0)&(z<10)
        rgb=np.where(on[:,:,None],np.where((z<5)[:,:,None],[210,102,60],[131,65,41]),[55,55,55])
        image=FinePhoto(rgb,np.array([40.,40.]))
        z,x=np.mgrid[.12:10:.25,.12:14:.25]
        cloud=np.column_stack((x.ravel(),z.ravel(),(20+.44*np.minimum(z,10-z)).ravel()))
        r=observe(R,GABLE,cloud,image,np.zeros(2))
        self.assertEqual(r['rank'],2)
        np.testing.assert_allclose(r['shift'],truth,atol=.14)
        self.assertTrue(any(l['tile'] for l in r['lines']))
        self.assertTrue(r['checks'])
        self.assertLess(np.mean([b for _,_,b in r['checks']]),np.mean([a for _,a,_ in r['checks']]))

    def test_single_feature_parallel_edges_and_disagreement(self):
        north=dict(n=[0,1],w=1,gap=.3)
        south=dict(n=[0,-1],w=1,gap=-.3)
        self.assertEqual(register([])[1],0)
        self.assertEqual(register([north])[1],0)
        step,rank=register([north,south])
        self.assertEqual(rank,1)
        self.assertEqual(step[0],0)
        self.assertGreater(step[1],.2)
        self.assertEqual(register([north,{**south,'gap':.35}])[1],0)

    def test_no_contrast_or_continuation_across_wall(self):
        photo=FinePhoto(np.full((181,221,3),110.),np.array([40.,40.]))
        self.assertIsNone(edge(photo,np.zeros(2),'eave',R[0],R[1],1))
        z,x=np.mgrid[-2:12:.2,-2:16:.2]
        points=np.column_stack((x.ravel(),z.ravel(),np.full(x.size,20)))
        self.assertEqual(list(eaves(R,None,points)),[])


if __name__=='__main__':
    unittest.main()

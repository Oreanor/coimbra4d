"""Synthetic calibration, isolated stacks and parapets."""
import unittest
import numpy as np
from shapely import Polygon
from cmc_roofs import FinePhoto, constrain, outline, parapets, raised, row_groups
from lidar_ortho import levels

RING=np.array([[0,0],[0,10],[14,10],[14,0]])
MODEL=dict(slopes=[[0,.4,20]],groups=[[0]])


def picture(test):
    z,x=np.mgrid[:141,:181]*.10-2
    return FinePhoto(np.where(test(x,z)[:,:,None],[213,200,163],[96,50,43]),np.array([20.,20.]))


class CmcDetails(unittest.TestCase):
    def test_row_search_requires_independent_returns_between_aligned_neighbours(self):
        a=np.array([[0.,0.],[0,2],[1,2],[1,0]])
        items=[dict(kind='dormer',ring=a,evidence=[5]),dict(kind='chimney',ring=a+[4,0],evidence=[5])]
        pts=np.array([[2.5,1.],[2,.4],[2.5,1.5],[3,1],[2.9,1.7],[.3,.8]])
        self.assertEqual(list(row_groups(items,pts,np.array([0,2,3,4,5]))),[])
        ids,=list(row_groups(items,pts,np.arange(6)))
        np.testing.assert_array_equal(ids,np.arange(5))
        items[1]['ring']+=np.array([0.,2.])
        self.assertEqual(list(row_groups(items,pts,np.arange(6))),[])

    def test_limit_photo_edges_to_exclude_known_slope_returns(self):
        high=np.array([[.25,.25],[.72,.59]])
        a,b=constrain(np.zeros(2),np.ones(2),high,np.array([[.92,.31]]))
        np.testing.assert_allclose(b,[.82,1])
        self.assertIsNone(constrain(a,b,high,np.array([[.48,.46]])))

    def test_pixel_centres_and_four_sided_gradient(self):
        image=picture(lambda x,z:(abs(x-5)<.44)&(abs(z-4)<.44))
        self.assertAlmostEqual(image.sample(np.array([5.,4.]))[0],198.35,delta=1)
        a,b,*_=outline(image,np.array([[5.,4.]]),np.eye(2))
        np.testing.assert_allclose(a,[4.55,3.55],atol=.12)
        np.testing.assert_allclose(b,[5.45,4.45],atol=.12)
        self.assertIsNone(outline(picture(lambda x,z:x>5),np.array([[5.,4.]]),np.eye(2)))

    def test_a_small_raised_crown_needs_shadow_and_height(self):
        z,x=np.mgrid[.4:10:.4,.4:14:.4]
        xy=np.column_stack((x.ravel(),z.ravel()))
        xy=xy[np.max(abs(xy-[5,4]),axis=1)>.55]
        xy=np.vstack((xy,[4.87,4],[5.13,4]))
        y,owner=levels(MODEL,xy)
        ids=np.array([len(y)-2,len(y)-1])
        def scan(alt,photo):
            top=y.copy()
            top[ids]=alt
            return raised(MODEL,photo,Polygon(RING),np.column_stack((xy,top)),top-y,owner,ids,[])
        image=picture(lambda x,z:(abs(x-5)<.44)&(abs(z-4)<.44))
        self.assertIsNone(scan(21.65,image))
        self.assertIsNone(scan(22.8,picture(lambda x,z:x<0)))
        self.assertEqual(scan(22.8,image)['kind'],'chimney')

    def test_terrace_requires_both_a_return_run_and_an_edge(self):
        z,x=np.mgrid[1:9:.45,1:13:.45]
        deck=np.column_stack((x.ravel(),z.ravel(),x.ravel()*0+30))
        wall=np.array([[.3,z,30.85] for z in range(2,9)])
        photo=picture(lambda x,z:x>.3)
        self.assertFalse(parapets(photo,RING,deck,30))
        pts=np.vstack((deck,wall))
        self.assertFalse(parapets(picture(lambda x,z:x<0),RING,pts,30))
        runs=parapets(photo,RING,pts,30)
        self.assertEqual(len(runs),1)
        self.assertAlmostEqual(runs[0][-1],30.85)


if __name__=='__main__':
    unittest.main()

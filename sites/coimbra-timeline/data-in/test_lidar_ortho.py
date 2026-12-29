"""Synthetic roofs with independent geometry and colour/illumination tests."""
import unittest
import numpy as np
from shapely import box
from lidar_ortho import Photo, patch, kneeline, levels, evidence

# The x axis follows the eaves and z goes uphill.
ROOF=dict(slopes=[[0,.40,20]],groups=[[0]])
POLY=box(0,0,14,12)


def photo(mask,shift=(0.,0.)):
    z,x=np.mgrid[:32,:36]*.5-2
    rgb=np.where(mask(x,z)[:,:,None],[85,78,72],[194,118,92])
    return Photo(rgb,np.array([4.,4.])+shift)


class RoofPhotos(unittest.TestCase):
    def setUp(self):
        z,x=np.mgrid[.8:11.2:.49,.8:13.2:.49]
        uv=np.column_stack((x.ravel(),z.ravel()))
        y,owner=levels(ROOF,uv)
        ids=np.flatnonzero((uv[:,0]>5)&(uv[:,0]<7.8)&(uv[:,1]>3)&(uv[:,1]<5.5))
        top=y.copy()
        top[ids]=22.65
        self.args=(POLY,np.column_stack((uv,top)),top-y,owner,ids,[])
        self.dark=photo(lambda x,z:(x>=5)&(x<8)&(z>=3)&(z<5.5))

    def test_downhill_dormer_and_ambiguous_shadows(self):
        cap=patch(ROOF,self.dark,*self.args)
        self.assertIsNotNone(cap)
        self.assertTrue(cap['dormer'])
        self.assertAlmostEqual(cap['plane'][2],22.65,delta=.04)
        self.assertIsNone(patch(ROOF,photo(lambda x,z:x>100),*self.args))
        self.assertIsNone(patch(ROOF,photo(lambda x,z:x>=5),*self.args))
        self.assertIsNone(patch(ROOF,self.dark,*self.args[:-2],np.array([0,1,2]),[]))

    def test_shadow_alone_cannot_build_a_roof(self):
        poly,points,residual,owner,ids,existing=self.args
        laser=points.copy()
        laser[:,2]-=residual
        self.assertIsNone(patch(ROOF,self.dark,poly,laser,0*residual,owner,ids,existing))

    def test_border_moves_with_the_image(self):
        bounds=(np.array([5.4,3.35]),np.array([7.5,5.1]))
        left=evidence(self.dark,np.eye(2),*bounds)[0]
        shifted=photo(lambda x,z:(x>=5.5)&(x<8)&(z>=3)&(z<5.5))
        right=evidence(shifted,np.eye(2),*bounds)[0]
        self.assertGreater(right[0],left[0]+.15)

    def test_a_persistent_break_requires_a_line_and_a_change_of_pitch(self):
        _,points,_,owner,_,_=self.args
        y,_=levels(ROOF,points[:,:2])
        low=np.minimum(0,.61*(points[:,1]-2.75))
        train=np.column_stack((points[:,:2],y+low))
        im=photo(lambda x,z:z<2.75)
        hinge=kneeline(ROOF,im,train,low,owner)
        self.assertIsNotNone(hinge)
        self.assertAlmostEqual(hinge[1][1],1.01,delta=.09)
        self.assertIsNone(kneeline(ROOF,im,train,low*0,owner))
        self.assertIsNone(kneeline(ROOF,photo(lambda x,z:z<0),train,low,owner))


if __name__=='__main__':
    unittest.main()

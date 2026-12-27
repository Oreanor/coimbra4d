import unittest

import numpy as np
from scipy import ndimage as ndi
import shapely as geo
from cmc_roofs import FinePhoto
from multi_shadows import register, distinct, balanced, solar_votes, cast, reconcile


class MultiShadows(unittest.TestCase):
    def test_registration_matches_roof_not_changed_cap(self):
        rng=np.random.default_rng(42)
        scene=ndi.gaussian_filter(rng.normal(size=(150,150)),2)*120+150
        def tile(a,p):
            return FinePhoto(np.repeat(a[:,:,None],3,axis=2),np.array([p,p],float))
        a=tile(scene,75)
        b=np.pad(scene*.72+11,40)
        b[99:130,99:130]=20
        shifted=tile(np.roll(b,(7,-14),axis=(0,1)),115)
        match=register(a,shifted,geo.box(-5,-5,5,5),exclude=[geo.box(-2,-2,2,2)])
        np.testing.assert_allclose(match['delta'],[-1.4,.7],atol=.02)
        self.assertIsNone(register(tile(np.zeros_like(scene),75),shifted,geo.box(-4,-4,4,4)))

    def test_light_groups(self):
        self.assertFalse(distinct((179,1.3),(-179,1.3)))
        self.assertTrue(distinct((-120,1.1),(-16,1.5)))
        lights={2024:(-16,1.5),2021:(-4,2.1),2025:(0,2.1)}
        self.assertEqual(balanced({y:dict(sun=v) for y,v in lights.items()}),{2024:.5,2021:.25,2025:.25})

    def test_projection_votes(self):
        plane=np.array([.18,-.10,45.])
        cap=np.array([.0,.0,46.6])
        ring=np.array([[-.6,-.4],[-.6,.4],[.6,.4],[.6,-.4]])
        axis=np.arange(-3,3,.08)+.003
        xy=np.stack(np.meshgrid(axis,axis),-1).reshape(-1,2)
        xy=xy[~geo.contains_xy(geo.Polygon(ring),*xy.T)]
        for rise in (0.,.55):
            mask=geo.contains_xy(cast(ring,plane,cap,rise,(-120,1.1)),*xy.T)
            vote=solar_votes(xy,mask,ring,plane,cap,rise,np.array([-150,-120,-50]),np.array([.7,1.1,1.8]))
            self.assertEqual(np.unravel_index(vote.argmax(),vote.shape),(1,1))

    def test_height_on_two_faces_of_light(self):
        plane=np.array([.14,0,10.])
        ring=np.array([[-.5,-.5],[-.5,.5],[.5,.5],[.5,-.5]])
        cap=dict(ring=ring.tolist(),plane=[0,0,11.3],chimney=True,inferred=True)
        model=dict(caps=[cap],slopes=[plane.tolist()],groups=[[0]])
        y,x=np.indices((151,151))
        images={}
        for year,sun in [(2024,(-16,1.5)),(2018,(-120,1.1))]:
            mask=geo.contains_xy(cast(ring,plane,np.array([0,0,11.6]),0,sun),(x-75)/10,(y-75)/10)
            photo=FinePhoto(np.repeat(np.where(mask,45.,180.)[:,:,None],3,axis=2),np.array([75.,75.]))
            images[year]=(photo,sun,[0.,0.])
        def result():
            return reconcile(model,0,np.zeros(2),geo.box(-6,-6,6,6),np.zeros((0,3)),images)
        self.assertAlmostEqual(result()['joint'],1.6,delta=.055)
        images[2018]=images[2024]
        self.assertNotIn('joint',result())

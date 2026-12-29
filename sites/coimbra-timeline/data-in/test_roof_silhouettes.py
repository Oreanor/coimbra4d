import unittest
import numpy as np
import shapely as geo
from cmc_roofs import FinePhoto
from roof_silhouettes import cast, evaluate, skirts


class Silhouettes(unittest.TestCase):
    def setUp(self):
        self.ring=np.array([[-.5,-.5],[-.5,.5],[.5,.5],[.5,-.5]])
        self.top=np.array([0.,0.,32.])
        self.plane=np.array([0.,0.,30.])

    def test_sloping_receiver_and_obscured_ridge(self):
        for pitch in [-.3,.25]:
            plane=np.array([pitch,0.,30.])
            s=cast(self.ring,plane,self.top,0,(0,1.5))
            self.assertAlmostEqual(s.area,(2-.5*pitch)/(1.5+pitch))
            hidden=cast(self.ring,plane,self.top,.3,(0,1.5))
            self.assertAlmostEqual(s.symmetric_difference(hidden).area,0.)
            visible=cast(self.ring,plane,self.top,1.,(0,1.5))
            self.assertGreater(visible.area,s.area)
        self.assertIsNone(cast(self.ring,np.array([-1.6,0.,30.]),self.top,0,(0,1.5)))

    def test_coping_is_wider_at_the_end_of_the_shadow(self):
        projected=cast(self.ring,self.plane,np.array([0.,0.,33.]),0,(0,1.5),.12)
        self.assertFalse(projected.contains(geo.Point(.85,.55)))
        self.assertTrue(projected.contains(geo.Point(1.84,.55)))

    def test_shape_recovery_on_known_pixels_and_contradictory_lidar(self):
        y,x=(np.indices((121,121))-60)/10
        rgb=np.full((121,121,3),[220.,162.,113.])
        rgb[(abs(x)<=.5)&(abs(y)<.5)]=[219,219,219]
        rgb[(x>.5)&(x<1.84)&(abs(y)<.5)]=[55,30,25]
        photo=FinePhoto(rgb,np.array([60.,60.]))
        ring=self.ring*[1,1.4]
        c=dict(ring=ring.tolist(),plane=self.top.tolist(),chimney=True)
        roof=dict(slopes=[self.plane.tolist()],groups=[[0]],caps=[c])
        args=c,roof,np.zeros(2),geo.box(-3,-3,3,3),photo
        result=evaluate(*args,np.array([[0.,0.,32.]]),(0,1.5))
        self.assertIsNotNone(result)
        self.assertGreater(result['after'],result['before'])
        self.assertLess(np.ptp(np.array(result['cap']['ring'])[:,1]),1.4)
        self.assertIsNone(evaluate(*args,np.array([[0.,-.68,32.],[0.,.68,32.]]),(0,1.5)))

    def test_mansard_needs_both_a_dark_strip_and_a_laser_break(self):
        poly=geo.box(-5,-4,0,4)
        y,x=(np.indices((141,141))-70)/10
        rgb=np.full((141,141,3),[220.,155.,108.])
        roof=dict(slopes=[[-.3,0.,31.]],groups=[[0]])
        pts=np.array([[a,b,31.-.3*a-1.42*max(a+1.4,0)] for b in np.arange(-3,4)
                      for a in [-3.,-2.,-1.,-.7,-.4,-.2]])
        def fit(pts):
            return list(skirts(poly,FinePhoto(rgb,np.array([70.,70.])),pts,roof,(0,1.52)))
        self.assertFalse(fit(pts))
        rgb[x>-1.4]=[54,33,26]
        self.assertTrue(fit(pts))
        pts[:,2]=31.-.3*pts[:,0]
        self.assertFalse(fit(pts))


if __name__=='__main__':
    unittest.main()

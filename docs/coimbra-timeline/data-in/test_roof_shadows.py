"""Synthetic ray geometry and integrity of the reviewed offline survey."""
import unittest
import numpy as np
import shapely as geo
from cmc_roofs import FinePhoto
from roof_shadows import read, DATA, profile, measure, strong, solar, row_bias


class Shadows(unittest.TestCase):
    def setUp(self):
        self.ring=np.array([[-.5,-.5],[-.5,.5],[.5,.5],[.5,-.5]])
        self.cap=dict(ring=self.ring.tolist(),plane=[0,0,31.8],chimney=True)

    def test_intersection_with_both_uphill_and_downhill_pitches(self):
        for pitch in [-.45,0.,.45]:
            plane=np.array([pitch,0.,30.])
            back,length,along,rate=profile(self.ring,plane,self.cap,0,1.52)
            np.testing.assert_allclose(back[:,0],.5)
            np.testing.assert_allclose(along,[1.,0.])
            np.testing.assert_allclose(length,(1.8-.5*pitch)/(1.52+pitch))
            self.assertAlmostEqual(rate,1.52+pitch)

    def test_a_ridge_can_cast_beyond_the_downhill_lip(self):
        cap=dict(plane=[0,0,21],gable=.52)
        _,length,_,_=profile(self.ring,np.array([0.,0.,20]),cap,0,.5)
        np.testing.assert_allclose(length,(1+.52)/.5-.5)

    def test_height_comes_from_image_and_rejects_occlusion(self):
        y,x=(np.indices((121,121))-60)/10
        rgb=np.full((121,121,3),[219,151,108],dtype=float)
        photo=FinePhoto(rgb,np.array([60.,60.]))
        plane=dict(slopes=[[.25,0,30]],groups=[[0]])
        args=geo.box(-5,-5,5,5),plane,np.zeros(2),self.cap,(0,1.5)
        self.assertIsNone(measure(photo,*args))
        rgb[(x>=.5)&(x<=1.4)&(abs(y)<.5)]=[63,42,37]
        photo=FinePhoto(rgb,np.array([60.,60.]))
        one=measure(photo,*args)
        self.assertTrue(strong(one))
        self.assertAlmostEqual(one['height'],.25*.5+.95*1.75,delta=.10)
        self.cap['plane'][2]=34.
        self.assertEqual(measure(photo,*args)['height'],one['height'])
        obstacle=dict(ring=(self.ring+[1.4,0]).tolist())
        self.assertFalse(strong(measure(photo,*args,[obstacle])))
        self.assertFalse(strong(measure(photo,geo.box(-1,-1,1,1),*args[1:])))

    def test_solar_calibration_excludes_the_target_house(self):
        bank=np.zeros((11,11))
        bank[5,5]=100
        cal=(np.arange(-5,6),np.arange(11)/10+1,[(i,0,'stack',bank) for i in range(5)])
        self.assertEqual(solar(cal),(0,1.5))
        with self.assertRaises(ValueError):
            solar(cal,2)

    def test_bias_requires_agreeing_windows_on_opposite_sides(self):
        model=dict(slopes=[[0,.5,20]],groups=[[0]],
                   caps=[dict(ring=(self.ring+[x,0]).tolist()) for x in [-3,0,3]])
        checks=[dict(index=i,seed=1,kind='D',inferred=i==1,prior=.6,height=.8,
                     strips=8,inside=9,gain=70,margin=35) for i in range(3)]
        args=model,np.zeros(2)
        self.assertEqual(row_bias(checks[1],checks,*args),.2)
        self.assertEqual(row_bias(checks[1],checks[:2],*args),0.)
        checks[0]['height']=.6
        self.assertEqual(row_bias(checks[1],checks,*args),0.)

    def test_derived_data_excludes_pixels(self):
        data=read(DATA/'roof-shadows.json.gz')
        self.assertEqual(set(data),{'source','summary','roofs'})
        self.assertTrue(data['summary']['scanned']>=data['summary']['planes']>0)
        self.assertEqual(len({r[0] for r in data['roofs']}),len(data['roofs']))


if __name__=='__main__':
    unittest.main()

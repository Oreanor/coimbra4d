"""Independent synthetic scans of roofs with known breaklines."""
import unittest
import numpy as np
from lidar_patches import discover
from lidar_compound import fit, envelope, broken_pitch

RING=[[100,-50],[100,-34],[124,-34],[124,-50]]


class CompoundTest(unittest.TestCase):
    def cloud(self,planes,groups,cap=False):
        rng=np.random.default_rng(763)
        xy=rng.uniform([.6,.6],[23.4,15.4],size=(1450,2))
        X=np.column_stack((xy,np.ones(len(xy))))
        expected=envelope(X@np.array(planes).T,groups)
        if cap:
            inside=(abs(xy[:,0]-6)<2)&(abs(xy[:,1]-8)<2.2)
            expected[inside]=36.5
        scan=np.column_stack((xy,expected+rng.normal(0,.026,len(xy))))
        scan[::39,2]+=1.7
        result=fit(scan,RING,discover(scan,54),{})
        return result,X,expected

    def check_shape(self,planes,groups):
        result,X,expected=self.cloud(planes,groups)
        self.assertIsNotNone(result)
        y=envelope(X@np.array(result['slopes']).T,result['groups'])
        self.assertLess(np.percentile(abs(y-expected),95),.055)
        return result

    def test_two_ridges_and_valley(self):
        r=self.check_shape([[.5,0,32],[-.5,0,38],[.5,0,26],[-.5,0,44]],[[0,1],[2,3]])
        self.assertEqual(len(r['groups']),2)

    def test_cross_valleys(self):
        self.check_shape([[.35,0,31.8],[-.35,0,40.2],[0,.5,32],[0,-.5,40]],[[0,1],[2,3]])

    def test_mansard(self):
        r=self.check_shape([[.32,0,34],[-.32,0,41.68],[1.26,0,30],[-1.26,0,60.24]],[[0,1,2,3]])
        self.assertTrue(broken_pitch(np.array(r['slopes'])))

    def test_cap_needs_a_plane_and_shoulders(self):
        planes=[[.4,0,32],[-.4,0,41.6]]
        self.assertIsNone(self.cloud(planes,[[0,1]])[0])
        r,_,_=self.cloud(planes,[[0,1]],True)
        self.assertIsNotNone(r)
        self.assertEqual(len(r['caps']),1)
        self.assertAlmostEqual(r['caps'][0]['plane'][2],36.5,delta=.13)


if __name__ == '__main__':
    unittest.main()

"""Tests for physical types and matching beyond the neighbouring block."""
import unittest
import numpy as np
import shapely as geo
from neighbour_roofs import project
from cmc_roofs import FinePhoto
from roof_library import families, choose, describe, distinct_stack, read, DATA


def roof(seed,distance,width=1.6,rise=.35,wide=True,pitch=.5):
    return dict(id=seed,location=np.array([distance,0.]),half=np.array([width/2,.95]),
                clearance=.9,rise=rise,wide=wide,pitch=pitch,axes=np.eye(2),support=6)


class LibraryTests(unittest.TestCase):
    def test_dimensions_define_groups_without_chaining_extremes(self):
        library=[roof(1,270,1.1),roof(2,270,1.5),roof(3,260,1.9),
                 roof(4,240,rise=0),roof(5,250,rise=0,wide=False)]
        groups=families(library)
        self.assertEqual(len(groups),4)
        self.assertFalse(any({0,2}.issubset(g['members']) for g in groups))
        self.assertEqual(sorted(len(g['members']) for g in groups),[1,1,1,2])
        for g in groups:
            np.testing.assert_allclose(g['median'],np.median(
                [describe(library[i]) for i in g['members']],axis=0))

    def test_own_house_nearby_houses_and_unrelated_slopes_excluded(self):
        lib=[roof(1,195),roof(2,119),roof(3,225),roof(4,285,pitch=.8)]
        selected=choose(lib,families(lib),1,np.zeros(2),dict(slopes=[[0,.5,20]]))
        self.assertEqual([i for i,_ in selected],[2])

    def test_shed_gradient_rotates_with_target_roof(self):
        source=roof(1,250,rise=0)
        source['shed_pitch']=.12
        roof_model=dict(slopes=[[.5,0,45]],groups=[[0]])
        patch=geo.box(-4,-4,4,4)
        hit=dict(xy=[2.,0.],face=0,scale=1.)
        args=roof_model,patch,np.array(patch.exterior.coords),np.empty((0,3)),hit,source
        cap,hits=project(*args)
        self.assertEqual(hits,0)
        self.assertTrue(cap['dormer'] and cap['inferred'])
        np.testing.assert_allclose(cap['plane'],[.12,0,46.66])
        source['shed_pitch']=.51
        self.assertIsNone(project(*args))

    def test_long_bright_edge_is_not_a_location_for_a_stack(self):
        image=np.zeros((80,80,3))
        image[38:43,:]=185
        s=dict(mid=np.zeros(2),photo=FinePhoto(image,np.array([40,40])))
        self.assertFalse(distinct_stack(s))
        image[:]=0
        image[38:43,38:43]=185
        s['photo']=FinePhoto(image,np.array([40,40]))
        self.assertTrue(distinct_stack(s))

    def test_catalogue_contains_only_keys_and_metric_measurements(self):
        data=read(DATA/'roof-library.json.gz')
        self.assertCountEqual([i for g in data['groups'] for i in g['members']],range(len(data['features'])))
        self.assertEqual(len({(v['seed'],v['index']) for v in data['features']}),len(data['features']))
        for g in data['groups']:
            for i in g['members']:
                f=data['features'][i]
                self.assertEqual(g['kind'],f['kind'])
                self.assertGreaterEqual(f['hits'],2 if g['kind']=='stack' else 4)
                self.assertEqual(len(f['geometry']),5)
                self.assertNotIn('image',f)


if __name__=='__main__':
    unittest.main()

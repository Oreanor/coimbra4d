"""Cross-house matching, including full suppression of target returns."""
import unittest
import numpy as np
import shapely as geo
from cmc_roofs import FinePhoto
from neighbour_roofs import (WORK,OUT,inputs,prepare,read,sources,templates,search,
                             project,detect,support_model,RADIUS)


class TransferTest(unittest.TestCase):
    def test_sun_and_roof_orientation(self):
        image=np.zeros((100,100,3))
        image[36:64,44:50]=[65,35,30]
        image[36:64,50:56]=[235,160,119]
        image[36:51,56:61]=[82,44,32]
        src=dict(wide=True,mid=np.zeros(2),axes=np.eye(2),pitch=.52,
                 photo=FinePhoto(image,np.array([50,50])))
        self.assertIsNone(templates([(0,src)],dict(slopes=[[0,-.52,30]]),True))
        self.assertIsNone(templates([(0,src)],dict(slopes=[[0,.22,30]]),True))
        refs=templates([(0,src)],dict(slopes=[[0,.56,55]]),True)
        found=list(search(src['photo'],geo.box(-3,-3,3,3),refs,True))
        self.assertEqual(found[0]['scale'],1.)
        np.testing.assert_allclose(found[0]['xy'],[0,0],atol=.11)

    def test_stack_uses_target_datum_and_abstains_on_contradictory_tiles(self):
        roof=dict(slopes=[[0,.32,30]],groups=[[0]])
        poly=geo.box(-4,-4,4,4)
        donor=dict(wide=False,half=np.array([.45,.42]),rise=0.,clearance=1.35,pitch=.38)
        match=dict(xy=[0.,0.],face=0,scale=1.)
        data=project(roof,poly,np.array(poly.exterior.coords),np.empty((0,3)),match,donor)
        self.assertEqual(data[0]['plane'],[0,0,31.35])
        self.assertTrue(data[0]['inferred'])
        clutter=project(roof,poly,np.array(poly.exterior.coords),np.array([[.03,.02,30.01]]),match,donor)
        self.assertIsNone(clutter)


@unittest.skipUnless((WORK/'base/today/town.json.gz').exists() and
                     (OUT/'alignment.json.gz').exists(),'needs the centre survey cache')
class MaskedTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        records,cls.houses,cls.atlas,cls.cloud=inputs(WORK/'base/today/town.json.gz')
        cls.by_id={r['seed']:r for r in records}
        cls.library=sources(records,cls.houses,cls.atlas,cls.cloud)
        cls.reference={r['seed']:r for r in read(WORK/'proposals.json.gz')}

    def masked(self,seed,features):
        r=self.by_id[seed]
        h=self.houses[seed]
        ring=np.array(r['ring'])
        poly,photo,pts,_=prepare(r,self.cloud,self.atlas)
        model=support_model(r,h,poly,pts)
        model={k:model[k] for k in ('slopes','groups')}
        # The supporting planes and the ortho registration are fixed.
        # Neither the target reference caps nor their echoes are passed on.
        target=np.array([np.mean(c['ring'],0) for c in features])
        mask=geo.union_all([geo.Polygon(np.array(c['ring'])-ring[0]).buffer(.45) for c in features])
        pts=pts[~geo.contains_xy(mask,*pts[:,:2].T)]
        others=[(i,s) for i,s in enumerate(self.library) if s['id']!=seed and
                np.linalg.norm(s['location']-ring.mean(0))<=RADIUS and
                poly.distance(geo.Point(s['location']-ring[0]))>1.]
        wide=bool(features[0].get('dormer'))
        refs=templates(others,model,wide)
        matches=list(search(photo,poly,refs,wide,model))
        recovered=list(detect(r,model,poly,photo,pts,matches,self.library))
        results={}
        for feature in recovered:
            self.assertNotEqual(feature['source'],seed)
            cap=feature['cap']
            distances=np.linalg.norm(target-np.mean(cap['ring'],0),axis=1)
            key=int(distances.argmin())
            if distances[key]>.5:
                continue
            self.assertNotIn(key,results)
            self.assertEqual(feature['hits'],0)
            self.assertTrue(cap['inferred'])
            results[key]=(round(float(distances[key]),3),
                          round(abs(features[key]['plane'][2]-cap['plane'][2]),3))
        print('Masked',seed,'of',len(features),'centre and lip differences',results)
        return results

    def test_full_fit_against_masked_fit(self):
        for seed,n in [(296117051,4),(1259061788,2)]:
            ref=[a['cap'] for a in self.reference[seed]['items']]
            self.assertEqual(len(self.masked(seed,ref)),n)

    def test_independent_old_dormers(self):
        seed=1908349406
        ref=self.houses[seed]['lidar']['compound']['caps']
        self.assertGreaterEqual(len(self.masked(seed,ref)),2)


if __name__=='__main__':
    unittest.main()

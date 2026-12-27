"""Run offline. The last test needs the municipal and laser caches."""
import json
import unittest
import numpy as np
import shapely as geo
from cmc_roofs import FinePhoto
from photo_rows import (WORK,OUT,CMC,CentreAtlas,RoofCloud,read,prepare,
                        motifs,candidates,details,families,strip_peaks)


class RepetitionTest(unittest.TestCase):
    def test_patches_survive_exposure_but_skip_an_empty_slot(self):
        image=np.zeros((100,200,3))+[181,110,85]
        for x,scale in [(40,1),(80,.8),(160,.93)]:
            image[39:62,x-7:x]=np.array([107,69,55])*scale
            image[39:62,x:x+7]=np.array([238,160,119])*scale
            image[40:51,x+7:x+12]=np.array([62,38,27])*scale
        photo=FinePhoto(image,np.array([0.,0.]))
        peaks=list(strip_peaks(photo,np.eye(2),np.array([4.,5.]),True,(2.,18.)))
        self.assertEqual([round(float(offset[0]),1) for offset,_ in peaks],[4.,12.])
        self.assertTrue(motifs(photo,geo.box(0,0,20,10)))

    def test_uniform_surface_or_continuous_edges_cannot_seed_a_row(self):
        image=np.zeros((100,200,3))
        image[50:]=[192,126,79]
        self.assertFalse(motifs(FinePhoto(image,np.zeros(2)),geo.box(0,0,20,10)))

    def test_adjacent_slopes_and_different_heights_do_not_merge(self):
        def link(k,u,v,top):
            return dict(wide=True,k=k,a=[u,2],b=[v,2],peak=top,score=.89,votes=2)
        rows=list(families([link(1,1,4,10),link(1,4,10,10),
                            link(0,4,7,10),link(1,4,7,12)]))
        self.assertEqual([len(ct) for _,_,ct,_,_ in rows],[3,2,2])
        np.testing.assert_allclose(rows[0][2][:,0],[1,4,10])

    @unittest.skipUnless((WORK/'base/today/town.json.gz').exists() and
                         (OUT/'alignment.json.gz').exists(),'needs the centre survey cache')
    def test_recover_masked_roofs_on_rua_do_poco(self):
        # Use the old caps only for masking and scoring. No previously
        # detected corner, crest, or cluster is supplied to the matcher.
        seed=1402226521
        roof=next(h for h in read(WORK/'base/today/town.json.gz')['houses'] if h['seed']==seed)
        ref=roof['lidar']['compound']['caps']
        ring=np.array(roof['outline'])
        r=next(r for r in read(OUT/'alignment.json.gz')['records'] if r['seed']==seed)
        atlas=CentreAtlas(json.loads((CMC/'centre.json').read_text())['cells'])
        poly,photo,pts,_=prepare(r,RoofCloud(),atlas)
        model={k:r['model'][k] for k in ('slopes','groups')}
        hidden=[1,3,7,9]
        for i in hidden:
            region=geo.Polygon(np.asarray(ref[i]['ring'])-ring[0]).buffer(.48)
            pts=pts[~geo.contains_xy(region,*pts[:,:2].T)]
        pairs=list(candidates(model,poly,pts,photo,motifs(photo,poly)))
        rows=list(details(model,ring,poly,photo,pts,pairs))
        found=[f for row in rows for f in row['items']]
        self.assertEqual(len(found),12)
        reference=np.array([np.mean(c['ring'],0) for c in ref])
        recovered={}
        for f in found:
            dist=np.linalg.norm(reference-np.mean(f['cap']['ring'],0),axis=1)
            key=int(dist.argmin())
            self.assertNotIn(key,recovered)
            self.assertLess(dist[key],.3)
            recovered[key]=(f,dist[key])
        for i in hidden:
            f,error=recovered[i]
            self.assertTrue(f['cap']['inferred'])
            self.assertEqual(f['hits'],0)
            print('Masked dormer',i,'centre error in m',round(float(error),3))


if __name__=='__main__':
    unittest.main()

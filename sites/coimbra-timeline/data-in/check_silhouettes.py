"""Perturb measured footprints and compare the automatic fits to the originals."""
from collections import Counter
import numpy as np
from roof_silhouettes import (inputs, BASE, WORK, prepare, frame, calibration,
                              solar, evaluate, save)


def benchmark():
    records,houses,atlas,cloud=inputs(BASE)
    # Include the controls even if no height could be read from the image.
    cal=calibration(records,houses,atlas)
    controls={(seed,i) for seed,i,_,_ in cal[2]}
    trials=[]
    for r in records:
        seed=r['seed']
        model=houses.get(seed,{}).get('lidar',{}).get('compound',{})
        if not any(s==seed for s,i in controls):
            continue
        poly,photo,pts,_=prepare(r,cloud,atlas)
        origin=np.asarray(r['ring'][0])
        sun=solar(cal,seed)
        for i,cap in enumerate(model['caps']):
            if (seed,i) not in controls:
                continue
            target=np.asarray(cap['ring'])
            axes,w,d=frame(target)
            for axis,sign in enumerate([[-1,-1,1,1],[-1,1,1,-1]]):
                for delta in [-.20,.20]:
                    start=target+delta*.5*np.array(sign)[:,None]*axes[axis]
                    changed=dict(cap,ring=start.tolist())
                    caps=model['caps'].copy()
                    caps[i]=changed
                    fit=evaluate(changed,dict(model,caps=caps),origin,poly,photo,pts,sun)
                    error=.10
                    result='abstain'
                    if fit:
                        end=np.asarray(fit['cap']['ring'])
                        error=float(np.linalg.norm(end-target,axis=1).mean())
                        result='closer' if error<.099 else 'farther' if error>.101 else 'same'
                    trials.append(dict(seed=seed,index=i,axis=axis,delta=delta,
                                       error=round(error,4),result=result))
    print(len(controls),'controls',Counter(t['result'] for t in trials))
    print('mean vertex error',np.mean([t['error'] for t in trials]))
    save(WORK/'perturbations.json.gz',trials)


if __name__=='__main__':
    benchmark()

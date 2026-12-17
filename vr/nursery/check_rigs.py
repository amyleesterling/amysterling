"""Audit the 40 embedded dinosaur skeletons used in the Jeep tour (NumPy)."""
from pathlib import Path
import json
import struct
import numpy as np

folder = Path(__file__).parent / 'assets' / 'rigs'
models = dict(crest=11, chick=15, runner=11, stripe=15, frill=17, calf=21,
              amber=23, cobalt=23, cinnamon=16, pepper=16, honey=16, sorrel=44, pip=22, fern=22)


for key in 'stego anky para dilo psitta pachy brachio maia theri deino spino sino micro'.split():
    count=22 if key in ('theri','dilo') else 26 if key in ('stego','anky','maia','brachio') else 20
    models[key]=models[key+'kid']=count

models['brachio']=32
models['deino']=models['deinokid']=21

def verify(name, count):
    data = (folder / (name + '.glb')).read_bytes()
    size = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20 + size])
    attrs = doc['meshes'][0]['primitives'][0]['attributes']

    def read(key, dtype, width=4):
        a = doc['accessors'][attrs[key]]
        v = doc['bufferViews'][a['bufferView']]
        offset = 28 + size + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        item=np.dtype(dtype).itemsize
        return np.ndarray((a['count'], width), dtype, data, offset,
                          strides=(v.get('byteStride',width*item),item))

    joints, weights = read('JOINTS_0', 'u1'), read('WEIGHTS_0', '<f')
    bones = doc['skins'][0]['joints']
    assert len(bones) == count and len(doc['images']) == (5 if name=='sorrel' else 3), name
    if name=='sorrel':
        # The resculpted flanks, head and articulated arms share one armature.
        assert len(doc['skins'])==1 and len(doc['meshes'])==2
        assert [len(m['primitives']) for m in doc['meshes']]==[2,1]
        for prim in [doc['meshes'][0]['primitives'][1],doc['meshes'][1]['primitives'][0]]:
            attrs=prim['attributes']
            joints=np.concatenate((joints,read('JOINTS_0','u1')))
            weights=np.concatenate((weights,read('WEIGHTS_0','<f')))
        attrs=doc['meshes'][0]['primitives'][0]['attributes']
    assert set(joints[weights > .2]) == set(range(count)), name
    assert np.allclose(weights.sum(axis=1), 1) and weights.min() >= 0, name
    assert weights.shape == joints.shape and joints.max() < count, name
    names = {doc['nodes'][i]['name'] for i in bones}
    raptor=name in ('sorrel','pip','fern')
    feet={'LFoot','RFoot'} if raptor else {'HindLFoot','HindRFoot'}
    bill=name in ('deino','deinokid')
    if bill:
        skull,jaw=[next(i for i in bones if doc['nodes'][i]['name']==key) for key in ('Skull','Jaw')]
        assert jaw in doc['nodes'][skull]['children'],name
        tip=doc['nodes'][jaw]['extras']['contact']
        assert len(tip)==3 and np.isfinite(tip).all() and tip[2]>.19,name
        outer=attrs
        attrs=doc['meshes'][0]['primitives'][1]['attributes']
        j,w=read('JOINTS_0','u1'),read('WEIGHTS_0','<f')
        assert set(j[w>0])=={bones.index(skull),bones.index(jaw)},name
        assert np.allclose(w.sum(axis=1),1) and np.max(w[:,1])==1,name
        attrs=outer
    if bill or count in (14,20,26,32) or (count==22 and not raptor):
        assert len(doc['animations'])==1
        clip=doc['animations'][0]
        tracked={channel['target']['node'] for channel in clip['channels']}
        assert set(bones)<=tracked, name
        if name in ('micro','microkid'):
            feet={'LWing','RWing','LHind','RHind','LFoot','RFoot'}
            for side in 'LR':
                for parts in [('Thigh','Shin','Foot'),('Wing','Elbow','WingTip')]:
                    chain=[next(i for i in bones if doc['nodes'][i]['name']==side+part) for part in parts]
                    assert all(b in doc['nodes'][a]['children'] for a,b in zip(chain,chain[1:]))
        if count in (26,32):feet.update({'ForeLFoot','ForeRFoot'})
    assert {'Skull','UpperNeck','Tail'} | feet <= names, name
    if name=='brachio':
        chain=[next(i for i in bones if doc['nodes'][i]['name']==s)
               for s in ['Neck']+['Cervical'+str(k) for k in range(2,8)]+['UpperNeck','Skull']]
        assert all(b in doc['nodes'][a]['children'] for a,b in zip(chain,chain[1:])),name
    if count==22 and not raptor:
        for side in 'LR':
            chain=[next(i for i in bones if doc['nodes'][i]['name']==side+part) for part in ('Arm','Elbow','Hand')]
            assert all(b in doc['nodes'][a]['children'] for a,b in zip(chain,chain[1:]))
    if raptor:
        assert len(doc['animations'])==1
        clip=doc['animations'][0]
        tracked={channel['target']['node'] for channel in clip['channels']}
        assert set(bones)<=tracked
        for side in 'LR':
            branches=[('Thigh','Shin','Hock','Foot','Toes'),('Wing','Forearm','Fan')]
            if name=='sorrel':
                branches.append(('Foot','Sickle','SickleTip'))
                branches.extend(('Toes',digit+'Toe') for digit in ('Inner','Centre','Outer'))
                branches.extend((parent,row+letter) for parent,row in [('Forearm','Secondary'),('Fan','Primary')] for letter in 'ABC')
            for parts in branches:
                chain=[next(i for i in bones if doc['nodes'][i]['name']==side+part) for part in parts]
                assert all(b in doc['nodes'][a]['children'] for a,b in zip(chain,chain[1:]))
        clock=doc['accessors'][clip['samplers'][0]['input']]
        assert abs(clock['max'][0]-clock['min'][0]-8)<.001
    if name in ('frill','calf'):
        pos=read('POSITION','<f',3)
        muzzle=(pos[:,2]>(.81 if name=='frill' else .87)) & (pos[:,1]>.35)
        skull=next(i for i,b in enumerate(bones) if doc['nodes'][b]['name']=='Skull')
        assert muzzle.sum()>100 and np.allclose((weights*(joints==skull)).sum(1)[muzzle],1),name
    if name in ('cobalt','amber'):
        skull, jaw = [next(i for i in bones if doc['nodes'][i]['name']==key) for key in ('Skull','Jaw')]
        assert jaw in doc['nodes'][skull]['children']
        assert len(doc['nodes'][jaw]['extras']['seam'])>100
        pos=read('POSITION','<f',3)
        assert len(weights)==len(pos)
        # In the swim pose even a small pelvis influence stretches the chin.
        x,y,z=pos.T
        def attached(mask, labels):
            allowed=[k for k,b in enumerate(bones) if doc['nodes'][b]['name'] in labels]
            assert mask.any() and np.isin(joints[mask][weights[mask]>1e-5],allowed).all(), labels
        # Measure clearance in the jaw frame. A world-height threshold would
        # classify the low corner of the upper lip as part of the mandible.
        oral=doc['nodes'][jaw]['extras']
        c,s=np.cos(oral['yaw']),np.sin(oral['yaw'])
        a,b=np.cos(oral['roll']),np.sin(oral['roll'])
        frame=np.array([[c*a,-c*b,s],[b,a,0],[-s*a,s*b,c]])
        cobalt=name=='cobalt'
        pivot=[-.0086,.821,.715] if cobalt else [-.09,.788,.78]
        lateral,vertical,forward=((pos-pivot)@frame).T
        for side in 'LR':
            arm=[next(b for b in bones if doc['nodes'][b]['name']==side+key) for key in ('Arm','Elbow','Hand')]
            assert all(b in doc['nodes'][a]['children'] for a,b in zip(arm,arm[1:]))
            finger=(x<0 if side=='L' else x>0)&(z>.445)&(z<.579)&(y<.488)&(y>.370)
            finger&=np.abs(x)>(.102 if cobalt else .04)
            attached(finger,[side+'Arm',side+'Elbow',side+'Hand'])
        gap=vertical-np.interp(forward,*zip(*oral['curve']))
        start,end=oral['flex']
        attached((forward>end)&(gap<-.022),['Jaw'])
        attached((forward>0)&(forward<start)&(np.abs(gap)<.023),['Skull'])
        # Check both sides of the new joint, including the blended lip corners.
        flex=np.clip((forward-start)/(end-start),0,1)
        lip=(forward>0)&(vertical>-.132)&(gap<-.022)
        influence=(weights*(joints==bones.index(jaw))).sum(1)
        assert np.allclose(influence[lip],(flex**2*(3-2*flex))[lip],atol=1.e-5)
        attached((forward>.10)&(gap>.022),['Skull'])
        # The duplicated upper and lower edges must meet at rest on both cheeks.
        seam=np.array(oral['seam']).reshape(-1,3)
        radius=.085 if cobalt else .11
        assert seam[:,0].min()<-radius and seam[:,0].max()>radius
        assert np.isfinite(seam).all() and seam[:,2].max()>.31
        attached(z>.84,['Jaw','Skull'])
        for side,foot in zip('LR',(.179,-.118) if cobalt else (.207,-.17)):
            pad=((x<0)==(side=='L')) & (z>foot+.068) & (y<.103)
            attached(pad,['Hind'+side+'Foot','Hind'+side+'Toes'])
    if count in (15,16,21,23) and not bill:
        prefixes = ['HindL','HindR'] + (['ForeL','ForeR'] if count==21 else [])
        parts = ['Thigh','Shin'] + ([] if count==21 else ['Hock']) + ['Foot','Toes']
        by_name = {doc['nodes'][i]['name']:i for i in bones}
        for label in prefixes:
            chain = [by_name[label+p] for p in parts]
            for a,b in zip(chain,chain[1:]):
                assert b in doc['nodes'][a]['children'], (name,label,a,b)
    print(f'{name} — {count} joints, {len(weights)} weighted vertices')


if __name__ == '__main__':
    for animal, expected in models.items():
        verify(animal, expected)

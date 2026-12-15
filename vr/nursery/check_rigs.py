"""Audit the ten embedded dinosaur skeletons used in the Jeep tour (NumPy)."""
from pathlib import Path
import json
import struct
import numpy as np

folder = Path(__file__).parent / 'assets' / 'rigs'
models = dict(crest=11, chick=15, runner=11, stripe=15, frill=17, calf=21,
              amber=17, cinnamon=16, pepper=16, honey=16)


def verify(name, count):
    data = (folder / (name + '.glb')).read_bytes()
    size = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20 + size])
    attrs = doc['meshes'][0]['primitives'][0]['attributes']

    def read(key, dtype):
        a = doc['accessors'][attrs[key]]
        v = doc['bufferViews'][a['bufferView']]
        offset = 28 + size + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.ndarray((a['count'], 4), dtype, data, offset)

    joints, weights = read('JOINTS_0', 'u1'), read('WEIGHTS_0', '<f')
    bones = doc['skins'][0]['joints']
    assert len(bones) == count and len(doc['images']) == 3, name
    assert set(joints[weights > .2]) == set(range(count)), name
    assert np.allclose(weights.sum(axis=1), 1) and weights.min() >= 0, name
    assert weights.shape == joints.shape and joints.max() < count, name
    names = {doc['nodes'][i]['name'] for i in bones}
    assert {'Skull', 'UpperNeck', 'Tail', 'HindLFoot', 'HindRFoot'} <= names, name
    if name=='amber':
        skull, jaw = [next(i for i in bones if doc['nodes'][i]['name']==key) for key in ('Skull','Jaw')]
        assert jaw in doc['nodes'][skull]['children']
        assert len(doc['nodes'][jaw]['extras']['seam'])>100
        assert len(weights)==doc['accessors'][attrs['POSITION']]['count']
    if count in (15,16,21) or name=="amber":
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

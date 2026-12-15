"""Audit the ten embedded dinosaur skeletons used in the Jeep tour (NumPy)."""
from pathlib import Path
import json
import struct
import numpy as np

folder = Path(__file__).parent / 'assets' / 'rigs'
models = dict.fromkeys(['crest', 'chick', 'runner', 'stripe'], 11)
models.update(frill=17, calf=17, amber=12, cinnamon=12, pepper=12, honey=12)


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
    print(f'{name} — {count} joints, {len(weights)} weighted vertices')


if __name__ == '__main__':
    for animal, expected in models.items():
        verify(animal, expected)

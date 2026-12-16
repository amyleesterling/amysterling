"""Rebind both reduced and full Therizinosaurus scans after flood_rig.py. Requires NumPy and SciPy."""
import json
from pathlib import Path
import struct
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

def smooth(x, a, b):
    f = np.clip((x-a)/(b-a), 0, 1)
    return f*f*(3-2*f)


def limbs(doc, data, kid):
    def read(i):
        item = doc['accessors'][i]
        view = doc['bufferViews'][item['bufferView']]
        dtype = np.dtype({5121:'<u1', 5123:'<u2', 5125:'<u4', 5126:'<f4'}[item['componentType']])
        columns = {'SCALAR':1, 'VEC3':3, 'VEC4':4, 'MAT4':16}[item['type']]
        start = view.get('byteOffset', 0)+item.get('byteOffset', 0)
        return np.ndarray((item['count'],columns), dtype, data, start,
                          strides=(view.get('byteStride',columns*dtype.itemsize), dtype.itemsize))

    skin = doc['skins'][0]
    names = [doc['nodes'][i]['name'] for i in skin['joints']]
    inv = read(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    prim = doc['meshes'][0]['primitives'][0]
    points, ids, weights = (read(prim['attributes'][key]) for key in ('POSITION','JOINTS_0','WEIGHTS_0'))
    # Weld UV seams only for the geodesic solve. Claws and chest feathers
    # that pass within a few millimetres must not share a joint influence.
    p, weld = np.unique(points.round(5), axis=0, return_inverse=True)
    weld = weld.reshape(-1)
    tri = weld[read(prim['indices']).reshape(-1,3)]
    edges = np.vstack((tri[:,:2],tri[:,1:],tri[:,[0,2]]))
    a,b = np.unique(np.sort(edges,axis=1),axis=0).T
    length = np.linalg.norm(p[a]-p[b],axis=1)
    surface = coo_matrix((length,(a,b)),shape=(len(p),len(p))).tocsr()
    def distance(mask):
        return dijkstra(surface,directed=False,indices=np.where(mask)[0],min_only=True)

    # The left wrist rests nearer the torso than the right. Keep the axes
    # from the Blender clip, but relocate the pivots on the actual scans.
    def pivot(i, parent, pos):
        inv[i,:3,3] = -inv[i,:3,:3] @ pos
        node = skin['joints'][i]
        delta = (inv[parent] @ [*pos,1])[:3].astype('f4')
        doc['nodes'][node]['translation'] = delta.tolist()
        for clip in doc['animations']:
            for c in clip['channels']:
                if c['target']['node']==node and c['target']['path']=='translation':
                    read(clip['samplers'][c['sampler']]['output'])[:] = delta

    result = np.zeros((len(points),len(names)))
    np.add.at(result, (np.arange(len(points))[:,None],ids), weights)
    for sign, side in [(-1,'L'),(1,'R')]:
        arm, elbow, wrist = (names.index(side+n) for n in ('Arm','Elbow','Hand'))
        if sign<0:
            shoulder, joint, palm = ([[-.127,.566,.217],[-.140,.458,.245],[-.128,.392,.342]]
                                     if kid else [[-.135,.581,.266],[-.159,.489,.310],[-.133,.410,.433]])
            pivot(arm,names.index('Pelvis'),shoulder)
            pivot(elbow,arm,joint)
            pivot(wrist,elbow,palm)
        else:
            joint,palm = np.linalg.inv(inv[[elbow,wrist]])[:,:3,3]
        x,y,z = (p*[sign,1,1]).T
        outer = (x>0)&(y<(.305 if kid else .32))&(z>(.256 if kid else .315))
        trunk = (x<.01)|(y>(.574 if kid else .612))|(z<(.127 if kid else .18))
        trunk |= (z<(.265 if kid else .36))&(x<(.07 if kid else .081))
        trunk |= (z<(.20 if kid else .25))&(y<.324)
        fingertip = distance(outer)
        body = distance(trunk)
        # On a connected surface the base of the arm can be reached
        # from both ends. A few detached feather vanes only reach one.
        ratio = np.divide(body, body+fingertip, out=np.zeros_like(body),
                          where=np.isfinite(body)&np.isfinite(fingertip))
        sleeve = smooth(ratio,.055,.53)
        sleeve[np.isfinite(fingertip)&~np.isfinite(body)] = 1
        reach = z-.72*(y-palm[1])-palm[2]
        palmWeight = smooth(reach,-.082,.010)
        mid = smooth(z-.86*(y-joint[1])-joint[2],-.086,.057)
        old = result[:,[arm,elbow,wrist]].sum(axis=1)
        sleeve = sleeve[weld]
        keep = (old>0)|(sleeve>0)
        result[:,[arm,elbow,wrist]] = 0
        free = result.sum(axis=1)
        result[keep&(free<1.e-6),0] = 1
        result[keep] *= ((1-sleeve[keep])/result[keep].sum(axis=1))[:,None]
        result[:,arm] = sleeve*(1-mid[weld])*(1-palmWeight[weld])
        result[:,elbow] = sleeve*mid[weld]*(1-palmWeight[weld])
        result[:,wrist] = sleeve*palmWeight[weld]
    ids[:] = np.argsort(-result,axis=1)[:,:4]
    weights[:] = np.take_along_axis(result,ids,1)
    weights[:] /= weights.sum(axis=1)[:,None]

def calibrate(path, dest):
    raw = path.read_bytes()
    length = struct.unpack_from('<I',raw,12)[0]
    doc = json.loads(raw[20:20+length])
    data = bytearray(raw[28+length:])
    limbs(doc,data,path.stem.endswith('kid'))
    payload = json.dumps(doc,separators=(',',':')).encode()
    payload += b' ' * (-len(payload)%4)
    header = struct.pack('<4sIII4s', b'glTF',2,28+len(payload)+len(data),len(payload),b'JSON')
    dest.write_bytes(header+payload+struct.pack('<I4s',len(data),b'BIN\0')+data)

if __name__ == '__main__':
    for folder in ['rigs','mobile']:
        for name in ('theri.glb','therikid.glb'):
            path = Path(__file__).parent/'assets'/folder/name
            calibrate(path,path)

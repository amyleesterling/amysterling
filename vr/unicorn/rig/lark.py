"""Refit the original Lark as a wingless unicorn. Requires NumPy, SciPy and Pillow.

From vr/unicorn, export the earlier folded-wing sculpt, then run
    git show 0835e3131f:vr/unicorn/assets/lark.glb > /tmp/folded.glb
    python3 rig/lark.py /tmp/folded.glb assets/lark.glb
The input mesh has four welded areas, including one behind the hanging mane.
Cut only those contacts, keep the barrel, and sew matching patches into
the existing skin. The face, feet, 28 joints and both animation clips stay.
"""
from collections import Counter
import io, json, struct, sys, runpy
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.sparse import csr_matrix, csgraph
from scipy.spatial import Delaunay
from scipy.ndimage import map_coordinates


def read(path):
    raw = Path(path).read_bytes()
    size = struct.unpack_from('<I', raw, 12)[0]
    g = json.loads(raw[20:20+size])
    b = raw[28+size:]
    def array(k):
        a = g['accessors'][k]
        view = g['bufferViews'][a['bufferView']]
        dt = np.dtype({5126:'<f4', 5123:'<u2', 5121:'u1'}[a['componentType']])
        n = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        return np.ndarray((a['count'],n),dt,b,view['byteOffset']+a.get('byteOffset',0),
                          strides=(view.get('byteStride',dt.itemsize*n),dt.itemsize)).copy()
    arrays = [array(i) for i in range(6)]
    arrays[3] = arrays[3].reshape(-1,3).astype(int)
    return g, b, *arrays


def edges(faces):
    return np.stack([faces.ravel(),np.roll(faces,-1,axis=1).ravel()],axis=1)


def boundary(faces):
    pairs = Counter(map(tuple,edges(faces)))
    return [(a,b) for a,b in pairs if (b,a) not in pairs]


def loops(borders):
    tail = dict(borders)
    assert len(tail) == len(borders)
    out = []
    while tail:
        k = min(tail)
        path = []
        while k in tail:
            path.append(k)
            k = tail.pop(k)
        assert k == path[0]
        out.append(np.array(path))
    return sorted(out,key=len,reverse=True)


def surgery(p,f):
    x,y,z = p.T
    r = abs(x)
    # Use the gap underneath the long primaries as the cut line.
    # At the shoulder, the mane obscures the left joint and requires a
    # separate rising cut to protect the coloured strands.
    rx = .118+np.clip((-.185-z)*.25,-.021,0.)
    hip = (z>-.233)&(z<-.115)&(r>.041)&(y>.581)&(np.hypot(x/rx,(y-.526)/.123)>.97)
    right = (x>.066)&(z>.084)&(z<.179)&(y>.512)&(y<.665)&(x+.32*(y-.536)>.093)
    left = (z>.038)&(z<.125)&(x<-.057)&(y>.501)&(y<.641+np.clip(.12-z,0,.038)*.6)&(-x+.25*(y-.53)>.084)
    cut = hip|right|left
    links = edges(f)
    def label(mask):
        m = links[~mask[links].any(1)]
        graph = csr_matrix((np.ones(len(m)),(m[:,0],m[:,1])),shape=(len(p),)*2)
        return csgraph.connected_components(graph,directed=False)[1]

    clusters = label(cut)
    feather = (abs(z+.061)<.015)&(r>.119)&(y>.51)&(y<.628) | (z<-.265)&(z>-.32)&(r>.039)&(y>.624)
    cut |= np.isin(clusters,np.unique(clusters[feather]))
    keep = ~cut[f].any(1)
    # Discard small chips disconnected at the wing tips. Open up pinched
    # borders so every vertex has exactly one predecessor and successor.
    for _ in range(3):
        missing = ~np.bincount(f[keep].ravel(),minlength=len(p)).astype(bool)
        labels = label(missing)
        chips = (z<.212)&(z>-.39)&(y>.42)&(y<.697)&(r>.021)&(r<.17)&(np.bincount(labels)[labels]<400)
        keep &= ~chips[f].any(1)
        rim = boundary(f[keep])
        degree = np.bincount(np.array(rim)[:,0],minlength=len(p))
        if degree.max() == 1:
            break
        keep &= ~(degree[f]>1).any(1)
    paths = loops(rim)
    assert len(paths) == 4 and keep.sum() > 51000
    return keep, paths


def unit(x):
    return x/np.maximum(1e-10,np.linalg.norm(x,axis=-1,keepdims=True))


def cap(path, rim):
    # Parameterize the boundary by approximate arclength. Triangulate a
    # disc with the same number of boundary edges. Harmonic interpolation
    # transfers the skin weights and the colours through the whole patch.
    n = len(path)
    length = np.linalg.norm(np.roll(rim,-1,axis=0)-rim,axis=1)**.76
    theta = 2*np.pi*np.r_[0,np.cumsum(length[:-1])]/length.sum()
    outline = np.stack([np.cos(theta),np.sin(theta)],axis=1)
    steps = 11 if n>40 else 7
    mesh = [outline]
    for k in range(steps-1,-1,-1):
        angle = np.arange(max(1,6*k))*2*np.pi/max(1,6*k)+k*.215
        mesh.append(k/steps*np.stack([np.cos(angle),np.sin(angle)],axis=1))
    disk = np.concatenate(mesh)
    faces = Delaunay(disk).simplices[:,::-1]
    e = edges(faces)
    adj = np.zeros((len(disk),len(disk)))
    adj[e[:,0],e[:,1]] = 1/np.maximum(.0001,np.linalg.norm(disk[e[:,0]]-disk[e[:,1]],axis=1))**1.42
    adj = np.maximum(adj,adj.T)
    adj /= adj.sum(1,keepdims=True)
    influence = np.linalg.solve(np.eye(len(disk)-n)-adj[n:,n:],adj[n:,:n])
    xyz = influence@rim
    bulge = 1-(disk[n:]**2).sum(1)
    if rim[:,2].mean() < 0:
        sign = np.sign(rim[:,0].mean())
        xyz += bulge[:,None]*np.array([.013*sign,.013,0])
    elif rim[:,0].mean() > 0:
        xyz[:,0] += bulge*.005
    else:
        xyz += bulge[:,None]*np.array([-.006,0,-.012])
    return disk,faces,np.vstack([np.eye(n),influence]),xyz


def soften(p,faces,points,new):
    # Round the seam with a short, volume-preserving Taubin pass. The
    # surrounding rings stay pinned so the mane and legs keep their shape.
    e = edges(faces)
    a = csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(p),)*2)
    a = a.multiply(1/np.maximum(1,a.sum(axis=1))).tocsr()
    blend = np.zeros(len(p))
    blend[points] = 1
    blend[new:] = 1
    for k in range(3):
        blend = np.maximum(blend,(a@blend>0)*(.65-.24*k))
    for _ in range(11):
        for coeff in [.51,-.435]:
            p += coeff*blend[:,None]*(a@p-p)
    # Tuck the two sharp corners of the hidden shoulder seam under the mane.
    handle = np.linalg.norm(p-[-.137,.602,.132],axis=1)
    push = np.clip((.035-handle)/.017,0,1)[:,None]*blend[:,None]
    for _ in range(4):
        p += .58*push*(a@p-p)
    idx = p[faces]
    fn = unit(np.cross(idx[:,1]-idx[:,0],idx[:,2]-idx[:,0]))
    norm = np.zeros_like(p)
    for i in range(3):
        v1 = unit(idx[:,(i+1)%3]-idx[:,i])
        v2 = unit(idx[:,(i+2)%3]-idx[:,i])
        angle = np.arccos(np.clip(np.sum(v1*v2,1),-1,1))
        np.add.at(norm,faces[:,i],angle[:,None]*fn)
    return p,unit(norm),np.minimum(1,blend*2.7)

def channel(nodes,uv):
    return np.stack([map_coordinates(m,[uv[:,1]*nodes.shape[0]-.5,uv[:,0]*nodes.shape[1]-.5],
                                      order=1,mode='nearest') for m in np.moveaxis(nodes,2,0)],axis=1)


def texture(blocks,idx,width,panels,source):
    raw = np.array(Image.open(io.BytesIO(blocks[idx]))).astype(float)
    height,w = raw.shape[:2]
    if idx == 1:
        # The old texture bakes a pink tail reflection beneath one root.
        # Match the exposed area to the unshadowed hair on the opposite hip.
        raster = runpy.run_path(str(Path(__file__).with_name('pegasus-coats.py')))['raster']
        xyz = raster(*source,height)
        mask = (xyz[:,:,0]>.006)&(xyz[:,:,0]<.145)&(xyz[:,:,1]>.531)&(xyz[:,:,2]<-.112)&(xyz[:,:,2]>-.304)
        rgb = raw[mask]
        pink = np.clip((rgb[:,0]-rgb[:,1]-44)/14,0,1)
        value = .41*np.clip(rgb[:,2]-139,-21,18)
        rgb[:] += (np.array([224,185,140])+value[:,None]-rgb)*pink[:,None]
        raw[mask] = rgb
    side = int(height*width)
    pad = np.empty((height,side,3))
    rng = np.random.default_rng(118507)
    for k,(disk,uv,blend) in enumerate(panels):
        strip = pad[k*height//4:(k+1)*height//4]
        dy,dx = np.mgrid[0:len(strip),0:side]
        xy = np.stack([((dx+.5)/side-.5)/.44,((dy+.5)/len(strip)-.5)/.364],axis=-1)
        dist = np.linalg.norm(xy,axis=2)
        xy /= np.maximum(1,dist/.926)[:,:,None]
        if idx == 0:
            strip[:] = [128,127,255]
            strip[:,:,:2] += rng.normal(0,1.1,(len(strip),side,2))
        else:
            # Edge colours from the adjacent texels, plus fine, directional
            # fibres on the flank. Leave the original texture at native size.
            tri = Delaunay(disk)
            simp = tri.find_simplex(xy)
            assert simp.min() >= 0
            t = tri.transform[simp]
            bary = t[:,:,:2]@(xy-t[:,:,2])[...,None]
            coef = np.concatenate((bary,1-bary.sum(axis=2,keepdims=True)),axis=2)
            sample = channel(raw,uv)
            if idx == 1:
                base = np.median(sample,axis=0)
                sample = np.clip(sample,base-[12,13,14],base+[15,14,14]) if k else sample
            else:
                sample[:] = np.median(sample,axis=0)
            strip[:] = np.sum((blend@sample)[tri.simplices[simp]]*coef,axis=2)
            if idx == 1:
                fibres = np.sin(.67*dx+1.5*dy+.00091*dx*dx)
                strip += (1.27*fibres+rng.normal(0,1.85,dist.shape))[:,:,None]
    encoded = io.BytesIO()
    atlas = np.clip(np.concatenate([raw,pad],axis=1),0,255).astype('uint8')
    Image.fromarray(atlas).save(encoded,'WEBP',quality=95 if idx==1 else 91,method=6)
    blocks[idx] = encoded.getvalue()


def pack(g,b,arrays,panels,source,output):
    blocks = []
    for v in g['bufferViews']:
        start = v['byteOffset']
        blocks.append(b[start:start+v['byteLength']])
    for i in range(3):
        texture(blocks,i,1/6,panels,source)
    pos,norm,uv,faces,joints,weights = arrays
    g['accessors'][0].update(min=pos.min(0).tolist(),max=pos.max(0).tolist())
    for a,data in zip(g['accessors'],arrays):
        a['count'] = len(data)
    blocks[3] = np.hstack((pos,norm,uv)).astype('<f4').tobytes()
    blocks[4] = faces.astype('<u2').tobytes()
    blocks[5] = joints.astype('u1').tobytes()
    blocks[6] = weights.astype('u1').tobytes()
    body = bytearray()
    for blob,view in zip(blocks,g['bufferViews']):
        view.update(byteOffset=len(body),byteLength=len(blob))
        body.extend(blob)
        body.extend(bytes(-len(blob)%4))
    g['asset']['generator'] = 'Cloudberry Vale / Ribbon Isles'
    g['buffers'][0]['byteLength'] = len(body)
    h = json.dumps(g,separators=(',',':')).encode()
    h += b' '*(-len(h)%4)
    output.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(body),len(h),b'JSON')
                       +h+struct.pack('<I4s',len(body),b'BIN\0')+body)


def build(source,out):
    g,b,p,n,uv,f,j,w = read(source)
    assert p.shape == (49164,3) and f.shape == (58000,3)
    base,index = np.unique(p,axis=0,return_inverse=True)
    index = index.ravel()
    keep,rims = surgery(base,index[f])
    # Original index and UV seams are kept for all untouched triangles.
    old,ids = np.unique(f[keep].ravel(),return_inverse=True)
    ref = np.zeros(len(base),dtype=int)
    ref[index[old]] = old
    pos = [base.astype(float)]
    links = [index[old]]
    faces = [ids.reshape(-1,3)]
    joints,weights = [j[old]],[w[old]]
    tex = [uv[old]*[6/7,1]]
    panels = []
    for i,path in enumerate(rims):
        disk,tris,blend,interior = cap(path,base[path])
        start = sum(map(len,pos))
        faces.append(tris+sum(map(len,links)))
        links.append(np.r_[path,np.arange(start,start+len(interior))])
        pos.append(interior)
        # Duplicate the edge in UV space only. The new side has exactly
        # the same position, normal and four joint influences as its twin.
        oldids = ref[path]
        panels.append((disk,uv[oldids],blend))
        tex.append((disk*[.44,.364]+[6.5,.5+i])/[7,4])
        influences = np.zeros((len(path),28))
        np.add.at(influences,(np.arange(len(path))[:,None],j[oldids]),w[oldids])
        field = blend[len(path):]@influences
        order = np.argsort(-field,axis=1)[:,:4]
        skin = np.take_along_axis(field,order,axis=1)
        quant = np.rint(255*skin/skin.sum(1,keepdims=True)).astype(int)
        quant[:,0] += 255-quant.sum(1)
        joints.append(np.vstack([j[oldids],order]))
        weights.append(np.vstack([w[oldids],quant]))
    links = np.concatenate(links)
    faces = np.vstack(faces)
    raw = links[faces]
    assert not boundary(raw)
    points,norms,amount = soften(np.vstack(pos),raw,np.concatenate(rims),len(base))
    normals = norms[links].copy()
    t = amount[links[:len(old)],None]
    normals[:len(old)] = unit(n[old]*(1-t)+normals[:len(old)]*t)
    weights = np.vstack(weights)
    assert np.all(weights.sum(1) == 255)
    assert len(links)<65535 and np.all(np.isfinite(points))
    pack(g,b,[points[links].astype('f'),normals,np.vstack(tex),faces.ravel(),np.vstack(joints),weights],panels,(uv,p,f),out)
    print(len(faces),'triangles,',len(links),'vertices,',sum(map(len,rims)),'welds')


if __name__ == '__main__':
    build(*map(Path,sys.argv[1:3]))

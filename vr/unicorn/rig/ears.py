"""Rebuild the ears on the first Sugarplum rig. Input is the post-eyes GLB."""
import json,struct,sys
import numpy as np
from scipy.sparse import coo_matrix,csgraph

raw=open(sys.argv[1],'rb').read()
n=struct.unpack_from('<I',raw,12)[0]
j=json.loads(raw[20:20+n])
data=raw[28+n:]
views=j['bufferViews']
prim=j['meshes'][0]['primitives'][0]
attr=prim['attributes']
assert 'COLOR_0' not in attr

def read(i):
    a=j['accessors'][i]
    v=views[a['bufferView']]
    k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    dtype={5121:'B',5123:'<u2',5126:'<f4'}[a['componentType']]
    w=np.dtype(dtype).itemsize
    return np.ndarray((a['count'],k),dtype,data,v.get('byteOffset',0)+a.get('byteOffset',0),
                      strides=(v.get('byteStride',k*w),w)).copy()

p,norm,uv,joints,weights=[read(attr[k]) for k in ('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')]
faces=read(prim['indices']).reshape(-1,3)
assert len(p)==45352 and j['nodes'][j['skins'][0]['joints'][4]]['name']=='Poll'
# The left ear shares vertices with the mane. Measure distance on the
# welded surface to tuck the old tips inside the head and under the curls.
v,ix=np.unique(p.round(6),axis=0,return_inverse=True)
tr=ix.reshape(-1)[faces]
r,c=tr.flatten(),np.roll(tr,1,axis=1).flatten()
g=coo_matrix((np.ones(len(r)),(r,c)),shape=(len(v),len(v))).tocsr()
r,c=(g+g.T).nonzero()
graph=coo_matrix((np.linalg.norm(v[r]-v[c],axis=1),(r,c)),shape=g.shape).tocsr()
def smooth(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)
for side,tip in [(-1,[-.196,.728,.202]),(1,[.194,.713,.181])]:
    d=csgraph.dijkstra(graph,indices=np.linalg.norm(v-tip,axis=1).argmin())[ix.reshape(-1)]
    # Fill the attachment with a harmonic patch. Preserve boundary vertices
    # exactly so the UV seams stay closed when the head turns.
    from scipy.sparse.linalg import spsolve
    welded=ix.reshape(-1)
    mask=np.zeros(len(v),bool)
    mask[welded[d<(.123 if side==1 else .113)]]=True
    lap=csgraph.laplacian(graph.sign())
    fill=spsolve(lap.tocsr()[mask][:,mask].tocsc(),-lap.tocsr()[mask][:,~mask]@v[~mask])
    v[mask]=fill
    p[:]=v[welded]
    normals=np.zeros_like(v)
    a,b,c=v[tr].transpose(1,0,2)
    for k in range(3):
        np.add.at(normals,tr[:,k],np.cross(b-a,c-a))
    norms=normals/np.maximum(1e-10,np.linalg.norm(normals,axis=1,keepdims=True))
    norm[mask[welded]]=norms[welded[mask[welded]]]
    if side==-1:
        blue=smooth((.115-d)/.038)*smooth((-p[:,0]-.088)/.033)
        # Continue the sky blue lock across the former attachment.
    else:
        uv[d<.123]=[.809721,.233514]+p[d<.123,:2]*.001
# Parametric pinnae with rolled rims, recessed bowls and soft tips.
verts=[]; colors=[]; triangles=[]
rings,sides=26,32
for side in [-1,1]:
    start=len(verts)
    for i,t in enumerate(np.linspace(0,1,rings+1)):
        shape=np.sin(np.pi*t)**.64*(1.26-.56*t)
        for k,angle in enumerate(np.arange(sides)*2*np.pi/sides):
            front=np.cos(angle)
            localX=(.001+.029*shape)*np.sin(angle)
            localZ=(.001+.018*shape)*front-.022*shape*max(0,front)**4
            tilt=side*.24
            verts.append([side*(.073+.028*t)+localX*np.cos(tilt)+localZ*np.sin(tilt),
                          .813+.146*t,.197+.035*t+localZ*np.cos(tilt)-localX*np.sin(tilt)])
            rose=smooth((front-.38)/.51)*smooth((t-.06)/.2)*smooth((.96-t)/.19)
            colors.append([255,255-159*rose,255-113*rose,255])
            if i<rings:
                a=start+i*sides+k
                b=start+i*sides+(k+1)%sides
                triangles.extend([[a,b,b+sides],[a,b+sides,a+sides]])
    top=start+rings*sides
    for k in range(1,sides-1):
        triangles.extend([[start,start+k+1,start+k],[top,top+k,top+k+1]])
verts=np.asarray(verts,dtype='f')
triangles=np.asarray(triangles)
normal=np.zeros_like(verts)
a,b,c=verts[triangles].transpose(1,0,2)
for k in range(3):
    np.add.at(normal,triangles[:,k],np.cross(b-a,c-a))
normal/=np.maximum(1e-10,np.linalg.norm(normal,axis=1,keepdims=True))
N=len(verts)
coat=uv[np.linalg.norm(p-[.005,.786,.283],axis=1).argmin()]
color=np.vstack([np.full((len(p),4),255),colors]).astype('B')
color[:len(p),:3]=(255-blue[:,None]*[130,50,0]).astype("B")
mesh=np.hstack([np.vstack([p,verts]),np.vstack([norm,normal]),np.vstack([uv,coat+verts[:,:2]*.001])]).astype('<f4')
parts=[data[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for v in views]
def replace(i,arr):
    a=j['accessors'][i];a['count']=len(arr)
    parts[a['bufferView']]=arr.tobytes()
for key in ['POSITION','NORMAL','TEXCOORD_0']:
    replace(attr[key],mesh)
pos=j['accessors'][attr['POSITION']]
pos.update(min=mesh[:,:3].min(0).tolist(),max=mesh[:,:3].max(0).tolist())
replace(prim['indices'],np.vstack([faces,triangles+len(p)]).astype('<u2').flatten())
replace(attr['JOINTS_0'],np.vstack([joints,np.tile([4,0,0,0],(N,1))]).astype('B'))
replace(attr['WEIGHTS_0'],np.vstack([weights,np.tile([255,0,0,0],(N,1))]).astype('B'))
attr['COLOR_0']=len(j['accessors'])
j['accessors'].append(dict(bufferView=len(views),count=len(color),componentType=5121,type='VEC4',normalized=True))
views.append(dict(buffer=0,target=34962))
parts.append(color.tobytes())
buf=bytearray()
for view,part in zip(views,parts):
    view.update(byteOffset=len(buf),byteLength=len(part))
    buf.extend(part)
    buf.extend(bytes(-len(buf)%4))
j['buffers'][0]['byteLength']=len(buf)
meta=json.dumps(j,separators=(',',':')).encode()
meta+=b' '*(-len(meta)%4)
open(sys.argv[2],'wb').write(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(buf),len(meta),b'JSON')+meta+struct.pack('<I4s',len(buf),b'BIN\0')+buf)

"""Bake new UV charts for the seam-heavy standalone models after standalone.mjs.
Usage: python mobile_uv.py assets assets/mobile chick honey ...
Requires numpy, scipy, Pillow, libigl and xatlas. Reuses bind positions, indices,
weights, lip channels, bone transforms and animation data from the simplified
model. Transfers all three skin maps from the full resolution rig. Work once
offline, with no extra shaders or geometry decoders needed on the headset.
"""
import io, json, struct, sys, time
from pathlib import Path
import igl, xatlas
import numpy as np
from scipy import ndimage
from PIL import Image

types={5126:'<f4',5125:'<u4',5123:'<u2',5121:'<u1'}
width={'VEC4':4,'VEC3':3,'VEC2':2,'SCALAR':1}
class Model:
    def __init__(self,path):
        self.path=path
        data=path.read_bytes()
        size=struct.unpack_from('<I',data,12)[0]
        self.doc=d=json.loads(data[20:20+size])
        raw=data[28+size:]
        self.blobs=[raw[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for v in d['bufferViews']]
        p=self.prim=d['meshes'][0]['primitives'][0]
        self.attr=p['attributes']
        self.f=self.data(p['indices']).reshape(-1,3)
        self.p=self.data(self.attr['POSITION'])
        self.uv=self.data(self.attr['TEXCOORD_0'])
        self.n=self.data(self.attr['NORMAL'])
        material=d['materials'][p['material']]
        pbr=material['pbrMetallicRoughness']
        def source(t):
            a=d['textures'][t['index']]
            return a['source'] if 'source' in a else a['extensions']['EXT_texture_webp']['source']
        self.targets=[d['images'][source(t)] for t in [pbr['baseColorTexture'],material['normalTexture'],pbr['metallicRoughnessTexture']]]
    def data(self,idx):
        a=self.doc['accessors'][idx]
        view=a['bufferView']
        stride=self.doc['bufferViews'][view].get('byteStride')
        w=width[a['type']]
        dtype=np.dtype(types[a['componentType']])
        return np.ndarray((a['count'],w),dtype,buffer=self.blobs[view],offset=a.get('byteOffset',0),strides=(stride or w*dtype.itemsize,dtype.itemsize))
    def update(self,idx,data):
        a=self.doc['accessors'][idx]
        v=a['bufferView']
        assert not a.get('byteOffset',0) and 'byteStride' not in self.doc['bufferViews'][v]
        assert sum(x.get('bufferView')==v for x in self.doc['accessors'])==1
        a['count']=len(data)
        if 'min' in a:
            a['min']=data.min(0).tolist();a['max']=data.max(0).tolist()
        self.blobs[v]=data.astype(types[a['componentType']],copy=False).tobytes()
    def save(self,dest):
        buf=bytearray()
        for b,view in zip(self.blobs,self.doc['bufferViews']):
            view['byteOffset']=len(buf)
            view['byteLength']=len(b)
            buf+=b;buf+=b'\0'*(-len(buf)%4)
        self.doc['buffers'][0]['byteLength']=len(buf)
        meta=json.dumps(self.doc,separators=(',',':')).encode('utf-8')
        meta+=b' '*(-len(meta)%4)
        dest.write_bytes(struct.pack('<4s4I',b'glTF',2,len(meta)+len(buf)+28,len(meta),0x4e4f534a)+meta+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
def normal(v):
    return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1.e-15)
def tangents(p,u,f):
    a,b,c=p[f].transpose(1,0,2)
    x,y,z=u[f].transpose(1,0,2)
    da,db=y-x,z-x
    det=da[:,0]*db[:,1]-da[:,1]*db[:,0]
    sign=np.where(det<0,-1.,1.)[:,None]
    return normal((db[:,1:2]*(b-a)-da[:,1:2]*(c-a))*sign),sign
def frame(tan,sign,n):
    b=normal(np.cross(n,tan))
    return np.stack([np.cross(b,n),b*sign,n],1)
def raster(uv,f,res):
    # Vector rasterizer. Evaluate barycentric coordinates at texel centers.
    a,b,c=(uv[f]*res-.5).transpose(1,0,2)
    lo=np.ceil(np.minimum(np.minimum(a,b),c)).astype(int).clip(0,res-1)
    hi=np.floor(np.maximum(np.maximum(a,b),c)).astype(int).clip(0,res-1)
    wh=hi-lo+1
    n=np.prod(wh,axis=1)
    tri=np.repeat(np.arange(len(f)),n)
    offset=np.arange(len(tri))-(np.cumsum(n)-n)[tri]
    x=lo[tri,0]+offset%wh[tri,0]
    y=lo[tri,1]+offset//wh[tri,0]
    u,v=b-a,c-a
    cross=lambda m,l:m[:,0]*l[:,1]-m[:,1]*l[:,0]
    det=cross(u,v)[tri]
    q=np.column_stack([x,y])-a[tri]
    with np.errstate(divide='ignore',invalid='ignore'):
        r=cross(q,v[tri])/det
        s=cross(u[tri],q)/det
    keep=(r>=0)&(s>=0)&(r+s<=1)
    return y[keep],x[keep],tri[keep],np.column_stack([1.-r-s,r,s])[keep]
def sample(image,uv):
    px=uv*np.array(image.size)-.5
    ij=np.array([px[:,1],px[:,0]])
    return np.stack([ndimage.map_coordinates(q,ij,order=1,mode='nearest') for q in np.asarray(image.convert('RGB'),np.float32).transpose(2,0,1)],1)
def interp(v,bary):
    return np.einsum('bik,bi->bk',v,bary)
def unwrap(model,res):
    # Weld coincident UV-only splits while keeping independent skin weights.
    cols=[model.data(i) for key,i in model.attr.items() if key!='TEXCOORD_0']
    _,ids,reindex=np.unique(np.hstack(cols),axis=0,return_index=True,return_inverse=True)
    atlas=xatlas.Atlas()
    atlas.add_mesh(model.p[ids],reindex.reshape(-1)[model.f].astype('uint32'),model.n[ids])
    pack=xatlas.PackOptions()
    pack.padding=4;pack.resolution=res
    atlas.generate(pack_options=pack)
    mapping,f,uv=atlas[0]
    assert np.allclose(model.p[ids[mapping]][f],model.p[model.f]) and len(uv)<65535
    return ids[mapping],f,uv
def bake(base,name,folder):
    t=time.monotonic()
    rig=base/'rigs'/(name+'.glb')
    hi=Model(rig if rig.is_file() else base/(name+'.glb'))
    lo=Model(base/'mobile'/(name+'.glb'))
    res=1024 if len(lo.f)>10000 else 768
    print(name,'repacking',len(lo.f),'triangles',len(lo.p),'vertices',flush=True)
    ids,f,uv=unwrap(lo,res)
    print(name,'new vertices',len(ids),flush=True)
    # Sample the nearest full-detail surface and reconstruct the tangent
    # basis on both meshes. A raw normal-map copy would rotate the light.
    p=lo.p[ids];n=lo.n[ids]
    y,x,tri,bary=raster(uv,f,res)
    points=interp(p[f[tri]],bary)
    _,j,q=igl.point_mesh_squared_distance(points,hi.p.astype(float),hi.f.astype('int64'))
    ss=hi.f[j]
    a,b,c=hi.p[ss].astype(float).transpose(1,0,2)
    weights=igl.barycentric_coordinates(q,a,b,c)
    weights[~np.isfinite(weights).all(axis=1)]=[1.,0.,0.]
    look=interp(hi.uv[ss],weights)
    missing=np.ones((res,res),bool)
    missing[y,x]=False
    fill=ndimage.distance_transform_edt(missing,return_distances=False,return_indices=True)
    for k,target in enumerate(lo.targets):
        img=Image.open(io.BytesIO(hi.blobs[hi.targets[k]['bufferView']]))
        values=sample(img,look)
        if k==1:
            ta,sa=tangents(hi.p,hi.uv,hi.f);tb,sb=tangents(p,uv,f)
            frame_a=frame(ta[j],sa[j],normal(interp(hi.n[ss],weights)))
            frame_b=frame(tb[tri],sb[tri],normal(interp(n[f[tri]],bary)))
            obj=interp(frame_a,values/127.5-1)
            ns=np.einsum('bij,bj->bi',frame_b,obj)
            ns[:,2]=np.maximum(ns[:,2],.22)
            values=127.5*(normal(ns)+1)
            del frame_a,frame_b,ns,obj
        out=np.zeros((res,res,3),np.uint8)
        out[y,x]=np.clip(values+.5,0,255).astype(np.uint8)
        im=Image.fromarray(out[tuple(fill)])
        if k:im=im.resize((512,512),Image.Resampling.LANCZOS)
        buf=io.BytesIO()
        if target['mimeType']=='image/webp':
            im.save(buf,format='WEBP',quality=92)
        else:
            im.save(buf,format='JPEG',quality=90,subsampling=0)
            target['mimeType']='image/jpeg'
        lo.blobs[target['bufferView']]=buf.getvalue()
    attr=[lo.doc['accessors'][idx] for idx in lo.attr.values()]
    if len({a['bufferView'] for a in attr})==1:
        v=attr[0]['bufferView']
        stride=lo.doc['bufferViews'][v]['byteStride']
        buf=np.frombuffer(lo.blobs[v],np.uint8).reshape(-1,stride)[ids].copy()
        for a in attr:a['count']=len(ids)
        tex=lo.doc['accessors'][lo.attr['TEXCOORD_0']]
        k=tex.get('byteOffset',0)
        buf[:,k:k+8]=np.ascontiguousarray(uv,dtype='<f4').view('uint8')
        lo.blobs[v]=buf.tobytes()
    else:
        for key,idx in lo.attr.items():
            lo.update(idx,uv if key=='TEXCOORD_0' else lo.data(idx)[ids])
    lo.update(lo.prim['indices'],f.reshape(-1,1))
    lo.save(folder/lo.path.name)
    print('Baked',name,round(time.monotonic()-t,2),'seconds',flush=True)
if __name__=='__main__':
    root=Path(sys.argv[1])
    output=Path(sys.argv[2])
    output.mkdir(exist_ok=True,parents=True)
    for key in sys.argv[3:]:bake(root,key,output)

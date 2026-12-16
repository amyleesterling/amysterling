"""Refit both posed Microraptors for the rock-to-branch flight.

Run with the pre-flight assets/{rigs,mobile} as source, on Python 3 with
NumPy and SciPy. Preserve topology, UVs and embedded surface materials.
The two source scans are banked, with different twists in the wings and
feet. Separate the limbs geodesically on a welded copy, then fit an upright
rest pose using successive local rotations and a sparse Poisson solve.
"""
import json,struct,sys
from pathlib import Path
import numpy as np
from scipy import sparse
from scipy.spatial.transform import Rotation

def unit(x):
    return x / np.maximum(np.linalg.norm(x,axis=-1,keepdims=True),1e-10)

def ease(x,lo,hi):
    x=np.clip((x-lo)/(hi-lo),0,1)
    return x*x*(3-2*x)

def load(path):
    src=path.read_bytes()
    end=20+struct.unpack_from('<I',src,12)[0]
    g=json.loads(src[20:end])
    def array(idx):
        a=g['accessors'][idx]
        v=g['bufferViews'][a['bufferView']]
        dt=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']])
        w={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
        return np.ndarray((a['count'],w),dt,src,end+8+v.get('byteOffset',0)+a.get('byteOffset',0),
                          (v.get('byteStride',dt.itemsize*w),dt.itemsize))
    m=g['meshes'][0]['primitives'][0]
    p=array(m['attributes']['POSITION'])
    f=array(m['indices']).reshape((-1,3))
    uv=array(m['attributes']['TEXCOORD_0'])
    images=[]
    for img in g['images']:
        v=g['bufferViews'][img['bufferView']]
        i=end+8+v.get('byteOffset',0)
        images.append(src[i:i+v['byteLength']])
    return p,f,uv,images,g

def graph(p,f):
    q,ix=np.unique(np.round(p,6),axis=0,return_inverse=True)
    ix=ix.ravel()
    a,b=ix[f.ravel()],ix[f[:,[1,2,0]].ravel()]
    edges=sparse.coo_matrix((np.ones(len(a)),(a,b)),(len(q),len(q))).tocsr()
    edges=edges+edges.T
    edges.setdiag(0)
    edges.eliminate_zeros()
    edges.data[:]=1
    return q.astype(float),ix,edges

def components(W,mask):
    use=np.flatnonzero(mask)
    _,idx=sparse.csgraph.connected_components(W[use][:,use],directed=False)
    return [use[idx==i] for i in np.argsort(-np.bincount(idx)) if np.sum(idx==i)>15]

def weights(q,W):
    origin=[0,.59,.04]
    r=np.linalg.norm(q-origin,axis=1)
    ids=np.full(len(q),-1)
    # Distal anatomy, where all seven islands have separated. The forewing
    # tips overlap the tail in top view, so simple X thresholds tear it.
    for region in components(W,r>.335):
        x,y,z=np.mean(q[region],axis=0)
        label=(4 if x<0 else 5) if y<.39 else 1 if x>.36 and z<.06 else 2 if x<-.36 else 3 if x>.36 else 6
        ids[region]=label
    ids[(r<.151)|((np.abs(q[:,0])<.083)&(r<.205))]=0
    # Bias the seam toward the underside of each shoulder.
    ids[(np.abs(q[:,0])<.12)&(q[:,1]>.42)&(q[:,1]<.69)&(np.abs(q[:,2]-.037)<.117)]=0
    ids[(q[:,2]>.26)&(q[:,1]>.5)&(q[:,0]<.04)&(q[:,0]>-.215)]=6
    assert set(range(7)).issubset(ids)
    bc=np.eye(7)[np.maximum(0,ids)]
    bc[ids<0]=0
    return diffuse(W,ids>=0,bc)

def diffuse(W,known,bc):
    w=bc.copy()
    u=~known
    L=sparse.diags(W.sum(axis=1).A.ravel())-W
    w[u]=sparse.linalg.spsolve(L[u][:,u].tocsc(),(W@w)[u])
    return w/np.maximum(w.sum(axis=1,keepdims=True),1.e-12)

def arap(X,graph,target,weight):
    # Local/global iterations. Keep the areas where the feathers meet the
    # chest deformable but penalize tangential stretch along the shafts.
    i,j=graph.nonzero()
    edge=X[i]-X[j]
    w=np.clip(.022/np.maximum(.001,np.linalg.norm(edge,axis=1)),.25,5)
    E=sparse.coo_matrix((w,(i,j)),shape=graph.shape).tocsr()
    L=sparse.diags(E.sum(axis=1).A.ravel()+weight)-E
    rows=sparse.coo_matrix((w,(i,np.arange(len(i)))),shape=(len(X),len(i))).tocsr()
    solve=sparse.linalg.splu(L.tocsc()).solve
    Y=target.copy()
    for step in range(14):
        cov=rows@((Y[i]-Y[j])[:,:,None]*edge[:,None,:]).reshape(-1,9)
        U,_,V=np.linalg.svd(cov.reshape(-1,3,3))
        U[np.linalg.det(U@V)<0,:,-1]*=-1
        R=U@V
        Y=solve(rows@np.einsum('nij,nj->ni',.5*(R[i]+R[j]),edge)+target*weight[:,None])
    return Y,R

def pose(q,W,part,kid):
    roll=lambda a:Rotation.from_euler("y",a).as_matrix()
    sign=np.sign(q[:,0])
    right,up,front=np.eye(3)
    # Orient each wing according to its own shaft and chord, preserving
    # the different sizes and subtle curvature of the two age classes.
    origin=np.array([0,.59,.04])
    target=np.zeros_like(q)
    strength=np.zeros(len(q))
    def setpart(k,P,gain):
        factor=part[:,k]
        target[:]+=P*factor[:,None]
        strength[:]+=gain*factor**6
    setpart(0,(q-origin)@roll(.48).T+[0,.59,.045],.49)
    for k,side in [(2,-1),(3,1)]:
        ring=q[(part[:,k]>.99)&(abs(q[:,0])>.33)]
        _,_,axes=np.linalg.svd(ring-ring.mean(axis=0),full_matrices=False)
        d=axes[0]*np.sign(axes[0,0])
        chord=axes[1]*np.sign(axes[1,2])
        top=unit(np.cross(chord,d))
        cen=ring.mean(axis=0)
        span=np.dot(q-cen,d)*side
        size=np.max(span[part[:,k]>.98])
        u=1.19-size+span
        v=(q-cen)@top
        w=(q-cen)@chord
        P=np.stack([side*u,.64+.087*u+v,.119-.087*u+w],axis=1)
        setpart(k,P,1.45*ease(u,.21,.54))
    # The broad central vane is the tail. Only the tips of its feathers
    # should swing with the distal joint.
    tail=q[part[:,1]>.99]
    tail=tail[tail[:,0]>.5]
    _,_,axes=np.linalg.svd(tail-tail.mean(axis=0),full_matrices=False)
    along=axes[0]*np.sign(axes[0,0])
    across=axes[1]*np.sign(axes[1,2])
    normal=unit(np.cross(across,along))
    center=tail.mean(axis=0)
    t=(q-center)@along
    t+=1.49-np.max(t[part[:,1]>.99])
    P=np.stack([(q-center)@across,.588+.034*t+(q-center)@normal,-t],axis=1)
    setpart(1,P,1.9*ease(t,.19,.5))
    # Rigid eyes and beak. Save the rigid transform, so the two painted
    # iris centres can be transformed into the corrected rest pose.
    left,right=(np.array([-.094532,.732857,.373979]),np.array([.041058,.73,.312551])) if kid else (np.array([-.106967,.621429,.412585]),np.array([-.005156,.622857,.364014]))
    newcenter=np.array([0,.789 if kid else .707,.404])
    rot=roll(np.arctan2((right-left)[2],(right-left)[0]))
    head=lambda v:(v-(left+right)*.5)@rot.T+newcenter
    setpart(6,head(q),24*ease(q[:,2],.173,.32)+.25)
    print('eyes',head(right).round(6),head(left).round(6))
    for k,side in [(4,-1),(5,1)]:
        # The feet are swept to one side in the scan. Centre each one
        # under a hip and give the rear vanes room to fold behind.
        if side<0:
            ankle=np.array([-.29,.063 if kid else .026,.14])
        else:
            ankle=np.array([.121,.02,.176]) if kid else np.array([.177,.013,.283])
        a=(q-ankle)@roll(-.36).T
        P=a+[side*.154,0,.09]
        if side>0:
            isfan=(q[:,0]-.177)*1.6+(.21-q[:,2])
        else:
            isfan=.095-q[:,2]
        fan=ease(isfan,.017,.158)*(1-ease(q[:,1],.27,.52))
        P[:,2]-=fan*(.131 if side>0 else .042)
        P[:,1]+=fan*(.142 if side>0 else .096)
        P[:,0]-=fan*(.046 if side>0 else .253)
        setpart(k,P,1.7*(1-ease(q[:,1],.19,.435)))
    P,R=arap(q,W,target,strength)
    return P,R

def bones(P,regions,W):
    entries=[]
    weights=[]
    def joint(name,parent,pos,w):
        entries.append((name,parent,np.array(pos)))
        weights.append(w)
    x,y,z=P.T
    _,tail,left,right,legL,legR,head=regions.T
    neck=ease(z,.065,.31)*regions[:,0]*ease(y,.46,.63)
    tailbase=ease(-z,.008,.208)*regions[:,0]*ease(y,.36,.53)
    joint("Pelvis",None,[0,.568,0],regions[:,0]-neck-tailbase)
    t=neck+head
    w=ease(z,.142,.22)
    h=ease(z,.222,.32)
    joint('Neck','Pelvis',[0,.605,.106],t*(1-w))
    joint('UpperNeck','Neck',[0,.635,.188],t*(w-h))
    joint('Skull','UpperNeck',[0,.681,.273],t*h)
    t=tail+tailbase
    w=ease(-z,.42,.89)
    joint('Tail','Pelvis',[0,.565,-.096],t*(1-w))
    joint('TailTip','Tail',[0,.603,-.61],t*w)
    for name,side,wing,leg in [('L',-1,left,legL),('R',1,right,legR)]:
        span=x*side
        elbow=ease(span,.31,.55)
        wrist=ease(span,.591,.792)
        joint(name+'Wing','Pelvis',[side*.143,.631,.115],wing*(1-elbow))
        joint(name+'Elbow',name+'Wing',[side*.421,.683,.096],wing*(elbow-wrist))
        joint(name+'WingTip',name+'Elbow',[side*.689,.71,.072],wing*wrist)
        vane=(1-ease(z,-.127,.002))*ease(y,.092,.17)
        vane=np.maximum(vane,ease(span,.235,.32))
        # A graph blur confines these weights to the vane and avoids
        # moving the toes when the long hind feathers spread.
        base=np.stack([leg*vane,leg],axis=1)
        for _ in range(4):
            base=(W@base)/W.sum(axis=1).A
        vane=np.clip(base[:,0]/np.maximum(1e-9,base[:,1]),0,1)
        vane=ease(vane,.14,.85)
        joint(name+'Hind','Pelvis',[side*.126,.448,.011],leg*vane)
        leg=leg*(1-vane)
        shin=1-ease(y,.25,.384)
        foot=1-ease(y,.092,.185)
        joint(name+'Thigh','Pelvis',[side*.103,.474,.008],leg*(1-shin))
        joint(name+'Shin',name+'Thigh',[side*.135,.32,.012],leg*(shin-foot))
        joint(name+'Foot',name+'Shin',[side*.149,.105,.064],leg*foot)
    weights=np.stack(weights,axis=1)
    indices=np.argsort(-weights,axis=1)[:,:4]
    mix=np.take_along_axis(weights,indices,axis=1)
    assert np.all(mix[:,0]>.11) and np.isfinite(mix).all()
    mix/=mix.sum(axis=1)[:,None]
    assert set(indices[mix>.2])==set(range(len(entries)))
    return entries,indices.astype('u1'),mix.astype('<f4')

def store(out,asset,images,p,f,uv,normal,armature,bones,weights):
    # Build a compact GLB. The game handles a full flight path procedurally.
    # Include a short, loopable downstroke for GLB readers outside the game.
    items,views,access,binary=[],[],[],bytearray()
    def view(data):
        n=len(views)
        views.append(dict(buffer=0,byteOffset=len(binary),byteLength=len(data)))
        binary.extend(data)
        binary.extend(b'\0'*(-len(binary)%4))
        return n
    def field(data,kind=None,limits=False):
        dtype=data.dtype
        code={np.dtype('<f4'):5126,np.dtype('<u2'):5123,np.dtype('u1'):5121,np.dtype('<u4'):5125}[dtype]
        shape=kind or ('SCALAR' if data.ndim==1 else 'VEC'+str(data.shape[1]))
        a=dict(bufferView=view(data.tobytes()),componentType=code,count=len(data),type=shape)
        if limits:
            A=data.reshape(len(data),-1)
            a.update(min=A.min(axis=0).tolist(),max=A.max(axis=0).tolist())
        access.append(a)
        return len(access)-1
    for desc,image in zip(asset['images'],images):
        desc['bufferView']=view(image)
    attrs=dict(POSITION=field(p.astype('<f4'),limits=True),NORMAL=field(normal.astype('<f4')),TEXCOORD_0=field(uv),
               JOINTS_0=field(bones),WEIGHTS_0=field(weights))
    prim=dict(attributes=attrs,indices=field(f.ravel()),material=0)
    lookup={key:i for i,(key,_,__) in enumerate(armature)}
    inverse=[]
    for j,(name,parent,pos) in enumerate(armature):
        item=dict(name=name)
        rest=pos.copy()
        if parent:
            idx=lookup[parent]
            items[idx].setdefault('children',[]).append(j)
            rest-=armature[idx][2]
        item['translation']=rest.tolist()
        items.append(item)
        m=np.eye(4)
        m[3,:3]=-pos
        inverse.append(m)
    skin=dict(joints=list(range(len(armature))),skeleton=0,inverseBindMatrices=field(np.array(inverse,dtype='<f4'),'MAT4'))
    items.append(dict(name=out.stem,mesh=0,skin=0))
    keys=np.linspace(0,1,25,dtype='<f4')
    timeline=field(keys,limits=True)
    anim=dict(name="Glide",samplers=[],channels=[])
    for j,(name,_,__) in enumerate(armature):
        sign=1 if name.startswith('R') else -1
        rot=np.zeros((len(keys),3))
        phase=2*np.pi*keys
        if name.endswith(('Wing','WingTip','Elbow')):
            rot[:,2]=sign*.128*np.sin(phase-(.32 if name.endswith('Tip') else 0))
        elif name.endswith('Hind'):
            rot[:,1]=.064*sign*np.sin(phase)
        else:
            rot[:,0]=.018*np.sin(phase+.105*j)
        quat=Rotation.from_rotvec(rot).as_quat().astype('<f4')
        anim['samplers'].append(dict(input=timeline,output=field(quat)))
        anim['channels'].append(dict(sampler=j,target=dict(node=j,path='rotation')))
    g={k:asset[k] for k in ['materials','images','textures','samplers','extensionsUsed','extensionsRequired'] if k in asset}
    g.update(asset=dict(version="2.0",generator="Baby Dinosaur Zoo / glider_rig.py"),nodes=items,skins=[skin],
             scene=0,scenes=[dict(nodes=[0,len(items)-1])],meshes=[dict(primitives=[prim])],accessors=access,
             animations=[anim],bufferViews=views,buffers=[dict(byteLength=len(binary))])
    doc=json.dumps(g,separators=(',',':')).encode()
    doc+=b' '*(-len(doc)%4)
    final=struct.pack('<4sIII4s',b'glTF',2,28+len(doc)+len(binary),len(doc),b'JSON')+doc+struct.pack('<I4s',len(binary),b'BIN\0')+binary
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_bytes(final)

def fit(source,out):
    p,f,uv,images,g=load(source)
    if g['asset'].get('generator','').endswith('glider_rig.py'):
        raise ValueError("Use a pre-flight scan as the input")
    q,ix,W=graph(p,f)
    regions=weights(q,W)
    P,_=pose(q,W,regions,'kid' in source.stem)
    entries,joints,mix=bones(P,regions,W)
    F=ix[f]
    a,b,c=P[F].transpose(1,0,2)
    normals=np.cross(b-a,c-a)
    N=np.zeros_like(P)
    for i in range(3):
        np.add.at(N,F[:,i],normals)
    N=unit(N)
    store(out,g,images,P[ix],f,uv,N[ix],entries,joints[ix],mix[ix])
    print(source, out, len(P),len(entries))
if __name__=='__main__':
    for lod in ['rigs','mobile']:
        for name in ['micro.glb','microkid.glb']:
            fit(Path(sys.argv[1])/lod/name,Path(sys.argv[2])/lod/name)

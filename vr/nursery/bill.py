"""Open the two Deinocheirus bills in full and mobile rigs (Python + NumPy).

Use the sealed flood_rig.py exports. From this directory, recover the
originals in a scratch tree, simplify, then cut each LOD independently:

    src=$(mktemp -d)
    mkdir -p "$src/assets/rigs"
    cp irises.js "$src/"
    for name in deino deinokid; do
        git show 62429dc:vr/nursery/assets/rigs/$name.glb > "$src/assets/rigs/$name.glb"
    done
    node standalone.mjs "$src/assets" deino deinokid
    python bill.py "$src/assets" assets

Run this after standalone.mjs. The lip crease follows different triangles
in each LOD, so re-simplifying a cut jaw could break the seal at the rim.
"""
import json
import struct
from pathlib import Path
import sys
import numpy as np

def profile(p, kid):
    # Dark crease on each side, sampled in thousandths of standing height.
    # Both scans look slightly to one side and the upper bill overhangs.
    x,y,z=p.T
    if kid:
        left=[862,861,859,861,862,861,859,858,854,852,848,844,840,836,830,825,821,817,814,812,810,807,805,803,803]
        right=[861,862,862,861,859,857,856,852,851,848,845,842,837,831,826,822,819,817,814,812,810,808,805,803,803]
        first=.68
        center=.016+.145*(z-.68)
    else:
        left=[893,894,893,892,892,889,885,880,875,870,865,858,852,846,838,831,823,815,809,804,799,794,791,789,788]
        right=[895,897,896,892,889,885,880,876,870,865,859,853,847,839,832,823,816,810,805,800,796,793,791,789,788]
        first=.71
        center=.062+.119*(z-.71)
    u=(z-first)*100
    v=np.clip(.5+(x-center)/.058,0,1)
    return .001*((1-v)*np.interp(u,np.arange(len(left)),left)+v*np.interp(u,np.arange(len(right)),right))

def flex(p,kid):
    lo=.703 if kid else .721
    f=np.clip((p[...,2]-lo)/.058,0,1)
    return f*f*(3-2*f)

def cut(points, faces, kid):
    n=len(points)
    gap=points[:,1]-profile(points[:,:3],kid)
    below=gap<0
    begin=.688 if kid else .706
    through=(points[faces,2].max(1)>begin)&below[faces].any(1)&~below[faces].all(1)
    tri=faces[~through].tolist()
    added=[]
    jaw=below.tolist()
    edges=[]
    for face in faces[through]:
        for side in [True, False]:
            poly=[]
            edge=[]
            for a,b in zip(face,np.roll(face,-1)):
                if below[a]==side:
                    poly.append(a)
                if below[a]!=below[b]:
                    t=gap[a]/(gap[a]-gap[b])
                    v=points[a]*(1-t)+points[b]*t
                    poly.append(n+len(added))
                    added.append(v)
                    jaw.append(side)
                    edge.append(v[:3])
            for j in range(2,len(poly)):
                tri.append([poly[0],poly[j-1],poly[j]])
            if side:
                edges.append(edge)
    return (np.vstack([points,np.array(added)]),np.array(tri),np.array(jaw),np.array(edges))

def lining(edges,kid,mobile):
    # A second skinned primitive fills the actual gap between the two cut
    # edges. Sample every original intersection and split at the same depths
    # on both cheeks. This matches asymmetric rims even on the Quest LOD.
    a,b=edges.transpose(1,0,2)
    tip=edges.reshape(-1,3)[edges[:,:,2].argmax()]
    start=.701 if kid else .719
    depths=np.unique(np.r_[np.linspace(start,tip[2],13 if mobile else 25),
                            edges[:,:,2].ravel()])
    depths=depths[depths>=start]
    depths=depths[np.r_[np.diff(depths)>(.00068 if mobile else .0002),True]]
    rows=[]
    for z in depths[:-1]:
        mask=((a[:,2]<=z)&(z<b[:,2]))|((b[:,2]<=z)&(z<a[:,2]))
        ray=a[mask]+((z-a[mask,2])/(b[mask,2]-a[mask,2]))[:,None]*(b[mask]-a[mask])
        assert len(ray)>=2
        rows.append([ray[ray[:,0].argmin()],ray[ray[:,0].argmax()]])
    # The last row folds into the undercut at the very front of the bill.
    rows.append([tip,tip])
    right,left=np.array(rows).transpose(1,0,2)
    across=np.linspace(-1,1,9 if mobile else 15)
    width=len(across)
    t=(depths[:,None]-start)/(tip[2]-start)
    s=np.broadcast_to(across,t.shape[:1]+(width,))
    roof=(right[:,None,:]*(1-s[:,:,None])+left[:,None,:]*(1+s[:,:,None]))*.5
    rim=np.minimum(np.clip((1-t)*9,0,1),1-s*s)
    fade=flex(roof,kid)
    relief=fade*rim
    # The raised central pad of the tongue is flanked by two channels.
    # At rest its curved surface nests into the vaulted palate.
    tongue=np.exp(-(s/.61)**6)*np.clip((.895-t-s*s*.135)*16,0,1)
    base=np.array([[.17,.027,.026],[.28,.064,.048]])
    result=[]
    for j in [0,1]:
        p=roof.copy()
        if j==0:
            rugae=np.sin(64*t-5*s*s)
            p[:,:,1]+=relief*(.013+.0014*rugae-.003*s*s)
            bands=.91+.09*rugae
        else:
            p[:,:,1]+=relief*(-.004+.013*tongue-.0023*np.exp(-(s/.11)**2))
            bands=.73+.27*tongue
        # Bake the warm lining, the narrow keratin edge and throat occlusion
        # into linear vertex colours. Smooth normals carry wet highlights.
        colour=base[j]*bands[:,:,None]
        hard=np.clip(np.maximum(1-rim*2.65,(t-.81)*6),0,1)[:,:,None]
        colour=colour*(1-hard)+hard*[.151,.077,.043]
        colour*=np.clip(t[:,:,None]*1.34,.042,1.)
        idx=np.arange(p.shape[0]*width).reshape(p.shape[:2])[:-1,:-1].ravel()
        faces=np.concatenate([idx[:,None]+[0,width,1],idx[:,None]+[width,1+width,1]])
        if j==0:faces=faces[:,::-1]
        p=p.reshape(-1,3)
        ab=p[faces[:,1]]-p[faces[:,0]]
        ac=p[faces[:,2]]-p[faces[:,0]]
        normal=np.cross(ab,ac)
        keep=np.linalg.norm(normal,axis=1)>1e-13
        faces=faces[keep]
        n=np.zeros_like(p)
        for i in range(3):
            np.add.at(n,faces[:,i],normal[keep])
        n[np.linalg.norm(n,axis=1)<1e-10]=[0,1 if j else -1,0]
        n/=np.linalg.norm(n,axis=1)[:,None]
        result.append((p,n,colour.reshape(-1,3),j*fade.ravel(),faces+j*len(p)))
    return tuple(np.concatenate(x) for x in zip(*result)),tip

def bake(src,out):
    kid='kid' in src.name
    blob=src.read_bytes()
    size=struct.unpack_from('<I',blob,12)[0]
    d=json.loads(blob[20:20+size])
    raw=blob[28+size:]
    assert not any(n.get('name')=='Jaw' for n in d['nodes']), 'Input must be the sealed scan'
    access=d['accessors']
    views=d['bufferViews']
    bufs=[raw[v['byteOffset']:v['byteOffset']+v['byteLength']] for v in views]
    mat=d['meshes'][0]['primitives'][0]
    skin=d['skins'][0]
    skull=next(k for k,i in enumerate(skin['joints']) if d['nodes'][i]['name']=='Skull')
    inv=skin['inverseBindMatrices']
    inverse=np.frombuffer(bufs[access[inv]['bufferView']],'<f4').reshape(-1,4,4).transpose(0,2,1)
    # Quadrate below and behind the orbit. Its transverse axis follows
    # the original turn of the head rather than the midline of the body.
    yaw=.154 if kid else .116
    center=np.array([.013,.851,.665] if kid else [.058,.884,.690])
    pivot=inverse[skull]@np.r_[center,1.]
    bind=np.eye(4)
    bind[:3,3]=-center
    stride=[('v','<f4',8),('j','u1',4),('w','<f4',4)]
    va=access[mat['attributes']['POSITION']]['bufferView']
    ia=access[mat['indices']]['bufferView']
    assert views[va]['byteStride']==np.dtype(stride).itemsize
    mesh=np.frombuffer(bufs[va],stride)
    faces=np.frombuffer(bufs[ia],'<u2').reshape(-1,3)
    verts,faces,below,edges=cut(mesh['v'],faces,kid)
    (p,n,colour,w,tri),tip=lining(edges,kid,src.parent.name=='mobile')
    jaw=len(skin['joints'])
    joint=dict(name='Jaw',translation=pivot[:3].tolist(),
               rotation=[0,np.sqrt(.5),np.sqrt(.5),0],
               extras=dict(yaw=yaw,contact=(tip-center).round(7).tolist()))
    # The bind axes of the skull are (-X,+Z,+Y). Undo that basis on
    # the new hinge so positive pitch opens the lower bill in +Z.
    jawNode=len(d['nodes'])
    d['nodes'].append(joint)
    d['nodes'][skin['joints'][skull]].setdefault('children',[]).append(jawNode)
    skin['joints'].append(jawNode)
    bufs[access[inv]['bufferView']]+=bind.T.astype('<f4').tobytes()
    access[inv]['count']+=1
    # Preserve the original normals, UVs, leg weights and animation.
    data=np.zeros(len(verts),stride)
    data[:len(mesh)]=mesh
    data['v']=verts
    added=data['v'][len(mesh):,3:6]
    added/=np.linalg.norm(added,axis=1)[:,None]
    mask=(verts[:,2]>(.666 if kid else .680))&(verts[:,1]>.747)
    assert mask[len(mesh):].all()
    f=flex(verts[mask],kid)*below[mask]
    data['w'][mask]=np.column_stack([1-f,f,np.zeros((len(f),2))])
    data["j"][mask]=np.where(data["w"][mask]>0,[skull,jaw,0,0],0)
    assert len(data)<65536
    bufs[va]=data.tobytes()
    bufs[ia]=faces.astype('<u2').tobytes()
    for i in mat['attributes'].values():
        access[i]['count']=len(data)
    access[mat['indices']]['count']=faces.size
    def append(arr,typ,target=None):
        offset=len(access)
        view=dict(buffer=0)
        if target:view['target']=target
        entry=dict(type=typ,bufferView=len(views),count=len(arr),
                   componentType={'f':5126,'B':5121,'H':5123}[arr.dtype.char])
        if typ=='VEC3' and arr is positions:
            entry.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
        views.append(view);bufs.append(arr.tobytes());access.append(entry)
        return offset
    positions=p.astype('<f4')
    primitive={
      'attributes':{
        'POSITION':append(positions,'VEC3',34962),
        'NORMAL':append(n.astype('<f4'),'VEC3',34962),
        'TEXCOORD_0':append(((p[:,[0,2]]-[ -.081,.655])/.31).astype('<f4'),'VEC2',34962),
        'COLOR_0':append(colour.astype('<f4'),'VEC3',34962),
        'JOINTS_0':append(np.column_stack([skull*(w<1),jaw*(w>0),np.zeros((len(p),2))]).astype('u1'),'VEC4',34962),
        'WEIGHTS_0':append(np.column_stack([1-w,w,np.zeros((len(p),2))]).astype('<f4'),'VEC4',34962)
      },
      'indices':append(tri.ravel().astype('<u2'),'SCALAR',34963),
      'material':len(d['materials']),'mode':4
    }
    d['materials'].append(dict(name='Bill lining',doubleSided=True,
                             pbrMetallicRoughness=dict(roughnessFactor=.39,metallicFactor=0.)))
    d['meshes'][0]['primitives'].append(primitive)
    anim=d['animations'][0]
    time=anim['samplers'][0]['input']
    assert access[time]['count']==2
    rot=append(np.tile(joint['rotation'],(2,1)).astype('<f4'),'VEC4')
    anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=jawNode,path='rotation')))
    anim['samplers'].append(dict(input=time,output=rot,interpolation='LINEAR'))
    data=bytearray()
    for view,buf in zip(views,bufs):
        view.update(byteOffset=len(data),byteLength=len(buf))
        data.extend(buf)
        data.extend(bytes(-len(data)%4))
    d['buffers'][0]['byteLength']=len(data)
    encoded=json.dumps(d,separators=(',',':')).encode()
    encoded+=b' '*(-len(encoded)%4)
    header=struct.pack('<4sIII4s',b'glTF',2,28+len(encoded)+len(data),len(encoded),b'JSON')
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_bytes(header+encoded+struct.pack('<I4s',len(data),b'BIN\0')+data)
    print(src, len(edges), 'cut faces,',len(tri),'interior triangles')

if __name__=='__main__':
    for folder in ('rigs','mobile'):
        for model in ('deino.glb','deinokid.glb'):
            path=Path(folder)/model
            bake(Path(sys.argv[1])/path,Path(sys.argv[2])/path)

"""Open Amber's sealed lips along the sculpted crease, preserving UV seams."""
import numpy as np

def split_lips(doc, data, hip):
    # Independent profiles measured along the dark crease of each textured
    # cheek. Work in the skull frame, since Amber looks to one side at bind.
    left=[(-.005,.788),(.028,.772),(.047,.762),(.068,.735),(.083,.721),
          (.099,.715),(.118,.713),(.139,.708),(.155,.694),(.165,.674),
          (.178,.644),(.192,.624),(.217,.608),(.25,.591),(.289,.575),
          (.311,.568),(.327,.567),(.37,.571)]
    right=[(.012,.787),(.032,.772),(.064,.758),(.083,.738),(.103,.715),
           (.121,.707),(.143,.707),(.165,.693),(.179,.67),(.192,.643),
           (.206,.62),(.23,.601),(.257,.585),(.288,.572),(.312,.567),
           (.327,.567),(.37,.571)]
    yaw,roll=-.28,.11
    c,s=np.cos(yaw),np.sin(yaw)
    a,b=np.cos(roll),np.sin(roll)
    basis=np.array([[c*a,-c*b,s],[b,a,0],[-s*a,s*b,c]])
    pivot=np.array([-.09,.788,1.92-hip])
    def local(v):return (v[:3]-pivot)@basis
    def profile(u,side):
        return np.interp(u,*zip(*side))-.788
    keys=sorted({0.}|{u for u,y in left+right if u>0})
    curve=[[u,float((profile(u,left)+profile(u,right))*.5)] for u in keys]
    prim = doc['meshes'][0]['primitives'][0]
    def read(i, dtype, n):
        a = doc['accessors'][i]
        v = doc['bufferViews'][a['bufferView']]
        return np.frombuffer(data,dtype,count=a['count']*n,offset=v['byteOffset']).reshape(-1,n).copy()
    vertices = np.hstack([read(i,'<f',n) for i,n in enumerate((3,3,2))])
    faces = read(3,'<u2',1).reshape(-1,3)
    lateral,vertical,z=((vertices[:,:3]-pivot)@basis).T
    blend=np.clip(.5+lateral/.089,0,1)
    d=vertical-((1-blend)*profile(z,left)+blend*profile(z,right))
    below = d<0
    cut = (z[faces].max(1)>0)&below[faces].any(1)&~below[faces].all(1)
    tris = faces[~cut].tolist()
    out = vertices.tolist()
    lower = below.tolist()
    seam = []
    for face in faces[cut]:
        for side in [False,True]:
            poly = []
            edge = []
            for i,j in zip(face,np.roll(face,-1)):
                if below[i]==side:
                    poly.append(i)
                if below[i]!=below[j]:
                    u = d[i]/(d[i]-d[j])
                    v = vertices[i]*(1-u)+vertices[j]*u
                    edge.append(local(v).tolist())
                    poly.append(len(out))
                    out.append(v.tolist())
                    lower.append(side)
            for j in range(2,len(poly)):
                tris.append([poly[0],poly[j-1],poly[j]])
            if side:
                seam.append(edge)
    # Repack the three unchanged textures before the new geometry so there
    # is only one copy of Amber's vertex and index buffers in the download.
    source = bytes(data)
    data.clear()
    for image in doc['images']:
        view = doc['bufferViews'][image['bufferView']]
        start = view['byteOffset']
        data.extend(bytes(-len(data)%4))
        view['byteOffset'] = len(data)
        data.extend(source[start:start+view['byteLength']])
    verts = np.asarray(out,dtype='<f')
    for i,a in enumerate((verts[:,:3],verts[:,3:6],verts[:,6:],np.array(tris,'<u2').ravel())):
        access = doc['accessors'][i]
        access['count'] = len(a)
        view = doc['bufferViews'][access['bufferView']]
        data.extend(bytes(-len(data)%4))
        view.update(byteOffset=len(data),byteLength=a.nbytes)
        data.extend(a.tobytes())
    # The crease extends up the cheek behind the joint. Rotate about the
    # quadrate, lower and farther forward than the back of the painted line.
    # The two lips still use the original frame to sample the irregular edge.
    hinge = np.array([0,-.108,.077])
    oral = dict(seam=seam,curve=curve,yaw=yaw,roll=roll,
                hinge=hinge.tolist(),flex=[.087,.158])
    return (verts[:,:3],np.array(lower),oral,pivot+basis@hinge,
            (verts[:,:3]-pivot)@basis)

"""Open the adult rexes' sealed lips along the sculpted crease, preserving UV seams."""
import numpy as np

def split_lips(doc, data, hip, cobalt=False):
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
    # Cobalt has a straighter, wider muzzle and exposed tooth markings.
    # Follow the line between the skin of his maxilla and the tooth roots.
    if cobalt:
        yaw,roll=0.,0.
        left=[(.0,.821),(.051,.82),(.069,.819),(.103,.808),(.126,.793),
              (.145,.8),(.169,.803),(.192,.801),(.208,.796),(.234,.786),
              (.261,.778),(.289,.773),(.318,.772),(.344,.772),(.375,.774)]
        right=[(.0,.821),(.052,.821),(.075,.82),(.106,.81),(.121,.797),
               (.14,.797),(.166,.802),(.182,.8),(.203,.795),(.23,.783),
               (.254,.777),(.278,.774),(.307,.772),(.326,.772),(.374,.774)]
    c,s=np.cos(yaw),np.sin(yaw)
    a,b=np.cos(roll),np.sin(roll)
    basis=np.array([[c*a,-c*b,s],[b,a,0],[-s*a,s*b,c]])
    pivot=np.array([-.09,.788,1.92-hip])
    if cobalt:pivot=np.array([-.0086,.821,.715])
    def local(v):return (v[:3]-pivot)@basis
    def profile(u,side):
        return np.interp(u,*zip(*side))-pivot[1]
    keys=sorted({0.}|{u for u,y in left+right if u>0})
    curve=[[u,float((profile(u,left)+profile(u,right))*.5)] for u in keys]
    prim = doc['meshes'][0]['primitives'][0]
    def read(i, dtype, n):
        a = doc['accessors'][i]
        v = doc['bufferViews'][a['bufferView']]
        size=np.dtype(dtype).itemsize
        return np.ndarray((a['count'],n),dtype,buffer=data,
                          offset=v.get('byteOffset',0)+a.get('byteOffset',0),
                          strides=(v.get('byteStride',n*size),size)).copy()
    vertices = np.hstack([read(i,'<f',n) for i,n in enumerate((3,3,2))])
    index_type='<u2' if doc['accessors'][3]['componentType']==5123 else '<u4'
    faces = read(3,index_type,1).reshape(-1,3)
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
    # Cobalt's source is interleaved (position, normal, UV). The rebuilt
    # mesh stores these as distinct streams in both adult files.
    if cobalt:
        doc['bufferViews']=doc['bufferViews'][:3]
        for i,a in enumerate(doc['accessors']):
            a.update(bufferView=len(doc['bufferViews']),byteOffset=0)
            doc['bufferViews'].append(dict(buffer=0,target=34963 if i==3 else 34962))
    verts = np.asarray(out,dtype='<f')
    for i,a in enumerate((verts[:,:3],verts[:,3:6],verts[:,6:],np.array(tris,index_type).ravel())):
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
    if cobalt:hinge=np.array([0,-.039,.081])
    oral = dict(seam=seam,curve=curve,yaw=yaw,roll=roll,
                hinge=hinge.tolist(),flex=[.087,.158],cobalt=cobalt)
    return (verts[:,:3],np.array(lower),oral,pivot+basis@hinge,
            (verts[:,:3]-pivot)@basis)

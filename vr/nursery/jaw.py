"""Open Amber's sealed lips along the sculpted crease, preserving UV seams."""
import numpy as np

def split_lips(doc, data, hip):
    # Lateral profile in standing heights. Include the offset at the tip.
    curve = [(1.88,.776),(1.922,.755),(1.964,.712),(1.99,.703),(2.027,.702),
             (2.042,.695),(2.055,.684),(2.08,.653),(2.105,.632),(2.135,.618),
             (2.16,.61),(2.2,.603),(2.24,.602),(2.27,.606)]
    prim = doc['meshes'][0]['primitives'][0]
    def read(i, dtype, n):
        a = doc['accessors'][i]
        v = doc['bufferViews'][a['bufferView']]
        return np.frombuffer(data,dtype,count=a['count']*n,offset=v['byteOffset']).reshape(-1,n).copy()
    vertices = np.hstack([read(i,'<f',n) for i,n in enumerate((3,3,2))])
    faces = read(3,'<u2',1).reshape(-1,3)
    z = vertices[:,2]+hip
    d = vertices[:,1]-np.interp(z,*zip(*curve))
    below = d<0
    cut = (z[faces].max(1)>1.872)&below[faces].any(1)&~below[faces].all(1)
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
                    edge.append(v[:3].tolist())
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
    return verts[:,:3],np.array(lower),seam,curve

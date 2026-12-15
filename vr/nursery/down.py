"""Soften the long, hard tips in the juvenile scans, preserving eyes, toes and UVs."""
import numpy as np

def soften(doc,data,p,name,hip):
    def attr(k,typ,width):
        a=doc['accessors'][k]
        v=doc['bufferViews'][a['bufferView']]
        return np.ndarray((a['count'],width),typ,data,
            v.get('byteOffset',0)+a.get('byteOffset',0),
            strides=(v.get('byteStride',np.dtype(typ).itemsize*width),np.dtype(typ).itemsize))
    geom=doc['meshes'][0]['primitives'][0]
    norm=attr(geom['attributes']['NORMAL'],'f',3)
    triangles=attr(geom['indices'],'H',1).reshape(-1,3)
    # Weld split UV islands only for the neighborhood calculations.
    v,idx=np.unique(p.round(6),axis=0,return_inverse=True)
    idx=idx.ravel()
    tri=idx[triangles]
    a,b=tri.ravel(),np.roll(tri,1,axis=1).ravel()
    a,b=np.r_[a,b],np.r_[b,a]
    degree=np.bincount(a,minlength=len(v)).clip(1)
    def average(x):
        return np.column_stack([np.bincount(a,weights=q[b],minlength=len(v))/degree for q in x.T])
    def fade(v):return np.clip(v,0,1)
    x,y,z=v.T.copy()
    face={'cinnamon':.38,'pepper':.35,'honey':.38}[name]
    keep=fade((face-z)/.108)*fade((y-.27)/.105)
    keep=np.maximum(keep,fade((y-.872)/.047)*fade((face+.205-z)/.09))
    keep*=1-fade((z-.18)/.08)*fade((.54-y)/.105)
    # Trim the highest curvature first, then relax the remaining down.
    original=v.copy()
    for _ in range(19):
        delta=average(v)-v
        v+=delta*(keep*(.42+.33*fade(np.linalg.norm(delta,axis=1)/.009)))[:,None]
    delta=v-original
    v=original+delta*np.minimum(1,.066/np.maximum(1e-8,np.linalg.norm(delta,axis=1)))[:,None]
    p[:]=v[idx]
    r,s,t=v[tri].transpose(1,0,2)
    face_norm=np.cross(s-r,t-r)
    normal=np.zeros_like(v)
    for points in tri.T:np.add.at(normal,points,face_norm)
    def unit(x):return x/np.maximum(np.linalg.norm(x,axis=1,keepdims=True),1e-9)
    normal=unit(normal)
    for _ in range(2):normal=unit(normal+average(normal))
    w=keep[idx,None]*.91
    norm[:]=unit(norm*(1-w)+normal[idx]*w)

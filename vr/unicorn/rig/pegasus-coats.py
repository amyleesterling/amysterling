"""Build Dawn and Dusk's horse skins. Sources stay intact.

Run from vr/unicorn, with Python 3, SciPy, NumPy, Pillow and Node 24.
    python rig/pegasus-coats.py /tmp/skies
    python rig/pegasus-maps.py /tmp/skies
    node rig/build-pegasi.mjs /tmp/skies
    node rig/check-pegasi.mjs
"""
from pathlib import Path
import json,struct,sys,io
import numpy as np
from scipy import ndimage
from scipy.sparse import csr_matrix,csgraph
from PIL import Image

assets=Path(__file__).resolve().parents[1]/'assets'

def smooth(t,a=0,b=1):
    x=np.clip((t-a)/(b-a),0,1)
    return x*x*(3-2*x)

def mix(start,end,f):
    first=np.asarray(start,dtype='f')
    return first+(np.asarray(end,dtype='f')-first)*f[...,None]

def unit(v):
    return v/np.maximum(1e-7,np.linalg.norm(v,axis=-1,keepdims=True))

def raster(uv,pos,faces,n):
    """Interpolate the bind surface at texel centres, across UV islands."""
    corners=uv[faces]*n-.5
    lo=np.clip(np.floor(corners.min(1)).astype(int),0,n-1)
    hi=np.clip(np.ceil(corners.max(1)).astype(int),0,n-1)
    w,h=(hi+1-lo).T
    dest=np.full((n,n,3),np.nan,'f')
    for start in range(0,len(faces),2000):
        sizes=(w*h)[start:start+2000]
        f=np.repeat(np.arange(len(sizes)),sizes)+start
        ii=np.arange(len(f))-np.repeat(np.cumsum(sizes)-sizes,sizes)
        x=lo[f,0]+ii%w[f];y=lo[f,1]+ii//w[f]
        a,b,c=corners[f].transpose(1,0,2)
        bx,by=(b-a).T;cx,cy=(c-a).T
        area=bx*cy-by*cx
        dx=x-a[:,0];dy=y-a[:,1]
        keep=abs(area)>1e-6
        area[~keep]=1
        u=(dx*cy-dy*cx)/area;v=(bx*dy-by*dx)/area
        keep&=(u>=-1e-4)&(v>=-1e-4)&(u+v<=1.0001)
        pa,pb,pc=pos[faces[f[keep]]].transpose(1,0,2)
        dest[y[keep],x[keep]]=pa+(pb-pa)*u[keep,None]+(pc-pa)*v[keep,None]
    missed=np.isnan(dest[:,:,0])
    nearest=ndimage.distance_transform_edt(missed,return_indices=True,return_distances=False)
    return dest[tuple(nearest)]

def image_bytes(img,quality):
    out=io.BytesIO()
    Image.fromarray(np.clip(img,0,255).astype('uint8')).save(out,format='WEBP',quality=quality,method=5)
    return out.getvalue()

def eyes(dawn):
    # Fitted to the curved sockets, including the perspective of Dusk's
    # turned head. The iris is in the GLB itself, beneath the live eyelid.
    return ([[-46,876,476,16,11,.22,-.37,.28,15],[37,876,476,15,10,.18,-.24,.1,16]]
        if dawn else [[-15,856,418,16,11,.24,-.33,.1,19],[74,855,386,15,11,.22,-.69,.28,18]])

def paint(dawn,p,rgb,mr,grain):
    x,y,z=p.transpose(2,0,1)
    r,g,b=rgb.transpose(2,0,1)
    level=.23*r+.51*g+.26*b
    fine=level-ndimage.gaussian_filter(level,1.85)
    glow=level-ndimage.gaussian_filter(level,6.1)
    # A pearl base, blush on the muzzle, cooler dapples on either flank.
    dapple=.32*np.sin(x*72-y*137)*np.cos(z*119+x*28)+.13*np.sin(y*472+z*233)
    frost=np.clip((y-.35)*1.35+.57*np.cos(x*13+z*6.1)+dapple*.32,0,1)
    coat=mix((233,201,180) if dawn else (174,169,213),(254,242,225) if dawn else (215,224,251),frost*.73+.22)
    hilite=smooth(y,.63,.85)*(1-smooth(abs(x),.011,.064))*smooth(z,.28,.419)
    coat=mix(coat,(255,247,243) if dawn else (222,231,255),hilite*.58)
    jaw=np.clip((.835-y)*11,0,1)*smooth(z,.50 if dawn else .4,.56 if dawn else .455)
    jaw*=smooth(y,.64,.69)
    pore=smooth(level,4,34) if dawn else smooth(level,21,90)
    muzzle=mix((97,41,47) if dawn else (83,50,85),(241,177,157) if dawn else (202,159,182),pore)
    coat=mix(coat,muzzle,jaw*.92)
    exposure=np.clip((b-30)*.133 if dawn else (b-61)*.15,-7,18)
    coat+=(.82*grain+.37*fine+.23*glow+exposure*.81)[...,None]
    # Blended colours follow the curled surfaces. The winter mane runs
    # over one shoulder, the palomino's long locks fall on both sides.
    if dawn:
        mane=smooth(z,.008,.114)*smooth(y,.365,.449)*smooth(level,61,111)
        mane=np.maximum(mane,smooth(z,-.057,.09)*smooth(y,.646,.705)*smooth(level,40,99))
        mane*=1-smooth(z,.439,.484)*(1-smooth(y,.872,.914))*(1-smooth(abs(x),.059,.082))
        mane=np.maximum(mane,smooth(y,.884,.905)*smooth(z,.468,.49))
        # Delineate the leading locks from the dappled breast behind.
        gate=smooth(abs(x),.061,.095)
        gate=np.maximum(gate,smooth(y,.716,.797))
        gate*=smooth(y,.364,.45)*smooth(z,.116,.198)+smooth(y,.66,.761)
        mane*=np.clip(gate,0,1)
        mane=np.maximum(mane,smooth(abs(x),.072,.113)*smooth(z,.141,.208)*smooth(level,48,107)*smooth(y,.252,.314))
        skin=smooth(y,.53,.61)*(1-smooth(y,.739,.856))*(1-smooth(abs(x),.052,.088))
        mane*=1.-skin
        mane*=1.-smooth(y,.908,.944)*smooth(abs(x),.029,.041)*smooth(z,.401,.44)
        tail=1-smooth(z,-.441,-.368)
        satin=mix((223,119,74),(255,182,127),smooth(level,88,187))
        petal=mix((211,64,77),(255,134,128),smooth(level,113,192))
        ribbon=.43*smooth(.83-y,.18,.76)+.68*smooth(b-r,2,46)+.21*smooth(r-g,-3,12)
        hair=mix(satin,petal,np.clip(ribbon,0,.97))
        hair=mix(hair,(255,207,161),smooth(g-b,-16,20)*.6)
        hair+=(.78*fine+.64*glow+.24*(level-155)+grain)[...,None]
        hair=mix(hair,(179,61,48),(1-smooth(level,41,132))*.55)
    else:
        tail=1-smooth(z,-.372,-.328)
        left=np.interp(y,[.58,.64,.69,.75,.846,.872,.893,.941],[0,.002,.081,.119,.201,.241,.319,.376])
        right=np.interp(y,[.56,.616,.66,.75,.842,.878,.899,.963],[.008,.086,.134,.163,.201,.267,.35,.374])
        edge=left+(right-left)*smooth(x,-.06,.06)
        edge+=.009*np.cos(y*93+x*67)+.004*np.sin(x*171-z*401)
        mane=(1-smooth(z-edge,-.026,.012))*smooth(y,.584,.672)*(1-smooth(-z,.096,.198))
        mane=np.maximum(mane,smooth(y,.874,.901)*smooth(z,.284,.341)*(1-smooth(abs(x-.024),.038,.068)))
        mane*=1-smooth(y,.908,.945)*smooth(abs(x-.023),.019,.026)*smooth(z,.261,.312)
        hair=mix((22,30,84),(83,92,188),smooth(level,17,117))
        hair=mix(hair,(168,108,241),smooth((r-g)*.89+b*.52,56,132)*.82)
        hair=mix(hair,(114,196,251),smooth(g-r,-8,49)*smooth(level,31,136)*.93)
        hair=mix(hair,(219,164,255),smooth(level,114,192)*.7)
        hair+=(.41*fine+.38*glow+.24*(level-63)+grain)[...,None]

    curls=np.maximum(mane,tail)
    coat=mix(coat,hair,curls)
    feet=(1-smooth(y,.021,.056))*smooth(mr[:,:,2],15,103)
    feet=np.maximum(feet,(1-smooth(y,.009,.024))*smooth(-z,-.58,-.392))
    coat=mix(coat,(249,187,96) if dawn else (206,191,241),feet)
    coat+=feet[...,None]*((level-156)*.24)[...,None]
    rough=136-34*curls-61*feet+np.clip(fine*.3+grain,-12,12)
    metal=16+10*curls+167*feet
    for side,(cx,cy,cz,rx,ry,tilt,du,dv,gate) in zip([-1,1],eyes(dawn)):
        dx,dy,dz=x*1000-cx,y*1000-cy,z*1000-cz
        u=-side*.67828*dx+.7348*dz
        depth=(.7348*side*dx+.67828*dz+du*u-dv*dy)/gate
        ex,ey=u/rx,(dy+tilt*u)/ry
        lid=np.hypot(ex,ey+.22*ex**2)
        front=1-smooth(abs(depth),.86,1.27)
        ring=front*(1-smooth(lid,.94,2.16))
        coat=mix(coat,(107,59,63) if dawn else (74,52,101),ring*.71)
        iris=np.hypot(ex*1.29,ey*.88)
        eye=mix((22,55,126) if dawn else (13,75,117),(44,184,247) if dawn else (57,227,235),smooth(-ey,-.64,.51))
        eye=mix(eye,(17,8,38),np.maximum(1-smooth(iris,.43,.55),smooth(iris,.72,.923)))
        eye=mix(eye,(246,251,255),1-smooth(np.hypot(ex+.16*side,ey-.19),.09,.211))
        aperture=front*(1-smooth(lid,.78,1.02))
        coat=mix(coat,eye,aperture)
        rough=rough+(83-rough)*aperture
        metal*=1-aperture
    surface=np.stack([np.full_like(x,255),rough,metal],axis=2)
    return coat,surface

def recolor(g,dawn):
    def tex(n,k):
        start,sz=g['bufferViews'][g['images'][n]['bufferView']]['byteOffset'],g['bufferViews'][g['images'][n]['bufferView']]['byteLength']
        return np.array(Image.open(io.BytesIO(data[start:start+sz])).resize((k,k),Image.Resampling.BICUBIC),dtype='f')
    k=2048
    uv=array(g,data,2)
    pos=raster(uv,array(g,data,0),array(g,data,3).reshape(-1,3),k)
    rgb=tex(1,k);mr=tex(2,k)
    color=np.empty_like(rgb);pbr=np.empty_like(mr)
    rng=np.random.default_rng(39003)
    for start in range(0,k,512):
        sl=slice(start,start+512)
        grain=rng.normal(0,2.4,pos[sl].shape[:2]).astype('f')
        color[sl],pbr[sl]=paint(dawn,pos[sl],rgb[sl],mr[sl],grain)
    data1=image_bytes(color,93)
    data2=image_bytes(Image.fromarray(np.clip(pbr,0,255).astype('uint8')).resize((1024,1024),Image.Resampling.LANCZOS),86)
    return {1:data1,2:data2}

def array(meta,buf,k):
    a=meta['accessors'][k];v=meta['bufferViews'][a['bufferView']]
    dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
    d={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    size=np.dtype(dt).itemsize
    return np.ndarray((a['count'],d),dt,buf,v['byteOffset']+a.get('byteOffset',0),
                      strides=(v.get('byteStride',size*d),size))

def save(g,replacements,path):
    out=bytearray()
    for i,v in enumerate(g['bufferViews']):
        start=v['byteOffset']
        block=replacements.get(i,data[start:start+v['byteLength']])
        v.update(byteOffset=len(out),byteLength=len(block))
        out+=block
        out+=bytes(-len(out)%4)
    g['buffers']=[dict(byteLength=len(out))]
    meta=json.dumps(g,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
    path.write_bytes(struct.pack('<4s4I',b'glTF',2,len(meta)+len(out)+28,len(meta),0x4e4f534a)
                           +meta+struct.pack('<2I',len(out),0x004e4942)+out)

def subdivision(at,faces,dawn):
    """Add local loops in the shoulders and retain seam correspondence."""
    p=at[:,:3]
    tri=p[faces]
    center=np.array([-.009 if not dawn else 0,.59,.105 if dawn else .082])
    m=tri.mean(1)-center
    near=((m[:,1]/.137)**2+(m[:,2]/.174)**2<1)&(abs(m[:,0])>.041)
    adjacent=faces[near]
    pairs=adjacent[:,[0,1,1,2,2,0]].reshape(-1,2)
    pairs=pairs[np.linalg.norm(p[pairs[:,0]]-p[pairs[:,1]],axis=1)>.012]
    if not len(pairs):return at,faces
    def key(a,b):
        pa,pb=keys[a],keys[b]
        return (pa,pb) if pa<pb else (pb,pa)
    keys=[tuple(q) for q in p.round(5)]
    cuts={key(a,b) for a,b in pairs}
    all_faces=[];points=[];mids={}
    for a,b,c in faces:
        loop=[]
        for i,j in [(a,b),(b,c),(c,a)]:
            loop.append(i)
            if key(i,j) not in cuts:continue
            k=(min(i,j),max(i,j))
            if k not in mids:
                mids[k]=len(at)+len(points)
                points.append((at[i]+at[j])*.5)
            loop.append(mids[k])
        if len(loop)==3:
            all_faces.append((a,b,c))
        elif len(loop)==6:
            a,d,b,e,c,f=loop
            all_faces.extend([(a,d,f),(b,e,d),(c,f,e),(d,e,f)])
        else:
            mid=len(at)+len(points)
            points.append((at[a]+at[b]+at[c])/3)
            for i,j in zip(loop,loop[1:]+loop[:1]):all_faces.append((i,j,mid))
    return np.vstack((at,points)),np.array(all_faces)

def brow(at,faces,dawn):
    """Cut out the entire spiral and close its rim beneath the forelock."""
    x,y,z=at[:,:3].T
    if dawn:
        cut=(y+z>1.422)&(z>.504)&(abs(x)<.043)
    else:
        cut=(y+z>1.337)&(z>.418)&(abs(x-.039)<.037)
    removed=cut[faces].any(1)
    rim={}
    for face in faces[removed]:
        for a,b in zip(face,np.roll(face,-1)):
            if cut[a] or cut[b]:continue
            u,v=[tuple(at[i,:3]) for i in [a,b]]
            if (v,u) in rim:del rim[(v,u)]
            else:rim[(u,v)]=(a,b)
    assert 4<=len(rim)<40,len(rim)
    ids=np.array(list(rim.values()))
    p=at[ids[:,0]].copy();c=p.mean(0)
    # Preserve the same skin at the boundary, filtering the old tip UVs.
    brow=at[np.argmin(np.sum((at[:,:3]-([0,.945,.452] if dawn else [.019,.931,.352]))**2,axis=1))]
    c[6:8]=brow[6:8];c[1:3]-=.003
    old=np.unique(ids);extra=at[old].copy();extra[:,6:8]=brow[6:8]
    n=len(at);cap=n+len(extra)
    patch=np.column_stack((n+np.searchsorted(old,ids),np.full(len(ids),cap)))
    at=np.vstack((at,extra,c))
    faces=np.vstack((faces[~removed],patch))
    used,inv=np.unique(faces,return_inverse=True)
    return at[used],inv.reshape(-1,3)

def sculpt(g,replacements,dawn):
    p,n,uv,faces,j,w=[array(g,data,i) for i in range(6)]
    weights=np.zeros((len(p),28),dtype='f')
    for i in range(4):weights[np.arange(len(p)),j[:,i]]+=w[:,i]/255
    attr=np.column_stack((p,n,uv,weights))
    # Trim detached surface specks without losing any connected hairs.
    faces=faces.reshape(-1,3)
    _,q=np.unique(attr[:,:3].round(6),axis=0,return_inverse=True)
    tri=q[faces]
    a=tri.ravel()
    b=np.roll(tri,1,axis=1).ravel()
    labels=csgraph.connected_components(csr_matrix((np.ones(len(a)),(a,b))),directed=False)[1]
    keep=np.bincount(labels)[labels[tri[:,0]]]>12
    attr,faces=brow(attr,faces[keep],dawn)
    for _ in range(2):attr,faces=subdivision(attr,faces,dawn)
    xyz=attr[:,:3];orig=xyz.copy()
    x,y,z=orig.T
    brow_gate=smooth(y,.862 if dawn else .843,.891 if dawn else .882)
    a=x-(-.004 if dawn else .034)
    front=.497-.29*(y-.897) if dawn else .411-.20*(y-.885)-.22*a
    xyz[:,2]-=np.maximum(z-front,0)*(1-smooth(abs(a),.024,.046))*brow_gate
    if dawn:
        # Gather the feathering around the ankles. Sweep long curls off
        # the chest so the forward tips clear the collar when she bows.
        ankle=(1-smooth(y,.13,.269))*smooth(y,.021,.063)*smooth(z,-.5,-.402)
        leg=np.argmax(attr[:,8:],axis=1)
        pivot=np.where(z>0,np.where(leg<13,-.076,.065),np.where(leg<23,-.093,.08))
        depth=np.where(z>0,np.where(leg<13,.326,.272),np.where(leg<23,-.254,-.337))
        xyz[:,0]+=(pivot-x)*ankle*.41
        xyz[:,2]+=(depth-z)*ankle*.29
        curls=smooth(abs(x),.092,.139)*smooth(z,.127,.234)*(1-smooth(y,.58,.83))*smooth(y,.289,.386)
        xyz[:,1]+=.022*curls
        xyz[:,2]-=.007*curls
        xyz[:,1]+=.027*(1-smooth(y,.025,.173))*(1-smooth(z,-.599,-.454))
    else:
        # The evening horse carries a more arched neck, a slimmer barrel,
        # and more wind in the mane on the observer's left.
        crest=smooth(y,.628,.821)*(1-smooth(z,.117,.218))*smooth(z,-.219,-.126)
        xyz[:,1]+=.016*crest
        xyz[:,2]-=.039*crest
        xyz[:,0]-=.008*crest
    # Sculpt a continuous shoulder from the ribcage itself. Its short
    # outer section also follows the first joint of the wing in flight.
    sign=np.sign(x+.004)
    side=smooth(abs(x),.041,.084)
    r=np.hypot((y-.585)/.104,(z-(.098 if dawn else .082))/.128)
    shoulder=(1-smooth(r,.03,1))*side
    xyz[:,0]+=sign*.041*shoulder
    xyz[:,1]+=.022*shoulder
    xyz[:,2]-=.008*shoulder
    # Keep the split UV seams smooth, including the forehead cap.
    tri=xyz[faces];fa=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    _,mapping=np.unique(xyz.round(6),axis=0,return_inverse=True)
    normal=np.zeros_like(xyz)
    for d in range(3):np.add.at(normal,mapping[faces[:,d]],fa)
    fix=smooth(np.linalg.norm(xyz-orig,axis=1),.00021,.005)
    fix=np.maximum(fix,smooth(y,.869,.913)*smooth(z,.341,.402))
    attr[:,3:6]=unit(mix(attr[:,3:6],unit(normal[mapping]),fix*.93))
    wt=attr[:,8:]
    j=np.argsort(-wt,axis=1)[:,:4]
    w=np.take_along_axis(wt,j,axis=1)
    w=np.rint(w*255/w.sum(1,keepdims=True)).astype(int);w[:,0]+=255-w.sum(1)
    for i in range(6):
        g['accessors'][i]['count']=len(attr) if i!=3 else faces.size
    g['accessors'][0].update(min=xyz.min(0).tolist(),max=xyz.max(0).tolist())
    itype='<u2' if len(attr)<65536 else '<u4'
    g['accessors'][3]['componentType']=5123 if itype=='<u2' else 5125
    replacements.update({3:attr[:,:8].astype('<f4').tobytes(),4:faces.astype(itype).tobytes(),
        5:j.astype('u1').tobytes(),6:w.astype('u1').tobytes()})
    print(len(attr),'vertices,',len(faces),'triangles')

if __name__=='__main__':
    dest=Path(sys.argv[1]);dest.mkdir(exist_ok=True)
    for name,source in [('dawn','solstice'),('dusk','vesper')]:
        raw=(assets/(source+'.glb')).read_bytes()
        n=struct.unpack_from('<I',raw,12)[0]
        g=json.loads(raw[20:20+n]);data=bytearray(raw[28+n:])
        if '--rebind' in sys.argv:
            replacements={n:(dest/(name+str(n)+'.webp')).read_bytes() for n in [1,2]}
        else:
            replacements=recolor(g,name=='dawn')
            for n,tex in replacements.items():(dest/(name+str(n)+'.webp')).write_bytes(tex)
        sculpt(g,replacements,name=='dawn')
        g['asset']['generator']='Cloudberry Vale / '+name.title()
        g['skins'][0]['name']=name.title()+' armature'
        g['nodes'][28]['name']=name.title()
        g['materials'][0]['name']=name.title()+' pearl'
        save(g,replacements,dest/(name+'.glb'))
        print('Coat',name,flush=True)

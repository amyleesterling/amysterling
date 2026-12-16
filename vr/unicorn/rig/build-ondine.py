"""Build Ondine from the Vale forequarters and a continuous swimming skin.

From vr/unicorn with Python 3, NumPy, SciPy, Pillow and Node 24 installed,
run these commands to write the maps, assemble the skin and check the result.
    python rig/ondine-maps.py /tmp/ondine
    python rig/build-ondine.py /tmp/ondine
    node rig/check-ondine.mjs
An optional second parameter selects another output GLB.
"""
from pathlib import Path
from math import pi,sin,cos,sqrt,atan2
import sys,struct,json,subprocess,tempfile
import numpy as np
from scipy.interpolate import CubicSpline

assets=Path(__file__).resolve().parents[1]/'assets'
maps=Path(sys.argv[1])
output=Path(sys.argv[2]) if len(sys.argv)>2 else assets/'ondine.glb'
TAU=2*pi
cut=-.052
length=.89

def smooth(t,a=0,b=1):
    s=min(1,max(0,(t-a)/(b-a)))
    return s*s*(3-2*s)

def unit(v):
    return v/max(1e-12,np.linalg.norm(v))

def array(meta,buf,k):
    a=meta['accessors'][k];v=meta['bufferViews'][a['bufferView']]
    dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
    d={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    size=np.dtype(dt).itemsize
    return np.ndarray((a['count'],d),dt,buf,v['byteOffset']+a.get('byteOffset',0),
                      strides=(v.get('byteStride',size*d),size))

class Writer:
    def __init__(self,src,b):
        self.buf=bytearray()
        self.data={'asset':{'version':'2.0','generator':'Cloudberry Vale / Ondine'},
                   'extensionsRequired':['EXT_texture_webp'],'extensionsUsed':['EXT_texture_webp'],
                   'nodes':src['nodes'][:18],'images':[],'textures':src['textures'],'samplers':src['samplers'],
                   'materials':src['materials'],'accessors':[],'bufferViews':[]}
        for img in src['images']:
            block=src['bufferViews'][img['bufferView']]
            start=block['byteOffset']
            self.image(img['name'],b[start:start+block['byteLength']])
        self.rest=[None]*18
        self.parents=[0]*18
        nodes=self.data['nodes']
        nodes[1]['children']=[2,3,8,13]
        for k,bone in enumerate(nodes):
            self.rest[k]=np.array(bone['translation'])+(self.rest[self.parents[k]] if k else 0)
            for child in bone.get('children',[]):self.parents[child]=k
        # The mane has two independent control points. Reuse the old
        # tail slots to preserve the original front limb joint indices.
        nodes[6]={'name':'Mane','translation':[0,.02,.008],'children':[7]}
        nodes[7]={'name':'ManeTip','translation':[0,-.018,-.13]}
        nodes[5]['children']=[6]
        self.rest[6]=self.rest[5]+nodes[6]['translation']
        self.rest[7]=self.rest[6]+nodes[7]['translation']
        self.parts=[]
        self.data['samplers'].append(dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=10497))

    def view(self,bytes_):
        view={'buffer':0,'byteOffset':len(self.buf),'byteLength':len(bytes_)}
        self.buf.extend(bytes_);self.buf.extend(bytes((-len(self.buf))%4))
        self.data['bufferViews'].append(view)
        return len(self.data['bufferViews'])-1

    def attr(self,a,kind,dt='<f4',**opts):
        a=np.asarray(a,dt)
        assert np.isfinite(a).all()
        self.data['accessors'].append(dict(bufferView=self.view(a.tobytes()),count=len(a),
             type=kind,componentType={'<f4':5126,'<u4':5125,'<u2':5123,'u1':5121}[dt],**opts))
        return len(self.data['accessors'])-1

    def image(self,label,b):
        self.data['images'].append(dict(name=label,bufferView=self.view(b),mimeType='image/webp'))
        return len(self.data['images'])-1

    def texture(self,label):
        src=self.image(label,(maps/(label+'.webp')).read_bytes())
        self.data['textures'].append(dict(sampler=1,extensions={'EXT_texture_webp':{'source':src}}))
        return dict(index=len(self.data['textures'])-1)

    def bone(self,name,parent,pos):
        i=len(self.rest)
        self.rest.append(np.array(pos))
        nodes=self.data['nodes']
        nodes.append(dict(name=name,translation=(self.rest[i]-self.rest[parent]).tolist()))
        nodes[parent].setdefault('children',[]).append(i)
        return i

    def add(self,part,material=None):
        if material:
            i=len(self.data['materials'])
            self.data['materials'].append(material)
        else:i=0
        g=part.primitive(self,i)
        self.parts.append(g)
        print(self.data['materials'][i]['name'],len(part.p),'vertices',len(part.f),'triangles')

    def write(self):
        j=self.data
        transform=np.tile(np.eye(4),(len(self.rest),1,1));transform[:,3,:3]=-np.array(self.rest)
        j['skins']=[dict(name='Ondine',joints=list(range(len(self.rest))),skeleton=0,
                         inverseBindMatrices=self.attr(transform,'MAT4'))]
        j['meshes']=[dict(name='Ondine',primitives=self.parts)]
        j['scenes']=[dict(nodes=[0,len(self.rest)])];j['scene']=0
        j['nodes'].append(dict(name='Ondine',skin=0,mesh=0))
        j['buffers']=[dict(byteLength=len(self.buf))]
        meta=json.dumps(j,separators=(',',':')).encode();meta+=b' '*((-len(meta))%4)
        with tempfile.TemporaryDirectory() as folder:
            source=Path(folder)/'bind.glb'
            source.write_bytes(struct.pack('<4s4I',b'glTF',2,len(self.buf)+len(meta)+28,len(meta),0x4e4f534a)
                           +meta+struct.pack('<2I',len(self.buf),0x004e4942)+self.buf)
            subprocess.run(['node',Path(__file__).with_name('animate-ondine.mjs'),source,output],check=True)
        print(len(self.rest),'bones',output)

class Surface:
    def __init__(self):
        self.p=[];self.n=[];self.f=[];self.w=[];self.uv=[];self.c=[]

    def vertex(self,p,uv,w,n=(0,0,0),color=(1,1,1)):
        i=len(self.p)
        self.p.append(p);self.n.append(n);self.uv.append(uv);self.c.append(color)
        self.w.append(w if isinstance(w,dict) else {w:1})
        return i

    def quad(self,a,b,c,d,flip=False):
        self.f.extend([(a,c,b),(b,c,d)] if flip else [(a,b,c),(b,d,c)])

    def rows(self,m,n,fn,flip=False):
        start=len(self.p)
        for i in range(m+1):
            for k in range(n+1):
                fn(i/m,k/n)
                if i and k:
                    d=start+i*(n+1)+k
                    self.quad(d-n-2,d-n-1,d-1,d,flip)

    def primitive(self,writer,material):
        faces=np.asarray(self.f)
        p=np.asarray(self.p,dtype='f');n=np.asarray(self.n,dtype='f')
        # Use area-weighted normals across the surface, matching split
        # texture vertices and preserving supplied normals at the join.
        tri=p[faces]
        xyz=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
        _,inv=np.unique(p.round(6),axis=0,return_inverse=True)
        accum=np.zeros_like(p)
        for i in range(3):np.add.at(accum,inv[faces[:,i]],xyz)
        n=np.where((np.linalg.norm(n,axis=1)<.001)[:,None],accum[inv],n)
        n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-15)
        assert (np.linalg.norm(n,axis=1)>.97).all(),np.where(np.linalg.norm(n,axis=1)<.97)
        weights=np.zeros((len(p),len(writer.rest)))
        for i,w in enumerate(self.w):
            for j,v in w.items():weights[i,j]=v
        joints=np.argsort(-weights,axis=1)[:,:4]
        w=np.take_along_axis(weights,joints,axis=1)
        w=np.rint(255*w/w.sum(1,keepdims=True)).astype(int);w[:,0]+=255-w.sum(1)
        assert w.min()>=0
        attributes=dict(POSITION=writer.attr(p,'VEC3',min=p.min(0).tolist(),max=p.max(0).tolist()),
            NORMAL=writer.attr(n,'VEC3'),TEXCOORD_0=writer.attr(self.uv,'VEC2'),
            JOINTS_0=writer.attr(joints,'VEC4','u1'),WEIGHTS_0=writer.attr(w,'VEC4','u1',normalized=True))
        if np.asarray(self.c).min()<1:
            attributes['COLOR_0']=writer.attr(np.column_stack((np.rint(np.clip(self.c,0,1)*255),np.full(len(p),255))),'VEC4','u1',normalized=True)
        indices=writer.attr(faces.ravel(),'SCALAR','<u2' if len(p)<65536 else '<u4')
        return dict(attributes=attributes,indices=indices,material=material)

def forequarters(src,b):
    p,n,uv,faces,joints,weights=[array(src,b,i) for i in range(6)]
    faces=faces.ravel().reshape(-1,3)
    skin=np.zeros((len(p),28))
    for k in range(4):skin[np.arange(len(p)),joints[:,k]]+=weights[:,k]/255
    skin[:,1]+=skin[:,6:8].sum(1)+skin[:,18:].sum(1)
    skin=skin[:,:18];skin[:,6:8]=0
    fore=Surface();rim={};known={}
    def add(a,b):
        key=(min(a,b),max(a,b))
        if key in known:return known[key]
        a,b=key
        u=(cut-float(p[a,2]))/float(p[b,2]-p[a,2]) if a!=b else 0
        def between(data):return data[a]*(1-u)+data[b]*u
        v=between(p).astype(float);normal=unit(between(n))
        w=between(skin);x,y,z=v
        if a!=b:
            v[2]=cut
            rim[tuple(np.round(v,6))]=(v,normal)
        # Fade the ribs into a rigid ring. Both sides of the cut use
        # exactly the same position and spine influence.
        w*=smooth(z,cut+.017,.085);w[1]+=1-w.sum()
        for ankle in [11,16]:
            if np.argmax(w) in (ankle-1,ankle,ankle+1) and y<.148:
                hoof=1-smooth(y,.038,.093);cannon=smooth(y,.066,.149)
                w[:]=0;w[ankle-1:ankle+2]=[cannon,1-hoof-cannon,hoof]
        if y>.39 and z>cut+.016:
            limb=w[8:].sum()*(1-smooth(y,.354,.48))
            if w[8:].sum()>0:w[8:]*=limb/w[8:].sum()
            w[:8]=0
            neck=smooth(.84*(y-.535)+.6*(z-.156),-.142,.186)*smooth(z,-.225,.075)*smooth(y,.378,.56)
            head=smooth(max(.8*(z-.331)+.4*(y-.88),.81*(y-.88)),-.149,.023)*smooth(z,.086,.27)
            hair=smooth(y,.581,.768)*(1-smooth(z,.088,.269))
            tip=1-smooth(z,.01,.174)
            hair=max(hair,smooth(y,.633,.757)*(1-smooth(z,.0,.19)))
            w[4]=head*neck
            rest=1-w[4]
            w[6]=rest*hair*(1-tip);w[7]=rest*hair*tip
            w[3]=rest*(1-hair)*neck
            rest=rest*(1-hair)*(1-neck)
            w[2]=rest*smooth(y,.431,.591)*smooth(z,cut,.084)
            w[1]=rest-w[2]
            w[:8]*=1-limb
        i=fore.vertex(v,between(uv),{k:t for k,t in enumerate(w) if t>0},normal)
        known[key]=i
        return i
    flags=p[:,2]>=cut
    for tri in faces[flags[faces].any(1)]:
        indices=[]
        for k in range(3):
            a,b=tri[k],tri[(k+1)%3]
            if flags[a]:indices.append(add(a,a))
            if flags[a]!=flags[b]:indices.append(add(a,b))
        for k in range(2,len(indices)):fore.f.append([indices[0],indices[k-1],indices[k]])
    # Diffuse influences along the sculpted surface across UV boundaries.
    # Keep the seam, the hoof capsules and the face rigid.
    from scipy.sparse import coo_matrix
    points,first,indices=np.unique(np.round(fore.p,6),axis=0,return_index=True,return_inverse=True)
    tri=indices[np.asarray(fore.f)]
    a,c=tri.ravel(),np.roll(tri,1,axis=1).ravel()
    inv=1/np.maximum(.002,np.linalg.norm(points[a]-points[c],axis=1))
    graph=coo_matrix((inv,(a,c)),shape=(len(points),len(points))).tocsr()
    graph=graph+graph.T
    graph=graph.multiply(1/np.maximum(graph.sum(1),1)).tocsr()
    W=np.zeros((len(points),18))
    for i,k in enumerate(first):
        for bone,f in fore.w[k].items():W[i,bone]=f
    x,y,z=points.T
    mobile=(y>.131)&(z>cut+.018)&(z<.345)
    for _ in range(7):W[mobile]=.37*W[mobile]+.63*(graph@W)[mobile]
    fore.w=[{j:f for j,f in enumerate(w) if f>0} for w in W[indices]]
    return fore,list(rim.values())

# All the rest dimensions are relative to the original standing height.
# The waves are rotations on the bound spine. A relaxed S remains at rest.
profile=CubicSpline([0,.07,.17,.31,.49,.64,.78,.90,1],
    [[-.013,.542,.113,.107],[-.012,.551,.108,.102],[-.009,.563,.103,.094],
     [-.004,.582,.093,.081],[0,.565,.073,.062],[0,.522,.052,.047],
     [0,.503,.036,.033],[0,.518,.023,.023],[0,.548,.014,.014]])

def line(t):
    x,y,_,_=profile(t)
    return np.array([x,y,cut-length*t])

def between(a,b,t):
    t=min(1,max(0,t))
    return {a:1-t,b:t}

def chain(bones,t):
    u=min(len(bones)-1,max(0,t*(len(bones)-1)))
    i=min(len(bones)-2,int(u))
    return between(bones[i],bones[i+1],u-i)

def caudal(writer,rim):
    skin=Surface();bones=[1]
    for k in range(12):
        bones.append(writer.bone('Swim%02d'%k,bones[-1],line(k/12)))
    def weight(t):return chain(bones,t)
    # Order the true cut vertices, preserving the one-to-one seam even at
    # duplicated UVs. Stitch them to the finer rows by angular position.
    def angle(point):
        x,y=point[0][:2]-line(0)[:2]
        return (atan2(x,-y)/TAU)%1
    rim.sort(key=angle)
    angles=[angle(p) for p in rim]
    assert .01<max(np.diff(angles))<.085
    for (v,n),a in zip(rim,angles):skin.vertex(v,[0,a],1,n)
    skin.vertex(rim[0][0],[0,angles[0]+1],1,rim[0][1])
    ntheta,nrings=132,146
    prev=list(range(len(rim)+1))
    for j in range(1,nrings+1):
        t=j/nrings
        x,y,rx,ry=profile(t)
        row=[]
        for k in range(ntheta+1):
            a=angles[0]+k/ntheta;r=TAU*a
            # Very shallow relief at the margins catches moving light on
            # the silhouette too, in addition to the texture's finer ridges.
            n=31*t+15*t**3+.28*cos(r)
            height=0
            for owner in [int(n)-1,int(n),int(n)+1]:
                across=(a*22+owner*.5+.5)%1-.5
                edge=owner+1.13*sqrt(1-(across/.59)**2)-n
                if edge>=0:
                    height=.0013*smooth(t,.02,.162)*(1-.79*t)*cos(min(1,edge)*pi)
                    break
            v=np.array([x+(rx+height)*sin(r),y-(ry+height)*cos(r),cut-length*t])
            if j<12:
                u=smooth(t,.002,.082)
                i=np.searchsorted(angles,a,side='right')-1
                left,right=rim[i][0],rim[(i+1)%len(rim)][0]
                end=angles[i+1] if i+1<len(rim) else angles[0]+1
                origin=left+(right-left)*((a-angles[i])/(end-angles[i]))
                v[:2]+=((1-u)*(origin-line(0)-[.113*sin(r),-.107*cos(r),0]))[:2]
            row.append(skin.vertex(v,[t,a],weight(t)))
        if j==1:
            l=r=0
            while l<len(rim) or r<ntheta:
                if r==ntheta or l<len(rim) and (l+1<len(rim) and angles[l+1]<=angles[0]+(r+1)/ntheta):
                    skin.f.append([prev[l],row[r],prev[l+1]]);l+=1
                else:
                    skin.f.append([prev[l],row[r],row[r+1]]);r+=1
        else:
            for i in range(ntheta):skin.quad(prev[i],prev[i+1],row[i],row[i+1],True)
        prev=row
    # Last ring closes inside the fluke peduncle.
    cap=skin.vertex(line(1)-[0,0,.026],[1,.5],bones[-1])
    for i in range(ntheta):skin.f.append([prev[i],cap,prev[i+1]])
    writer.add(skin,dict(name='Moonlit scales',normalTexture={**writer.texture('PearlRelief'),'scale':.82},
        pbrMetallicRoughness=dict(baseColorTexture=writer.texture('Opaline'),metallicRoughnessTexture=writer.texture('ScaleFinish'))))
    return bones

# Profile sweeps are built in arc order. Parallel transport preserves
# the narrow piping around a turn without flipping its surface normal.
def tube(surface,fn,radius,m=36,n=6,tint=(1,1,1)):
    last=None
    def at(t,w):
        nonlocal last
        p,weight=fn(t)
        if w==0:
            tangent=unit(fn(min(1,t+.001))[0]-fn(max(0,t-.001))[0])
            if last is None:last=[np.eye(3)[np.argmin(abs(tangent))],None]
            a=unit(last[0]-np.dot(tangent,last[0])*tangent)
            last=[a,np.cross(tangent,a)]
        norm=cos(TAU*w)*last[0]+sin(TAU*w)*last[1]
        surface.vertex(p+radius(t)*norm,[t,w],weight,norm,tint)
    surface.rows(m,n,at)

def bead(surface,p,r,weight,color=(1,1,1),n=9):
    def at(u,v):
        a=TAU*v;b=pi*(.001+.998*u)
        norm=np.array([cos(a)*sin(b),cos(b),sin(a)*sin(b)])
        surface.vertex(p+r*norm,[u,v],weight,norm,color)
    surface.rows(n//2+1,n,at)

def fin_shapes(writer,bones):
    fins=Surface();edge=Surface();jewels=Surface()
    for side,suffix in [(1,'High'),(-1,'Low')]:
        # Two lobes, each with its own four-joint bending chain. They
        # overlap the caudal peduncle along the last two spine sections.
        heights=CubicSpline([0,.12,.29,.46,.68,.84,.95,1],
            [[-.011,.003],[-.004,.04],[-.009,.15],[.002,.247],[.068,.313],
             [.217,.364],[.301,.347],[.263,.264]])
        if side<0:
            heights=CubicSpline([0,.11,.27,.46,.61,.79,.945,1],
                [[-.011,.004],[-.002,.032],[.006,.121],[.019,.23],[.068,.274],
                 [.156,.287],[.243,.337],[.35,.351]])
        def shape(u,v):
            # Curl the upper point down and the lower one slightly out.
            a,b=heights(u);arch=sin(pi*u)
            pleat=sin(v*26*pi+u*.77)+.24*cos(v*52*pi-u*2.1)
            x=(.014*sin(9*u-3*v)+.025*(v-.5)+.00265*pleat)*arch+.011*side*u
            y=.531+.037*u+side*(a+v*(b-a))
            wave=sin(27.5*u+side)*.007+sin(54*u)*.002
            y+=side*(v-.5)*2*wave*arch
            span=.612 if side>0 else .593
            z=-.84-u*span+(.084*(v-.5)-.014*cos(u*pi*3))*arch
            return np.array([x,y,z])
        # Each guide is an actual center of rotation. The perimeter wire
        # and the surface share the same interpolation across joints.
        row=[bones[-1]]
        for k,u in enumerate([.181,.389,.592,.796]):
            row.append(writer.bone('Fluke'+suffix+str(k),row[-1],shape(u,.5)))
        def weight(u):
            if u<.17:return between(bones[-2],bones[-1],.63+.37*u/.17)
            return chain(row,(u-.17)/.817)
        def point(u,v):return shape(u,v),weight(u)
        def film(u,v):
            p,w=point(u,v)
            fins.vertex(p,[u,v],w)
        fins.rows(68,58,film,side<0)
        for v in [0,1]:
            tube(edge,lambda t:point(t,v),lambda t:.00145+.00118*sin(t*pi),70,7)
        for k in range(1,9):
            v=k/9
            tube(jewels,lambda t:point(t,v),lambda t:.00044+.00064*(1-t),44,4,
                 (1,.7+.26*v,.83+.15*(k%2)))
        # Pendant pearls just inside the rippled outer margin.
        for k in range(8):
            t=.285+.079*k
            p,w=point(t,.971)
            bead(jewels,p,.0022+.00123*sin(k*2.462),w,n=7)

    # A scalloped dorsal sail follows the spine. The rays lean back and
    # alternate in height, just below the free-flowing mane.
    def sail(u,v):
        t=.006+.86*v
        x,y,rx,ry=profile(t)
        wave=(.51+.49*cos(v*TAU*9.5))**2
        h=.022+.061*(.5+.5*cos(5*(v-.25)))+.017*wave
        h*=sin(pi*(.001+.998*v))**.5
        p=np.array([x+u*.0075*sin(v*TAU*9.5),y+ry-.009+u*h,
                    cut-length*t-.077*u*sin(pi*v)**.5])
        return p,chain(bones,t+.025*u)
    def sail_vertex(u,v):
        p,w=sail(u,v)
        fins.vertex(p,[v,u],w)
    fins.rows(9,135,sail_vertex)
    tube(edge,lambda t:sail(1,t),lambda t:.00132+.00057*sin(t*pi),135,5)
    for k in range(1,10):
        tube(jewels,lambda u:sail(u,k/9.5),lambda u:.0014-.00084*u,8,4,(1,.88,1))

    # Pectoral fins sweep behind the two forelegs and away from the
    # barrel. The tips change pitch a moment after the roots.
    for side,label in [(-1,'L'),(1,'R')]:
        def shape(u,v):
            arch=sin(pi*u)**.73*(1.27-.56*u)
            w=2*v-1
            x=-.012+side*(.097+.171*u+.027*arch+.018*w*arch)
            y=.50-.234*u+.061*w*arch+.09*u**4+.005*arch*sin(v*46+3*u)
            z=.164-.197*u-.026*w*arch-.085*u**4
            return np.array([x,y,z])
        p=writer.bone('Pectoral'+label,1,shape(0,.5))
        q=writer.bone('Pectoral'+label+'Tip',p,shape(.48,.5))
        def point(u,v):return shape(u,v),between(p,q,smooth(u,.23,.87))
        def film(u,v):
            p,w=point(u,v)
            fins.vertex(p,[u,v],w)
        fins.rows(26,24,film,side>0)
        for z in [0,1]:
            tube(edge,lambda t:point(t,z),lambda t:.0013+.00093*sin(t*pi),32,5)
        for k in range(1,6):
            tube(jewels,lambda t:point(t,k/6),lambda t:.0013-.00064*t,22,4)

    # Pearl stars sit just behind the ears, bound to the skull.
    for side in [-1,1]:
        root=np.array([-.026+side*.067,.886,.336])
        def star(t,u):
            a=u*TAU+.44
            radius=.042*(.48+.52*(.5+.5*cos((a+.277*t)*5))**2)*(.001+.999*t)
            x=side*(.015*(1-t)+.004*cos(5*a)*sin(t*pi))
            return root+np.array([x,radius*cos(a),radius*sin(a)])
        def surface(u,v):
            f=.84+.16*sin(5*v*TAU)
            jewels.vertex(star(u,v),[u,v],4,color=(1,.72+.24*f,.73+.24*u))
        jewels.rows(7,65,surface,side>0)
        tube(edge,lambda u:(star(1,u),4),lambda t:.00153,80,5)
        bead(jewels,root+[side*.016,0,0],.0093,4,(.41,1,1),15)
        for i in range(5):
            for u in [.42,.64,.812]:
                p=star(u,i/5-.277*u/TAU)
                bead(jewels,p+[side*.002,0,0],.0024*(1.3-u*.63),4)
        for i in range(6):
            a=i*pi/15
            p=root+[side*.001,-.028-.043*sin(a),-.005-.081*a]
            bead(jewels,p,.0049-.0004*i,4,(1,.91,.78))
    writer.add(fins,dict(name='Opal fins',doubleSided=True,alphaMode='BLEND',
        normalTexture={**writer.texture('FinRelief'),'scale':.51},
        pbrMetallicRoughness=dict(baseColorTexture=writer.texture('SilkenVeins'),metallicFactor=.135,roughnessFactor=.28)))
    writer.add(edge,dict(name='Champagne edging',doubleSided=True,
        pbrMetallicRoughness=dict(baseColorFactor=[1,.58,.214,1],metallicFactor=.47,roughnessFactor=.268)))
    writer.add(jewels,dict(name='Seed pearls',doubleSided=True,
        pbrMetallicRoughness=dict(baseColorFactor=[1,.946,.96,1],metallicFactor=.16,roughnessFactor=.22)))

def main():
    raw=(assets/'nereid.glb').read_bytes()
    size=struct.unpack_from('<I',raw,12)[0]
    src=json.loads(raw[20:20+size]);b=raw[28+size:]
    writer=Writer(src,b)
    skin,rim=forequarters(src,b)
    src['materials'][0]['name']='Sea foam'
    writer.add(skin)
    bones=caudal(writer,rim)
    fin_shapes(writer,bones)
    writer.write()

if __name__=='__main__':main()

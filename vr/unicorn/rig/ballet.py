# Fit the approved 96k triangle Ondine to a new skeleton. All fitting
# coordinates are in the source sculpture's frame before recentering.
import numpy as np,json,struct
from pathlib import Path
from scipy.sparse import coo_matrix,csgraph
from scipy.spatial.transform import Rotation
import sys

class Sculpture:
    def __init__(self,path):
        self.path=Path(path)
        raw=self.path.read_bytes()
        n=struct.unpack_from('<I',raw,12)[0]
        self.j=json.loads(raw[20:20+n]);self.buf=bytearray(raw[28+n:])
        self.primitive=self.j['meshes'][0]['primitives'][0]
        self.attr=self.primitive['attributes']
        self.p=self.get(self.attr['POSITION']).copy()
        self.n=self.get(self.attr['NORMAL']).copy()
        self.idx=self.get(self.primitive['indices']).reshape(-1,3).copy()
    def get(self,i):
        a=self.j['accessors'][i];v=self.j['bufferViews'][a['bufferView']]
        dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        w=np.dtype(dt).itemsize;k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        return np.ndarray((a['count'],k),dt,self.buf,v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',w*k),w))
    def add(self,data,kind,component,**options):
        data=np.ascontiguousarray(data)
        self.buf.extend(bytes(-len(self.buf)%4))
        v=dict(buffer=0,byteOffset=len(self.buf),byteLength=data.nbytes)
        self.j["bufferViews"].append(v)
        self.buf.extend(data.tobytes())
        access=dict(bufferView=len(self.j["bufferViews"])-1,componentType=component,type=kind,count=len(data),**options)
        self.j["accessors"].append(access)
        return len(self.j["accessors"])-1
    def write(self,path):
        self.buf.extend(bytes(-len(self.buf)%4))
        self.j["buffers"][0]["byteLength"]=len(self.buf)
        self.get(self.attr['POSITION'])[:]=self.p
        self.get(self.attr['NORMAL'])[:]=self.n
        self.j['accessors'][self.attr['POSITION']].update(min=self.p.min(0).tolist(),max=self.p.max(0).tolist())
        meta=json.dumps(self.j,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
        raw=struct.pack('<4s4I',b'glTF',2,len(meta)+len(self.buf)+28,len(meta),0x4e4f534a)+meta+struct.pack('<2I',len(self.buf),0x004e4942)+self.buf
        Path(path).write_bytes(raw)
    def faces(self):
        pos,ix=np.unique(self.p.round(6),axis=0,return_inverse=True)
        tri=ix[self.idx];edges=tri.flatten();targets=np.roll(tri,1,axis=1).flatten()
        graph=coo_matrix((np.ones(len(edges)),(edges,targets)),shape=(len(pos),len(pos))).tocsr()
        return pos,ix,graph+graph.T
def big(sel):
    n,grp=csgraph.connected_components(graph[sel][:,sel])
    picked=np.zeros(len(sel),bool);picked[sel]=grp==np.argmax(np.bincount(grp))
    return picked
def smooth(a,x0,x1):
    u=np.clip((a-x0)/(x1-x0),0.,1.)
    return u*u*(3-2*u)
def neighbors(p,graph):
    a,b=graph.nonzero()
    length=np.linalg.norm(p[a].astype(float)-p[b],axis=1)
    adj=coo_matrix((1/np.maximum(.0016,length),(a,b)),shape=graph.shape).tocsr()
    return adj.multiply(1/np.maximum(adj.sum(axis=1),1)).tocsr()
def rotate_norms(geometry,old,new,seams):
    idx=seams[geometry.idx]
    def normals(vertices):
        a,b,c=vertices[idx].transpose(1,0,2);fn=np.cross(b-a,c-a)
        out=np.zeros_like(vertices)
        for k in range(3):np.add.at(out,idx[:,k],fn)
        return out/np.maximum(np.linalg.norm(out,axis=1,keepdims=True),1e-12)
    pre,post=normals(old),normals(new)
    crossed=np.cross(pre,post);dot=np.einsum('ij,ij->i',pre,post)
    rot=np.column_stack((crossed,1+dot));rot[np.linalg.norm(rot,axis=1)<1e-7]=[0,0,0,1]
    geometry.n[:]=Rotation.from_quat(rot[seams]).apply(geometry.n)
    print('normal changes',np.round(np.percentile(dot,[0,.1,.4,.8,1]),2))
def curl():
    near=big((x<.022)&(z>.692)&(y>.166)&(y<.265))
    body=big((x<.016)&(z-x*.44>.78)&(y<.327)&(y>.18))
    hair=near|body
    hard=(near&(y<.255))|((z-.44*x>.801)&hair&(y<.281))
    limit=hair|((z-.44*x>.762)&(y>.23)&(x<.008)&(y<.34))
    f=hair*1.
    for i in range(48):
        f=.23*f+.77*(adjacent@f);f[hard]=1;f[~limit]=0
    return f

# Work on the welded graph, so every copy along UV seams receives the
# same joint palette, rest position and material masks.
model=Sculpture(sys.argv[1])
p,seams,graph=model.faces()
p=p.astype(float)
x,y,z=p.T
assert len(p)==47920 and len(model.idx)==96000, 'Expected the approved Pearl Lagoon sculpt'
adjacent=neighbors(p,graph)
forelock=curl()
q=p+(forelock*(1-smooth(y,.226,.324)))[:,None]*np.array([-.061,-.012,-.039])
# Take only the sculpted lash ridges back into the curved orbit. The
# moving edge and the two highlights are projected by sea-silk.js. Use
# the welded surface graph to keep the nearby hair and flower separate.
zones=[]
for center,along,up,normal in [
    ([-8,248,766],[.919,-.238,.312],[.117,.924,.364],[-.41,-.394,.822]),
    ([80,269,720],[-.168,-.251,.953],[.109,.945,.309],[.976,-.165,.134])
]:
    d=p*1000-center
    r=np.hypot((d@along)/27,(d@up)/20)
    w=(1-smooth(r,.69,1.57))*(1-smooth(abs(d@normal),12,25))
    zones.append(w)
eyelid=np.maximum(zones[0],zones[1])*(1-smooth(forelock,.02,.24))
# Curvature smoothing happens once, before the bind matrices are saved.
for _ in range(18):
    q+=.61*eyelid[:,None]*(adjacent@q-q)
rotate_norms(model,p,q,seams)
offset=np.array([.008,.553,-.295])
model.p[:]=(q+offset)[seams]

# Bone landmarks are given in thousandths of a model unit.
nodes=[]
joints={}
pivots=[]
inverse=[]
def joint(name,parent,xyz):
    pos=offset+np.array(xyz,dtype=float)*.001
    delta=pos.copy()
    if parent:
        k=joints[parent]
        delta-=pivots[k]
        nodes[k].setdefault('children',[]).append(len(nodes))
    joints[name]=len(nodes)
    nodes.append(dict(name=name,translation=delta.tolist()))
    pivots.append(pos)
    matrix=np.eye(4);matrix[3,:3]=-pos
    inverse.append(matrix)
    return name
def chain(parent,names,pts):
    assert len(names)==len(pts)
    for name,pt in zip(names,pts):
        joint(name,parent,pt);parent=name
    return names
chain(None,['Root','Spine','Ribcage'],[[-8,-553,295],[-22,-58,475],[-29,-72,382]])
chain('Spine',['Neck','Atlas','Poll'],[[-17,-17,539],[-14,118,544],[-4,234,650]])
joint('Jaw','Poll',[21,210,703])
lock=joint('Forelock','Poll',[-32,307,766])
crest=chain('Neck',['Crest']+['Mane'+str(k) for k in range(7)],
           [[-16,236,547],[-38,214,461],[-45,228,380],[-42,212,300],[-35,219,210],
            [-27,201,126],[-16,186,42],[-7,200,-38]])
# A little independent motion in the ears keeps a greeting readable.
for name,pt in [('EarL',[-54,353,726]),('EarR',[49,368,696])]:joint(name,'Poll',pt)

armPoints=[
 [[-66,-23,580],[-68,-70,665],[-66,-39,773],[-64,-134,858],[-59,-207,900]],
 [[33,-30,572],[41,-118,628],[43,-197,765],[41,-302,838],[42,-377,868]]
]
arm=[]
for side,pts in zip('LR',armPoints):
    names=['Fore'+side+'_'+name for name in ['Shoulder','Elbow','Carpus','Fetlock','Hoof']]
    arm.append(chain('Spine',names,pts))
petal=chain('Spine',['Pectoral','PectoralTip','PectoralEdge'],[[64,-128,559],[76,-180,507],[79,-242,420]])
# Follow the resting S of the tail instead of binding around a straight rod.
path=[[-29,-85,357],[-32,-71,297],[-34,-65,237],[-33,-44,177],[-34,-33,117],
      [-33,-38,57],[-32,-45,-3],[-29,-77,-63],[-24,-114,-123],[-21,-132,-183],
      [-19,-127,-243],[-14,-109,-303],[-6,-88,-363],[6,-62,-423]]
tail=chain('Ribcage',['Swim%02d'%i for i in range(len(path))],path)
lobes=[]
for sign,name in [(1,'High'),(-1,'Low')]:
    lobes.append(chain(tail[-1],['Fluke'+name+str(k) for k in range(6)],
        [[19,-39,-471],[31,-40+sign*57,-540],[47,-46+sign*117,-613],
         [54,-48+sign*175,-684],[57,-46+sign*242,-755],[55,-49+sign*301,-840]]))

W=np.zeros((len(p),len(nodes)),float)
def mix(names,u,amount=1):
    # Interpolate each pair of adjacent joints with continuous velocity.
    uv=np.clip(u,0,len(names)-1)
    k=np.minimum(uv.astype(int),len(names)-2)
    t=uv-k
    v=.48*t+.52*t*t*(3-2*t)
    blend=np.broadcast_to(np.asarray(amount,float),(len(p),))
    W[:]*=1-blend[:,None]
    ids=np.array([joints[key] for key in names])
    i=np.arange(len(p))
    W[i,ids[k]]+=blend*(1-v)
    W[i,ids[k+1]]+=blend*v
def segment(points):
    # Closest point on the bent foreleg in the original pose.
    best=np.full(len(p),1.e4);param=np.zeros(len(p))
    pts=np.asarray(points)*.001
    for k,(a,b) in enumerate(zip(pts,pts[1:])):
        u=np.clip((p-a)@(b-a)/np.dot(b-a,b-a),0,1)
        dist=np.linalg.norm(p-a-u[:,None]*(b-a),axis=1)
        param[dist<best]=k+u[dist<best]
        best=np.minimum(best,dist)
    return param
mix(['Spine','Ribcage']+tail,(.383-z)/.06+1.31)
d=-z-.432
fluke=(.81*d+.465*np.abs(y+.039))
# Beyond the split the same elevation can belong to either lobe. Sort
# the two by connectivity, not by height or distance to a straight axis.
deep=z<-.548
part=big(deep)
high=part if np.mean(y[part])>0 else deep&~part
top=smooth(y,-.091,.004)
blend=1-smooth(z,-.64,-.554)
top=blend*high+(1-blend)*top
bend=smooth(-z,.386,.523)
parent=W.copy()
mix(lobes[0],fluke/.094-.409)
upper=W.copy()
mix(lobes[1],fluke/.094-.409)
W[:]=parent*(1-bend)[:,None]+(upper*top[:,None]+W*(1-top)[:,None])*bend[:,None]
# Locate the pectoral and two forelegs by surface adjacency so that the
# near shoulder can reach forward without pulling the underside of the fin.
fin=big((x>.049)&(y<-.134)&(z>.256)&(z<.603))
edge=smooth(x,.05,.071)*(1-smooth(y,-.184,-.109))*(1-smooth(z,.487,.589))*smooth(z,.289,.365)
fins=np.maximum(edge,fin*(1-smooth(y,-.217,-.135))*(1-smooth(z,.489,.583)))
mix(petal,(.524-z)*5.2+(-.15-y)*6.1,fins)
for side in [0,1]:
    s=1 if side else -1
    reach=smooth(z,.68,.757)
    gate=smooth(s*(x+.012),-.006,.014)*smooth(z,.553,.706)*(1-smooth(y,-.071+.055*reach,.023+.018*reach))
    gate*=1-fins
    u=segment(armPoints[side])
    end=smooth(z,.833,.88)*(1-smooth(y,-.202,-.149)) if side==0 else 1-smooth(y,-.368,-.323)
    mix(arm[side],u+.035+(4-u-.035)*end,gate)

# Separate the free curls from the dorsal fin even where their elevations
# overlap in profile. The sockets and muzzle remain on the poll as it bows.
mane=big((y>.0)&(z<.4)&(z>-.162))
# Extend the lock all the way to its floating tip along the welded
# surface. In profile it sits very close to the dorsal crest.
for k in range(7):
    mane|=((graph@mane.astype(float))>0)&(z<.381)&(y>-.052)
# The detached streamers and the curls on the nape approach from two
# directions. Their masks overlap before either can fall away.
hair=np.maximum(mane*(1-smooth(z,.343,.421)),smooth(y,.037,.121)*smooth(z,.247,.333))
hair=np.maximum(hair,smooth(y,.071,.093)*smooth(z,-.21,-.118))
crown=(1-smooth(z,.384,.553))
blend=smooth(y,.155,.262)
crown+=blend*((1-smooth(z,.325,.602))-crown)
mane=hair*crown*(1-smooth(z,.288,.369)*(1-smooth(y,.029,.125)))
base=y-.043*smooth(z,.541,.672)
neck=smooth(base,-.041,.094)+smooth(base,.053,.185)+smooth(base,.146,.278)
area=smooth(z,.269,.345)*smooth(y,-.105,.026)
area*=1-smooth(z,.543,.649)*(1-smooth(y,-.008,.104))
mix(['Spine','Neck','Atlas','Poll'],neck,area)
chin=big((z>.683)&(y>.082)&(y<.199))
head=np.maximum(smooth(z,.536,.67)*smooth(y,.131,.186),chin*1.)
mix(['Poll','Jaw'],(1-smooth(y+.62*(z-.72),.123,.155))*smooth(z,.678,.747),head)
mix(crest,(.497-z)/.091-.47,mane)
for name,center in [('EarL',-.054),('EarR',.056)]:
    ear=(1-smooth(abs(x-center),.016,.039))*smooth(y,.342,.402)*smooth(z,.665,.706)*(1-smooth(z,.757,.795))
    mix(['Poll',name],ear,ear)
mix(['Poll','Forelock'],np.ones(len(p)),forelock*(1-smooth(y,.229,.316)))

# Smooth along the skin, with fixed interior regions in the hoof, the
# open eye, the muzzle and each lobe. Never diffuse between nearby folds.
face=(y>.171)&(z>.681)
stable=(face&~(forelock>.001))|(y<-.392)|((z>.89)&(y<-.176))
amount=np.where(stable,0,.69)[:,None]
for _ in range(26):
    W+=amount*((adjacent@W)-W)
# Crossfade the smallest remaining influence against the first omitted
# joint. Store four normalized 16-bit influences with an exact unit sum.
nearest=np.argsort(-W,kind='stable')[:,:5]
w=np.take_along_axis(W,nearest,axis=1)
first=w[:,:4]
v=first*smooth(first-w[:,4:],0,np.maximum(.000001,w[:,4:]*1.10))
np.copyto(v,first,where=(v.sum(axis=1)<1e-6)[:,None])
t=np.rint(v/v.sum(axis=1,keepdims=True)*65535).astype(np.int32)
t[:,0]+=65535-t.sum(1)
j=nearest[:,:4].copy()
j[t==0]=0
assert np.min(t)>=0 and np.max(t)<=65535
# Masks stay in bind space for the pearl shader, the hair curl and the
# two separately projected lids. They are never sampled in camera space.
zone=np.stack([forelock, np.clip(fins+bend,0,1),smooth(.518-z,0,.32)*(1-mane),mane],axis=1)
attr=model.attr
attr['JOINTS_0']=model.add(j[seams].astype('u1'),'VEC4',5121)
attr['WEIGHTS_0']=model.add(t[seams].astype('<u2'),'VEC4',5123,normalized=True)
attr['_ZONE']=model.add(np.rint(zone[seams]*255).astype('u1'),'VEC4',5121,normalized=True)
skin=dict(name='The Pearl Lagoon ballet',joints=list(range(len(nodes))),skeleton=0,
          inverseBindMatrices=model.add(np.array(inverse,dtype='<f4'),'MAT4',5126))
nodes.append(dict(name='Ondine',mesh=0,skin=0))
model.j.update(nodes=nodes,skins=[skin],scenes=[dict(nodes=[0,len(nodes)-1])],scene=0)
model.j['meshes'][0]['name']='Pearl dancer'
model.j['materials'][0]['name']='Sea silk'
model.write(sys.argv[2])
print(len(nodes)-1,'bones,',len(j),'welded positions,',len(seams),'vertices,',len(model.idx),'triangles')

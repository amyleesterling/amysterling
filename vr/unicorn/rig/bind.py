import json,struct,sys,numpy as np
from scipy.sparse import coo_matrix,csgraph
def read(id):
 raw=open('originals/'+id+'.glb','rb').read()
 n=struct.unpack_from('<I',raw,12)[0]
 j=json.loads(raw[20:20+n]);buf=bytearray(raw[28+n:])
 def array(i,k,dtype):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
  w=np.dtype(dtype).itemsize
  return np.ndarray((a['count'],k),dtype,buf,v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',w*k),w))
 p=array(0,3,'f');p[:,1:]-=p[:,1:].min(0);p/=p[:,1].max()
 faces=array(3,1,'H' if j['accessors'][3]['componentType']==5123 else 'I').reshape(-1,3)
 verts,ix=np.unique(p.round(6),axis=0,return_inverse=True)
 tr=ix[faces];i,jj=tr.flatten(),np.roll(tr,1,axis=1).flatten()
 g=coo_matrix((np.ones(len(i)),(i,jj)),shape=(len(verts),len(verts))).tocsr()
 return j,buf,p,verts,ix,g+g.T
def parts(v,g,y):
 a=v[:,1]<y
 c,labels=csgraph.connected_components(g[a][:,a])
 return sorted([np.where(a)[0][labels==i] for i in range(c)],key=len,reverse=True)
from pathlib import Path
from scipy.optimize import linear_sum_assignment
from scipy.spatial import cKDTree
HERE=Path(__file__).parent
fits=json.loads((HERE/'landmarks.json').read_text())
def smooth(t,a,b):
 u=np.clip((t-a)/(b-a),0.,1.)
 return u*u*(3-2*u)
def bind(id):
 j,buf,p,v,ix,g=read(id)
 height,center,shoulder,poll,top,lip,dock,legs,eyeY,eyeZ,mid=fits[id]
 short=id in ('sprinkles','mallow')
 young=id in ('maribel','thistle','pip','cococurl','sunberry','sprout','cloudberry')
 # Weld UV splits only for computing skin fields. Find the four distinct
 # branches below the barrel and match them one-to-one to the measured feet.
 cut=.282 if short else .336 if young else .346
 groups=[q for q in parts(v,g,cut) if len(q)>32 and v[q,1].min()<.02]
 tips=np.array([np.median(v[q][v[q,1]<.058,::2],0) for q in groups])
 cost=np.linalg.norm(np.array(legs)[:,None,[0,3]]-tips,axis=2)
 _,order=linear_sum_assignment(cost)
 assert len(order)==4 and cost[np.arange(4),order].max()<.1,(id,tips,cost)
 groups=[groups[i] for i in order]
 # Geodesic distances to the four upper leg rings, with a falloff into
 # the shoulder and hip. Disconnected ornaments follow the nearest surface.
 r,c=g.nonzero();d=np.linalg.norm(v[r]-v[c],axis=1)
 graph=coo_matrix((d,(r,c)),shape=g.shape).tocsr()
 dist=np.array([csgraph.dijkstra(graph,indices=q,min_only=True) for q in groups])
 x,y,z=v.T
 limb=np.exp(-np.minimum(dist/.10,10)**2)
 limb*=1-smooth(dist,.014,.195 if not short else .142)
 limb/=np.maximum(limb.sum(0),1)
 for i,q in enumerate(groups):
  limb[:,q]=0;limb[i,q]=1
 # Keep the original stance but reduce the baked-in stagger so hind hooves
 # clear the forelegs, and bring every individual sole onto the same plane.
 for i,q in enumerate(groups):
  sole=np.min(v[q,1])
  y-=sole*limb[i]*(1-smooth(y,.08,.29))
  target=(legs[i-i%2][1]+legs[i-i%2+1][1])*.5
  delta=np.clip((target-tips[order[i],1])*.53,-.07,.07)
  z+=delta*limb[i]*(1-smooth(y,.085,.365))
 nodes=[];rest=[];fields=[]
 def joint(name,point,parent,weight):
  idx=len(nodes);point=np.array(point,dtype=float)
  local=point if parent is None else point-rest[parent]
  nodes.append(dict(name=name,translation=local.tolist()))
  if parent is not None:nodes[parent].setdefault('children',[]).append(idx)
  rest.append(point);fields.append(weight);return idx
 zero=np.zeros(len(v))
 body=1-limb.sum(0)
 tail=body*(1-smooth(z,dock-.065,dock+.035))* (1-smooth(y,.69,.76))
 body-=tail
 neck=body*smooth(y,.46,.667)*smooth(z+.48*y,shoulder+.062,shoulder+.27)
 body-=neck
 skull=neck*(smooth(y,.628,.741) if id=='sprinkles' else smooth(z+.19*y,poll+.084,poll+.19))
 crest=(neck-skull)*(1-smooth(z,poll-.13,poll-.012))*smooth(y,.56,.72)
 root=joint('Root',[mid,0,center],None,zero)
 spine=joint('Spine',[mid,.49,center],root,body*(1-smooth(y,.35,.56)))
 ribs=joint('Ribcage',[mid,.54,center],spine,body*smooth(y,.35,.56))
 n=joint('Neck',[mid,.535,shoulder],spine,neck-skull-crest)
 joint('Poll',[mid,top,poll],n,skull)
 joint('Crest',[mid,.757,shoulder],n,crest)
 tip=tail*(1-smooth(y,.22,.55))
 t=joint('Dock',[mid,.597,dock],spine,tail-tip)
 joint('Tail',[mid,.36,dock-.108],t,tip)
 for i,q in enumerate(groups):
  front=i<2
  label=['ForeL','ForeR','HindL','HindR'][i]
  upper,knee=(.36,.206) if short else (.414,.24) if young else (.438,.239)
  if not front: knee-=.014
  ankle=.098 if short else .093
  hoof=.048 if short else .043
  def section(h):
   a=v[q];band=a[np.abs(a[:,1]-h)<.021]
   if len(band)<4:band=a[np.argsort(abs(a[:,1]-h))[:10]]
   return (band.min(0)+band.max(0))*.5
  k=section(knee);foot=section(hoof);fet=section(ankle)
  # Elbow folds caudally, stifle cranially. The pastern slopes
  # forward of the fetlock. Bind rotations are identity in Y-up, Z-forward.
  sx=legs[i][0];baseZ=.63*k[2]+.37*legs[i][1]
  fetZ=.66*fet[2]+.34*(foot[2]-.023)
  points=[(upper+.123,baseZ+(.028 if front else -.012)),
          (upper,baseZ+(-.051 if front else .083)),(knee,k[2]),
          (ankle,fetZ),(hoof,fetZ+.022)]
  names=['Shoulder','Elbow','Carpus','Fetlock','Hoof'] if front else ['Hip','Stifle','Hock','Fetlock','Hoof']
  parent=spine
  rem=limb[i]
  for a,(h,pos) in enumerate(points):
   width=[.067,.047,.031,.018]
   w=rem*smooth(y,points[a+1][0]-width[a],points[a+1][0]+width[a]) if a<4 else rem
   parent=joint(label+'_'+names[a],[sx,h,pos],parent,w)
   rem=rem-w
 W=np.maximum(0,np.array(fields).T)
 # Diffuse weights along edges rather than between nearby legs or through
 # curls of hair. Keep rigid hoof capsules and exact sole heights.
 A=coo_matrix((1/np.maximum(.004,d),(r,c)),shape=g.shape).tocsr()
 A=A.multiply(1/np.maximum(A.sum(1),1)).tocsr()
 disconnected=np.isinf(dist).all(0)
 for _ in range(4):
  W=.56*W+.44*(A@W)
 if disconnected.any():
  nearest=cKDTree(v[~disconnected]).query(v[disconnected])[1]
  W[disconnected]=W[~disconnected][nearest]
 for i,q in enumerate(groups):
  rigid=q[y[q]<.057]
  W[rigid]=0;W[rigid,12+5*i]=1
 J=np.argsort(-W,axis=1)[:,:4];W=np.take_along_axis(W,J,axis=1)
 W=W/W.sum(1,keepdims=True)
 assert np.isfinite(W).all()
 W=np.rint(W*255).astype(int);W[:,0]+=255-W.sum(1)
 # Preserve the original UVs, vertex normals, indices and embedded PBR textures.
 p[:]=v[ix]-rest[0];nodes[0]['translation']=[0.,0.,0.]
 j['accessors'][0].update(min=p.min(0).tolist(),max=p.max(0).tolist())
 def add(data,kind,dt,ctype,**opts):
  while len(buf)%4:buf.append(0)
  view=dict(buffer=0,byteOffset=len(buf))
  raw=np.asarray(data,dtype=dt).tobytes()
  view['byteLength']=len(raw);buf.extend(raw)
  j['bufferViews'].append(view)
  j['accessors'].append(dict(bufferView=len(j['bufferViews'])-1,count=len(data),componentType=ctype,type=kind,**opts))
  return len(j['accessors'])-1
 attr=j['meshes'][0]['primitives'][0]['attributes']
 attr['JOINTS_0']=add(J[ix],'VEC4','u1',5121)
 attr['WEIGHTS_0']=add(W[ix],'VEC4','u1',5121,normalized=True)
 ibm=np.tile(np.eye(4),(len(nodes),1,1));ibm[:,3,:3]=rest[0]-np.array(rest)
 j['skins']=[dict(name=id+' armature',skeleton=0,joints=list(range(len(nodes))),inverseBindMatrices=add(ibm,'MAT4','<f4',5126))]
 nodes.append(dict(name=id,mesh=0,skin=0))
 j['nodes']=nodes;j['scenes']=[dict(nodes=[0,len(nodes)-1])];j['scene']=0
 j['buffers'][0]['byteLength']=len(buf)
 meta=json.dumps(j,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
 out=Path('bound');out.mkdir(exist_ok=True)
 (out/(id+'.glb')).write_bytes(struct.pack('<4s4I',b'glTF',2,len(meta)+len(buf)+28,len(meta),0x4e4f534a)+meta+struct.pack('<2I',len(buf),0x004e4942)+buf)
 print(id,[len(q) for q in groups],len(nodes)-1,'joints')
for name in sys.argv[1:] or fits:bind(name)

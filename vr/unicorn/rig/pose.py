import sys
import numpy as np,struct,json
from scipy.spatial.transform import Rotation
from pathlib import Path
def smooth(x):
 u=np.clip(x,0,1)
 return u*u*(3-2*u)
def transform(id,q):
 # Coordinates are measured in standing heights. Retain a rigid skull through
 # the face and horn, distributing the correction over the base of the neck.
 x,y,z=q.T
 if id=='maribel':
  # Her original portrait looks back across the left shoulder. Rotate the
  # standing pony into the gait frame, then carry the whole muzzle, ears,
  # flower and horn as a single unit, blending the turn through the mane.
  body=Rotation.from_euler('y',-.596)
  center=np.array([.064,0,.459])
  eyes=np.array([[.057,.757,.701],[.175,.792,.738]])
  axis=eyes[1]-eyes[0]
  square=Rotation.align_vectors([[1.,0,0]],[axis/np.linalg.norm(axis)])[0]
  face=Rotation.from_euler('yxz',[-.058,.012,.009])*square
  pos=body.apply(q-center)
  offset=body.apply(eyes.mean(0)-center)
  w=smooth((y-.382)/.289)*smooth((pos[:,2]+.205)/.219)
  delta=Rotation.from_rotvec(w[:,None]*(face*body.inv()).as_rotvec())
  return delta.apply(pos-offset)+offset+w[:,None]*([-.006,.776,.255]-offset)
 if id=='sprinkles':
  ang=-.847
  base=np.array([.155,.5,.356]);head=np.array([.163,.758,.45])
  r=Rotation.from_euler('zyx',[-.075,-.016,.054])
  d=np.array([0,.762,.103])
  w=smooth((y-.45)/.185)*smooth((.75*x+.66*z-.016)/.105)
  w=np.maximum(w,smooth((y-.53)/.145)*smooth((z-.24)/.075))
  body=Rotation.from_euler('y',ang).apply(q-base)+[0,.5,0]
  skull=r.apply(q-head)+d
  X,Y,Z=skull.T
  # Aim the eyes a little farther apart, rotate the muzzle up and round the cheeks.
  eye=np.exp(-((abs(X)-.052)/.031)**4-((Y-.759)/.036)**4)*smooth((Z-.033)/.05)
  nose=smooth((Z-.125)/.046)*smooth((.75-Y)/.05)
  X+=.012*eye*np.tanh(X/.014)+.0075*np.exp(-((X-.034)/.039)**4-((Y-.76)/.033)**4)*smooth((Z-.043)/.05)-.013*smooth((Y-.812)/.204)+.002*nose
  Y+=nose*(.013+np.abs(X)*.14)+.004*smooth((Z-.135)/.025)*smooth((.697-Y)/.025)
  Z-=.018*nose+.004*np.tanh(-X/.055)*eye
  return body+w[:,None]*(skull-body)
 def aim(left,right,pivot,yaw,roll,pitch,shift,start,rise):
  # Align the line through the eyes before pitching the head.
  direction=np.subtract(right,left)
  rotation=Rotation.align_vectors([[1.,0,0]],[direction/np.linalg.norm(direction)])[0]
  r=Rotation.from_euler('yxz',[yaw,pitch,roll])*rotation
  w=smooth((y-rise)/.19)*smooth((z-start)/.18)
  return Rotation.from_rotvec(w[:,None]*r.as_rotvec()).apply(q-pivot)+pivot+w[:,None]*shift
 if id=='sprout':
  x=x-(.148-.226*smooth((.7-z)/.4))
  x*=.55+.45*smooth((y-.18)/.31)
  q=np.column_stack((x,y,z))
  return aim([-.063,.84,.890],[.029,.804,.932],[-.012,.835,.841],-.115,-.082,-.155,[-.003,.01,.023],.622,.468)
 if id=='cloudberry':
  x=x-(.075-.126*smooth((.98-z)/.5))
  x*=.63+.37*smooth((y-.21)/.31)
  q=np.column_stack((x,y,z))
  out=aim([-.12,.753,1.407],[-.023,.679,1.456],[-.04,.75,1.30],-.10,-.14,-.394,[.015,.074,.012],.945,.35)
  # Shorten the original bowed outline and raise the poll.
  out[:,2]-=.153*smooth((out[:,2]-.92)/.57)
  out[:,1]+=.105*smooth((out[:,2]-.848)/.345)*smooth((out[:,1]-.45)/.28)
  return out
 if id=='sakurabloom':
  base=np.array([.36,0,.218])
  body=Rotation.from_euler('y',-1.44)
  tilt=Rotation.from_euler('zyx',[.246,-.33,-.132])
  pos=body.apply(q-base)
  w=smooth((y-.442)/.247)*smooth((pos[:,2]+.34)/.29)
  anchor=np.array([.518,.836,.30])
  offset=body.apply(anchor-base)
  blend=Rotation.from_rotvec(w[:,None]*(tilt*body.inv()).as_rotvec())
  out=blend.apply(pos-offset)+offset+w[:,None]*([0,.836,.226]-offset)
  out[:,0]*=.73+.27*smooth((y-.24)/.26)
  return out
 if id=='honeybee':
  q=np.column_stack((x-.023,y,z))
  return aim([-.101,.854,1.173],[-.039,.829,1.234],[-.057,.829,1.133],-.15,-.068,-.128,[.036,.01,.009],.909,.47)
 return q

def sockets(p,n):
 # Match the orbital surfaces in cylindrical head coordinates, preserving
 # lateral cheek contours and UV seams. Angle is measured from the muzzle.
 from scipy.interpolate import LinearNDInterpolator
 x,y,z=p.T
 angle=np.arctan2(abs(x),z-.610)
 radius=np.hypot(x,z-.610)
 left=(x<0)&(z>.598)&(angle<1.48)&(y>.69)&(y<.85)
 weight=(x>0)*smooth((y-.707)/.026)*smooth((.797-y)/.019)*smooth((.94-angle)/.24)*smooth((angle-.025)/.17)
 right=weight>0
 uv=np.column_stack((angle*.117,y))
 points,k=np.unique(uv[left],axis=0,return_index=True)
 orbit=LinearNDInterpolator(points,np.column_stack((radius,n))[left][k])(uv[right])
 w=np.where(np.isnan(orbit[:,0]),0,weight[right])
 r=(np.nan_to_num(orbit[:,0])-radius[right])*w
 x[right]+=np.sin(angle[right])*r
 z[right]+=np.cos(angle[right])*r
 n[right]+=(np.nan_to_num(orbit[:,1:])*[-1,1,1]-n[right])*w[:,None]
 n[right]/=np.linalg.norm(n[right],axis=1)[:,None]
Path('originals').mkdir(exist_ok=True)
for id in sys.argv[1:]:
 file='sugarplum' if id=='sprinkles' else id
 raw=Path('unposed',file+'.glb').read_bytes();n=struct.unpack_from('<I',raw,12)[0]
 j=json.loads(raw[20:20+n]);buf=bytearray(raw[28+n:])
 def arr(i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
  return np.ndarray((a['count'],3),'f',buf,v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',12),4))
 p=arr(0);norm=arr(1)
 q=p.astype(float);q[:,1:]-=q[:,1:].min(0);q/=q[:,1].max()
 out=transform(id,q)
 jac=np.stack([(transform(id,q+dx)-out)*1.e6 for dx in np.eye(3)*1.e-6],axis=1)
 nr=np.linalg.solve(jac,norm[:,:,None])[:,:,0]
 norm[:]=nr/np.linalg.norm(nr,axis=1)[:,None]
 assert np.all(np.linalg.det(jac)>0),id+' has an inverted transform'
 out[:,1:]-=out[:,1:].min(0);out/=out[:,1].max();p[:]=out
 if id=='sprinkles':sockets(p,norm)
 j['accessors'][0].update(min=p.min(0).tolist(),max=p.max(0).tolist())
 meta=json.dumps(j,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
 Path('originals',id+'.glb').write_bytes(struct.pack('<4s4I',b'glTF',2,len(meta)+len(buf)+28,len(meta),0x4e4f534a)+meta+struct.pack('<2I',len(buf),0x004e4942)+buf)

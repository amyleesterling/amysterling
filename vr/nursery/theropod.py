"""Adult tyrannosaur landmarks, in bind space relative to the hips."""
import numpy as np

# Each row has its own measurements. On both original sculptures the left
# leg steps out in front of the right, and the knees are above the belly.
# [lateral offset, hip z, knee y & z, ankle y & z, toe pad y & z, toe reach]
bind={
 'amber': [(-.187,.013,.413,.184,.209,.091,.054,.207,.073),
           (.139,-.028,.412,.033,.214,-.212,.054,-.170,.073)],
 'cobalt':[(-.2,.021,.424,.208,.216,.085,.057,.179,.076),
           (.177,-.016,.422,.085,.212,-.149,.057,-.118,.076)]
}

def smooth(v,lo,hi):
    a=np.clip((v-lo)/(hi-lo),0.,1.)
    return a*a*(3-2*a)

def hind(name,hip,top,x,y,z,joint,pelvis,weights):
    for j,row in enumerate(bind[name]):
        side,h,ky,k,ay,a,ty,t,pad=row
        key='Hind'+('R' if j else 'L')
        femur=joint(key+'Thigh',pelvis,(hip+h,top),side)
        tibia=joint(key+'Shin',femur,(hip+k,ky),side)
        ankle=joint(key+'Hock',tibia,(hip+a,ay),side)
        foot=joint(key+'Foot',ankle,(hip+t,ty),side)
        toes=joint(key+'Toes',foot,(hip+t+pad,ty*.58),side)
        # The boundary follows the groin upwards around the muscle. A blend
        # across the bend itself pins part of the knee to the torso.
        out=x*np.sign(side)
        thigh_axis=np.interp(y,[ay,ky,top],[a,k,h])
        width=out-abs(side)
        sidewall=smooth(width,-.16,.077)
        mass=1-smooth(y,.341+.113*sidewall,.44+.302*sidewall)
        span=1-smooth(abs(z-thigh_axis),.1,.262)
        mass*=1-smooth(y,.34,.49)*(1-span)
        mass*=1-smooth(y,.271,.43)*(1-smooth(out,0,.112))
        mass*=1-smooth(y,.25,.37)*(1-smooth(out,.002,.079))
        mass*=out>0
        weight=mass*(1-smooth(y,.262,.389)*smooth(z,.231,.385))
        # Blend skin in planes passing through the joint centres. Keep the
        # ankle bump and toe block distinct from the back of the shank.
        fem=smooth(y+.10*(z-k),ky-.078,ky+.071)
        shin=smooth(y-.07*(z-a),ay-.059,ay+.057)
        block=np.maximum(1-smooth(y,ty,ty+.069),
                         smooth(z-t,.012,.068)*(1-smooth(y,.103,.141)))
        digit=smooth(z,t+pad-.042,t+pad+.042)
        weights*=1-weight[:,None]
        weights[:,femur]=weight*fem
        weights[:,tibia]=weight*(1-fem)*shin
        weights[:,ankle]=weight*(1-shin)*(1-block)
        weights[:,foot]=weight*block*(1-digit)
        weights[:,toes]=weight*block*digit

def forelimbs(name,hip,doc,data,pts,pelvis,joint,weights):
    """Trace the surface from the fingers to the shoulder on each side.
    The narrow wrist lies right next to the throat in these models. A height
    mask there used to assign the same vertices to wrist, neck and head.
    Weld UV boundaries only in the temporary graph used to paint weights.
    """
    from heapq import heappush, heappop
    f=doc['accessors'][doc['meshes'][0]['primitives'][0]['indices']]
    start=doc['bufferViews'][f['bufferView']]['byteOffset']
    tris=np.frombuffer(data,'<u2' if f['componentType']==5123 else '<u4',f['count'],start).reshape(-1,3)
    cloud,index=np.unique(np.round(pts,5),axis=0,return_inverse=True)
    index=index.ravel()
    edges=index[tris[:,[0,1,1,2,2,0]]].reshape(-1,2)
    # Spread hip loading across the curved flank. Work in surface distance
    # so apposed skin on the inside of the legs stays independent.
    influence=weights[:,[5,6,10,11]]
    a,b=edges.T
    local=(cloud[:,1]>.214)&(cloud[:,1]<.766)&(abs(cloud[:,2])<.46)
    selected=local[a]&local[b]
    edges2=np.unique(np.sort(edges[selected],axis=1),axis=0)
    start,end=np.r_[edges2,edges2[:,::-1]].T
    start_set,source=np.unique(start,return_inverse=True)
    source=source.ravel()
    distance=np.linalg.norm(cloud[start]-cloud[end],axis=1)
    factor=1/np.maximum(distance,.002)
    factor/=np.bincount(source,factor)[source]
    area=cloud[start_set]
    s=(smooth(area[:,1],.228,.317)*(1-smooth(area[:,1],.63,.742))
         *(1-smooth(abs(area[:,2]),.326,.413)))[:,None]
    data=np.zeros((len(cloud),4))
    data[index]=influence
    for _ in range(48):
        average=np.stack([np.bincount(source,factor*v[end]) for v in data.T],axis=1)
        data[start_set]+=.56*s*(average-data[start_set])
    # Only borrow weight from the pelvis, never from the arms or tail.
    revised=data[index]
    budget=weights[:,pelvis]+influence.sum(1)
    revised*=np.minimum(1,budget/np.maximum(1e-7,revised.sum(1)))[:,None]
    weights[:,pelvis]=np.maximum(0,budget-revised.sum(1))
    weights[:,[5,6,10,11]]=revised
    edges=edges[(cloud[edges[:,0],2]>.215)&(cloud[edges[:,0],1]<.84)]
    edges=np.unique(np.sort(edges,axis=1),axis=0)
    adj=[[] for _ in cloud]
    lengths=np.linalg.norm(cloud[edges[:,0]]-cloud[edges[:,1]],axis=1)
    for (i,j),d in zip(edges,lengths):
        adj[i].append((j,d))
        adj[j].append((i,d))
    male=name=='cobalt'
    weights=np.pad(weights,((0,0),(0,6)))
    for side,label in [(-1,'L'),(1,'R')]:
        offset=-.008 if male else -.014
        def point(x,y,z):return np.array([offset+side*x,y,z])
        if male:
            tip=point(.124,.438,.54)
            chain=[point(.155,.619,.439),point(.164,.549,.478),point(.137,.502,.538)]
        else:
            tip=point(.12,.435,.49)
            chain=[point(.163,.604,.393),point(.161,.527,.437),point(.135,.477,.498)]
        parent=pelvis
        bones=[]
        for part,(x,y,z) in zip(('Arm','Elbow','Hand'),chain):
            parent=joint(label+part,parent,(z+hip,y),x)
            bones.append(parent)
        seed=np.argmin(np.linalg.norm(cloud-tip,axis=1))
        dist=np.full(len(cloud),np.inf)
        dist[seed]=0
        queue=[(0.,seed)]
        while queue:
            v,i=heappop(queue)
            if v>dist[i] or v>.33:continue
            for j,w in adj[i]:
                step=v+w
                if step<dist[j]:
                    heappush(queue,(step,j))
                    dist[j]=step
        d=dist[index]
        shoulder=smooth(d,.151,.261)
        elbow=smooth(d,.095,.165)
        wrist=smooth(d,.045,.098)
        # Keep the shoulder and humerus on the ribcage, outside the
        # cervical chain, even while dipping down for the nuzzles.
        cerv=smooth(d,.143,.317)
        weights*=(cerv*shoulder)[:,None]
        weights[:,pelvis]+=shoulder*(1-cerv)
        weights[:,bones[0]]=(1-shoulder)*elbow
        weights[:,bones[1]]=(1-shoulder)*(1-elbow)*wrist
        weights[:,bones[2]]=(1-shoulder)*(1-wrist)
    return weights

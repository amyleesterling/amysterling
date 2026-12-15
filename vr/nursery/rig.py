"""Build articulated glTF models from the original Meshy exports. Requires NumPy."""
import json
import struct
from pathlib import Path
import numpy as np

assets = Path(__file__).parent / 'assets'
# Hip, tail, neck base, middle neck, atlas (z,y), leg y levels, limb z coordinates.
# Coordinates in standing heights, measured from the tip of each animal's tail.
rex = {
    'cobalt': (1.49,1.03,(1.81,.695),(1.94,.746),(2.065,.804),
               (.651,.222,.060,.391),[(1.535,1.60,1.665),(1.422,1.363,1.342)]),
    'amber': (1.14,.78,(1.49,.69),(1.61,.74),(1.74,.78),
              (.635,.22,.056,.365),[(1.19,1.25,1.36),(1.045,.92,.94)]),
    'cinnamon': (1.05,.76,(1.32,.56),(1.38,.655),(1.415,.745),
                 (.35,.17,.043,.259),[(1.1,1.095,1.17),(1.07,.975,1.024)]),
    'pepper': (.88,.62,(1.09,.55),(1.16,.625),(1.22,.715),
               (.347,.173,.042,.263),[(.94,.974,1.047),(.875,.801,.817)]),
    'honey': (1.015,.72,(1.22,.54),(1.29,.65),(1.36,.735),
              (.354,.167,.044,.27),[(1.052,1.073,1.132),(1.01,.934,.942)])
}
fits = {
    **rex,
    'stripe': (1.38, 1, (1.81,.62),(1.93,.735),(1.97,.876),
               (.48,.28,.038,.395),[(1.43,1.405,1.57),(1.33,1.10,.97)]),
    'runner': (1.42,1.09,(1.80,.62),(1.92,.715),(1.94,.896),
               (.48,.28,.038,.395),[(1.48,1.425,1.54),(1.36,1.17,1.10)]),
    'chick': (.45,.20,(.59,.585),(.65,.665),(.688,.744),
              (.30,.153,.03,.22),[(.42,.36,.37),(.485,.48,.52)]),
    'crest': (.67,.42,(.944,.62),(1.028,.715),(1.07,.791),
              (.39,.17,.032,.30),[(.60,.52,.475),(.67,.675,.70)]),
    'calf': (.67,.4,(1.07,.535),(1.15,.56),(1.23,.58),
             (.375,.18,.047,.30),[(.67,.61,.59),(.72,.68,.69),(1.208,1.187,1.272),(1.29,1.27,1.38)]),
    'frill': (.86,.56,(1.27,.565),(1.36,.58),(1.45,.59),
              (.385,.18,.047,.30),[(.79,.836,.766),(.79,.836,.766),(1.395,1.37,1.45),(1.395,1.37,1.45)])
}

# In the original fits the middle landmark on bipeds is the visible hock.
# Add a forward knee under the feathered thigh and a hinge at the toe pads.
# Values are knee elevation, forward bow from the hip-hock line, toe offset.
articulated = {
    'cobalt': (.338,.094,.076),
    'amber': (.31,.067,.077),
    'cinnamon': (.245,.049,.074), 'pepper': (.246,.046,.069),
    'honey': (.25,.052,.07), 'chick': (.208,.034,.052),
    'stripe': (.364,.065,.07), 'calf': (None,None,.063)
}

def smooth(x,a,b):
    t = np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)

def rig(name,fit):
    hip,tail,base,mid,atlas,levels,rows = fit
    top,knee,foot,bottom = levels
    raw = (assets/(name+'.glb')).read_bytes()
    length = struct.unpack_from('<I', raw,12)[0]
    doc = json.loads(raw[20:20+length])
    data = bytearray(raw[28+length:])
    prim = doc['meshes'][0]['primitives'][0]['attributes']
    attr = doc['accessors'][prim['POSITION']]
    view = doc['bufferViews'][attr['bufferView']]
    pos = np.ndarray((attr['count'],3),'<f',data,
                     view.get('byteOffset',0)+attr.get('byteOffset',0),
                     strides=(view.get('byteStride',12),4))
    pos -= pos.min(0)
    pos /= pos[:,1].max()
    pos[:,0] -= pos[:,0].max()/2
    x,y,z = pos.T.copy()
    pos[:,2] -= hip
    if name in ('cinnamon','pepper','honey'):
        from down import soften
        soften(doc,data,pos,name,hip)
        x,y,z=pos.T.copy()
        z+=hip
    attr.update(min=pos.min(0).tolist(),max=pos.max(0).tolist())
    del pos
    if name in ('amber','cobalt'):
        from jaw import split_lips
        coords,lower_lip,oral,pivot,local = split_lips(doc,data,hip,name=='cobalt')
        x,y,z = coords.T.copy()
        z += hip
    nodes = doc['nodes']
    assert len(nodes)==1 and nodes[0]['mesh']==0
    nodes[0].update(skin=0,name=name)
    origins = []
    def joint(label, parent, zy, side=0):
        point = np.array([side,zy[1],zy[0]-hip])
        offset = point-origins[parent] if parent is not None else point
        if parent is not None:
            nodes[parent+1].setdefault('children',[]).append(len(nodes))
        nodes.append(dict(name=label,translation=offset.tolist()))
        origins.append(point)
        return len(origins)-1
    pelvis = joint('Pelvis',None,(hip,top))
    neck = joint('Neck',pelvis,base)
    upper = joint('UpperNeck',neck,mid)
    skull = joint('Skull',upper,atlas)
    fan = joint('Tail',pelvis,(tail,.56))
    kneecap,bow,pad = articulated.get(name,(None,None,None))
    per_leg = 3 + int(kneecap is not None) + int(pad is not None)
    weights = np.zeros((len(y),5+per_leg*len(rows)))
    # Keep the entire cranium (including beak, horns and crest) on one transform.
    if name in rex:
        # Cut across the cervical axis below the jaw, isolating the short arms.
        adult = name in ('amber','cobalt')
        slope = .16 if adult else .54
        s = z+slope*(y-atlas[1])
        cut = atlas[0] - (.014 if adult else .046)
        gate = smooth(y,.401,.701) if adult else smooth(y,.49,.602)
        if adult:
            # The underside of the snout is lower than the tops of the arms.
            # The arm mask must end at the neck, well behind the jaw joint.
            gate = np.maximum(gate,smooth(z,atlas[0]-.045,atlas[0]+.131))
        a,b,c = [smooth(s,cut-d-.108,cut-d)*gate for d in (.189,.10,0)]
    elif len(rows)==4:
        s = z+.24*(y-.53)
        cut = 1.19 if name=='calf' else 1.43
        a,b,c = [smooth(s,cut-d-.10,cut-d) for d in (.15,.075,0)]
    else:
        s = y+.31*(z-base[0])
        a,b,c = [smooth(s,v+.31*(u-base[0])-w,v+.31*(u-base[0])+w)
                 for (u,v),w in zip((base,mid,atlas),(.085,.057,.042))]
        gate = smooth(z,base[0]-.175,base[0]-.048)
        a,b,c = a*gate,b*gate,c*gate
        # End blending below the jawline, including the narrow beak tip.
        threshold = {'stripe':.845,'runner':.868,'crest':.774,'chick':.732}[name]
        c = smooth(y+.34*(z-atlas[0]),threshold-.066,threshold)*gate
        b,a = np.maximum(b,c),np.maximum(a,c)
        # The short-necked chick has a broad skull extending back over its spine.
        if name=='chick':
            c = np.maximum(c,smooth(y,.66,.742))
            b,a = np.maximum(b,c),np.maximum(a,c)
    if len(rows)==4:
        # Keep the underside of the frill and the moving shoulders separate.
        # Both beaks drop below the shoulder cutoff. Forward of the
        # forelegs, release that cutoff across the cheek, above the toes.
        cheek=.75 if name=='frill' else .81
        muzzle=smooth(z-hip,cheek-.12,cheek+.05)*smooth(y,.27,.35)
        gate=np.maximum(smooth(y,.335,.505),muzzle)
        a,b,c=a*gate,b*gate,c*gate
    weights[:,neck],weights[:,upper],weights[:,skull] = a-b,b-c,c
    weights[:,fan] = (1-a)*(1-smooth(z,tail-.12,tail+.12))
    weights[:,pelvis] = 1-a-weights[:,fan]
    side = np.where((name in ('runner','stripe')) & (y<.32),z<1.346,x>=0)
    limb = side.astype(int)
    if len(rows)==4:
        limb += 2*(z>(.92 if name=='calf' else 1.08))
    if name in ('amber','cobalt'):
        from theropod import hind
        hind(name,hip,top,x,y,z-hip,joint,pelvis,weights)
        rows = []
    for i,(h,k,f) in enumerate(rows):
        sel = (limb==i)&(y<bottom)&(z>min(h,k,f)-.24)&(z<max(h,k,f)+.29)
        lateral = float(np.median(x[sel & (abs(y-knee)<.023)]))
        label = ('Hind' if i<2 else 'Fore')+('R' if i%2 else 'L')
        thigh = joint(label+'Thigh',pelvis,(h,top),lateral)
        parent = thigh
        if kneecap is not None:
            forward = h+(k-h)*(top-kneecap)/(top-knee)+bow
            parent = joint(label+'Shin',thigh,(forward,kneecap),lateral)
        lower = joint(label+('Hock' if kneecap is not None else 'Shin'),parent,(k,knee),lateral)
        foot_joint = joint(label+'Foot',lower,(f,foot),lateral)
        blend_top = bottom if kneecap is None else max(bottom,kneecap+.052)
        if kneecap is not None:
            sel = (limb==i)&(y<blend_top)&(z>min(h,k,f)-.18)&(z<max(h,k,f)+.25)
        mix = (1-smooth(y,blend_top-.062,blend_top))*sel
        if kneecap is not None:
            # Fade toward the belly at the inner thigh, keeping both sides independent.
            mix *= 1-smooth(y,kneecap-.018,blend_top)*(1-smooth(abs(x),0,abs(lateral)*.75))
        if len(rows)==4:
            # Wrap each elbow without dragging the belly or the opposite foot.
            span=.167 if name=='frill' else .152
            axis=np.interp(y,[foot,knee,top],[f,k,h])
            mask=(limb==i)*(1-smooth(abs(z-axis),span,span+.085))
            inner=smooth(abs(x),.044,abs(lateral)*.75)
            mix=mask*(1-smooth(y,top-.135,top+.027))*(1-(1-inner)*smooth(y,.17,.26))
        high = smooth(y,knee-.032,knee+.032)
        low = 1-smooth(y,foot-.013,foot+.022)
        if len(rows)==4:
            high=smooth(y,knee-.052,knee+.054)
            low=1-smooth(y,foot+.007,foot+.068)
        weights *= 1-mix[:,None]
        weights[:,parent],weights[:,lower],weights[:,foot_joint] = mix*high,mix*(1-high-low),mix*low
        if kneecap is not None:
            weights[:,thigh] = mix*high*smooth(y,kneecap-.029,kneecap+.029)
            weights[:,parent] -= weights[:,thigh]
        if pad is not None:
            toe = joint(label+'Toes',foot_joint,(f+pad,foot*.55),lateral)
            weights[:,toe] = mix*low*smooth(z,f+pad-.032,f+pad+.026)
            weights[:,foot_joint] -= weights[:,toe]
    if name in rex:
        tip = joint('TailTip',fan,(tail*.48,.56))
        weights = np.pad(weights,((0,0),(0,1)))
        weights[:,tip] = weights[:,fan]*(1-smooth(z,tail*.34,tail*.61))
        weights[:,fan] -= weights[:,tip]
    if name in ('amber','cobalt'):
        jaw = joint('Jaw',skull,(pivot[2]+hip,pivot[1]),pivot[0])
        nodes[jaw+1]['extras'] = oral
        weights = np.pad(weights,((0,0),(0,1)))
        # The throat stretches over a broader area than the lip hinge.
        # Hold the posterior cheek shut. The flexible commissure and the
        # matching lining in mouth.js share the same weight curve.
        start,end = oral['flex']
        throat = 1-smooth(local[:,1],-.198,-.132)
        weights[:,jaw] = weights[:,skull]*smooth(local[:,2],start-.162*throat,end)*lower_lip
        weights[:,skull] -= weights[:,jaw]
        from theropod import forelimbs
        weights=forelimbs(name,hip,doc,data,coords,pelvis,joint,weights)
        nodes[pelvis+1]['extras']={'tyrannosaur':True}
    indices = weights.argsort(axis=1)[:,-4:][:,::-1]
    packed = np.take_along_axis(weights,indices,axis=1)
    if len(rows)==4 or name in ('amber','cobalt'):
        assert np.allclose(weights.sum(1),1) and packed.sum(1).min()>.86
        packed/=packed.sum(1,keepdims=True)
    assert weights.min()>-1e-5 and np.allclose(packed.sum(1),1)
    def append(array,kind,component):
        data.extend(bytes(-len(data)%4))
        doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=array.nbytes))
        data.extend(array.tobytes())
        doc['accessors'].append(dict(bufferView=len(doc['bufferViews'])-1,componentType=component,
                                     type=kind,count=len(array)))
        return len(doc['accessors'])-1
    prim['JOINTS_0'] = append(indices.astype('u1'),'VEC4',5121)
    prim['WEIGHTS_0'] = append(packed.astype('<f'),'VEC4',5126)
    if name=='cobalt':
        # A scalar mask follows the new split all the way round the jaw.
        # Hide the imprinted row of fangs underneath the articulated teeth.
        u,v,w=local.T
        seam=np.interp(w,*zip(*oral['curve']))
        band=(1-smooth(abs(v-seam+.012),.017,.039))*smooth(w,.141,.188)
        prim['_LIP'] = append(band.astype('<f'),'SCALAR',5126)
    inv = np.tile(np.eye(4,dtype='<f'),(len(origins),1,1))
    inv[:,3,:3] = -np.array(origins)
    doc['skins'] = [dict(joints=list(range(1,len(nodes))),skeleton=1,
                         inverseBindMatrices=append(inv,'MAT4',5126))]
    doc['scenes'][0]['nodes'].append(1)
    doc['buffers'][0]['byteLength'] = len(data)
    js = json.dumps(doc,separators=(',',':')).encode()
    js += b' '*(-len(js)%4)
    out = struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(data),len(js),b'JSON')
    (assets/'rigs'/(name+'.glb')).write_bytes(out+js+struct.pack('<I4s',len(data),b'BIN\0')+data)

if __name__=='__main__':
    (assets/'rigs').mkdir(exist_ok=True)
    for key,fit in fits.items():
        rig(key,fit)

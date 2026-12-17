"""Blender 4.3. Run blender -b -t 4 -P raptor_rig.py -- /path/to/work.
Reads models/{name}/{name}.glb from work. Write packed .blend and animated GLBs.
Landmarks in standing heights, Z forward, Y up. Blender uses -Y forward, Z up.
"""
import sys
from pathlib import Path
from math import sin,cos,pi,atan2,hypot,acos
import bpy
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parent))
from down import relax
from flight_feathers import build_remiges,settle_remiges,vanes
from sorrel_sculpt import resculpt
from mathutils import Vector, Quaternion

folder=Path(sys.argv[sys.argv.index('--')+1]).resolve()
fps=40
# height (m), body center, throat and atlas, tail root, thigh / knee / hock / ankle
fits={
 'sorrel':(1.15,.225,(.45,.627),(.616,.833),(-.055,.59),
           [(.227,.307,.245,.372),(.183,.234,.100,.119)]),
 'pip':(.365,.436,(.655,.52),(.883,.724),(.118,.525),
           [(.464,.565,.515,.64),(.386,.479,.36,.437)]),
 'fern':(.428,.299,(.432,.582),(.513,.797),(.017,.57),
           [(.341,.433,.37,.474),(.263,.318,.146,.172)])
}
# (toe release in seconds, duration of aerial phase)
leaps={'sorrel':[(4.775,.75)], 'pip':[(1.2,.3),(3.9,.375),(6.5,.325)], 'fern':[(2.45,.225),(5.25,.275),(6.55,.3)]}

def smooth(x,a,b):
    f=np.clip((x-a)/(b-a),0.,1.)
    return f*f*(3-2*f)

def rig(name):
    adult=name=='sorrel'
    spread=name=='pip'
    height,hip,neck,atlas,tail,legs=fits[name]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.fps=fps
    scene.frame_start=1
    scene.frame_end=1+8*fps
    bpy.ops.import_scene.gltf(filepath=str(folder/'models'/name/(name+'.glb')))
    mesh=next(o for o in scene.objects if o.type=='MESH')
    mesh.name=name.title()
    coords=np.array([v.co[:] for v in mesh.data.vertices])
    coords[:,2]-=coords[:,2].min()
    coords/=coords[:,2].max()
    coords[:,1]+=hip
    if adult:resculpt(mesh,coords,hip)
    if not adult:
        coords_y=coords[:,[0,2,1]].copy()
        coords_y[:,2]*=-1
        norm=np.array([v.normal[:] for v in mesh.data.vertices])[:,[0,2,1]]
        norm[:,2]*=-1
        tri=np.array([p.vertices[:] for p in mesh.data.polygons])
        relax(coords_y,norm,tri,name)
        coords=coords_y[:,[0,2,1]]
        coords[:,1]*=-1
        norm[:,2]*=-1
    mesh.data.vertices.foreach_set('co',coords.astype('f').ravel())
    mesh.data.update()
    if not adult:
        mesh.data.normals_split_custom_set_from_vertices(norm[:,[0,2,1]].tolist())
    x,y,z=coords[:,0],coords[:,2],hip-coords[:,1]
    arm=bpy.data.armatures.new(name.title()+' skeleton')
    obj=bpy.data.objects.new(name.title()+' rig',arm)
    scene.collection.objects.link(obj)
    obj.show_in_front=True
    arm.display_type='STICK'
    mesh.parent=obj
    mesh.modifiers.new('Skin','ARMATURE').object=obj
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode='EDIT')
    def point(z,y,x=0):return Vector((x,hip-z,y))
    def chain(parent,labels,points):
        for key,a,b in zip(labels,points,points[1:]):
            bone=arm.edit_bones.new(key)
            bone.head=point(*a)
            bone.tail=point(*b)
            if parent:bone.parent=arm.edit_bones[parent]
            parent=key
    top,knee,hock,foot=(.465,.33,.218,.065) if adult else (.40,.287,.19,.052)
    chain(None,['Pelvis','Neck','UpperNeck','Skull'],[(hip,top),neck,
          tuple(np.mean([neck,atlas],axis=0)),atlas,(atlas[0]+.236,atlas[1]-.07)])
    chain('Pelvis',['Tail','TailTip'],[tail,(-.38,.67 if spread else .565),
          (float(z.min()),.913 if spread else .55)])
    # Blend along the cervical axis while retaining rigid skull and beak.
    t=(z-neck[0])+.69*(y-neck[1])
    end=atlas[0]-neck[0]+.69*(atlas[1]-neck[1])
    a,b,c=[smooth(t,d-.078,d+.05) for d in (0,end*.44,end*.83)]
    w={'Neck':a-b,'UpperNeck':b-c,'Skull':c}
    tailw=1-smooth(z,tail[0]-.09,tail[0]+.1)
    w['Pelvis']=(1-a)*(1-tailw)
    w['TailTip']=(1-a)*tailw*(1-smooth(z,-.55,-.27))
    w['Tail']=(1-a)*tailw-w['TailTip']
    def overlay(m,weights):
        for key in w:w[key]*=1-m
        for key,v in weights.items():w[key]=v*m
    sides=[]
    for i,(h,k,r,f) in enumerate(legs):
        side='L' if i==0 else 'R'
        sign=i*2-1
        lateral=float(np.median(x[(abs(y-hock)<.035)&(x*sign>0)]))
        levels=[(h,top),(k,knee),(r,hock),(f,foot),(f+.082,.024),(f+.14,.018)]
        sides.append((side,sign,levels))
        chain('Pelvis',[side+s for s in ['Thigh','Shin','Hock','Foot','Toes']],[(u,v,lateral) for u,v in levels])
        blend=smooth(y,top-.128,top-.04)
        mask=(sign*x>0)*(1-blend)*(1-smooth(y,knee-.044,top-.04)*(1-smooth(abs(x),.014,.098)))
        high=smooth(y,knee-.04,knee+.04)
        mid=smooth(y,hock-.034,hock+.035)
        low=(1-smooth(y,foot-.012,foot+.04))
        low=np.maximum(low,smooth(z,f+.025,f+.073)*(1-smooth(y,.1,.14)))
        digit=low*smooth(z,f+.054,f+.11)
        footwork={side+'Thigh':high,side+'Shin':mid-high,side+'Hock':1-mid-low,side+'Foot':low-digit,side+'Toes':digit}
        if adult:
            # Measured offsets differ because the left foot is a full
            # step ahead of the right. The raised hook passes above the
            # centre pad, so separate them by height before branching.
            offset=.014*i
            along=z-f-offset
            q=np.abs(x)-.008*i
            hook=smooth(y,.034,.061)*smooth(along,-.027,.014)*(1-smooth(y,.136,.16))
            toes=low*(1-hook)*smooth(along,-.026,.024)
            low=low+(1-low)*hook
            tips=toes*smooth(along,.025,.067)
            inner=1-smooth(q,.104,.129)
            outer=smooth(q,.168,.19)
            chain(side+'Foot',[side+'Sickle',side+'SickleTip'],
                  [(f+offset,.054,sign*.126),(f+offset+.021,.102,sign*.120),
                   (f+offset+.068,.082,sign*.121)])
            end=hook*smooth(along,.012,.04)
            footwork.update({side+'Sickle':hook-end,side+'SickleTip':end,
                             side+'Hock':1-mid-low,side+'Foot':low-toes-hook,side+'Toes':toes-tips})
            for label,factor,tip,distance in [('InnerToe',inner,.076,.113),('CentreToe',1-inner-outer,.154,.16),('OuterToe',outer,.245,.099)]:
                chain(side+'Toes',[side+label],[(f+.031+offset,.017,sign*(.143+.34*(tip-.143))),
                                             (f+distance+offset,.009,sign*tip)])
                footwork[side+label]=tips*factor
        overlay(mask,footwork)
        shoulder=(hip+.135,.571,sign*.142)
        if adult:
            shoulder=(hip+.193,.618,sign*.146)
            elbow=(hip+.053,.60,.33*sign)
            wrist=(hip+.117,.608,.551*sign)
            tip=(hip+.06,.634,.932*sign)
        elif spread:
            shoulder=(hip+.097,.59,sign*.173)
            elbow=(.46,.656,.405*sign)
            wrist=(.422,.695,.718*sign)
            tip=(.345,.714,1.11*sign)
            wing=smooth(abs(x),.205,.307)*smooth(y,.387,.55)
            q=abs(x)
            u,v=smooth(q,.34,.48),smooth(q,.64,.79)
        else:
            elbow=(hip,.55,.189*sign)
            wrist=(hip-.09,.57,.19*sign)
            tip=(hip-.222,.59,.142*sign)
            # The folded wing tapers inward at the wrist. Follow its
            # edge on each side, where the scan is slightly asymmetric.
            distal=1-smooth(z,hip-.121,hip-.019)
            taper=distal*(.060 if side=='L' else .032)
            wing=smooth(abs(x)+taper,.118,.207)*smooth(y,.373,.48)*(1-smooth(y,.633,.758))
            u,v=1-smooth(z,hip-.032,hip+.055),1-smooth(z,hip-.147,hip-.055)
        chain('Pelvis',[side+s for s in ('Wing','Forearm','Fan')],[shoulder,elbow,wrist,tip])
        if adult:
            for label,link,px,py,pz,_ in vanes:
                chain(side+link,[side+label],[(hip+pz,py,px*sign),(hip+pz-.077,py,px*sign)])
        if not adult:overlay(wing*(sign*x>0),{side+'Wing':1-u,side+'Forearm':u-v,side+'Fan':v})
    bpy.ops.object.mode_set(mode='OBJECT')
    if adult:
        wings,tucked=build_remiges(obj)
        settling=[]
    groups=[mesh.vertex_groups.new(name=k) for k in w]
    matrix=np.stack(list(w.values()),axis=1)
    assert matrix.min()>-1e-5 and np.allclose(matrix.sum(1),1)
    for i,row in enumerate(matrix):
        idx=np.argsort(row)[-4:]
        total=row[idx].sum()
        for j in idx:
            if row[j]>1e-6:groups[j].add([i],float(row[j]/total),'REPLACE')
    # Rotate in common anatomical axes, converted into each bone's rest frame.
    bones=obj.pose.bones
    rest={b.name:b.bone.matrix_local.to_quaternion() for b in bones}
    def rotate(key,pitch=0,yaw=0,roll=0):
        basis=rest[key]
        q=Quaternion((0,0,1),yaw)@Quaternion((1,0,0),pitch)@Quaternion((0,-1,0),roll)
        b=bones[key]
        b.rotation_quaternion=basis.inverted()@q@basis
        b.keyframe_insert('rotation_quaternion',frame=frame,group=key)
    def angle(a,b):return atan2(b[0]-a[0],a[1]-b[1])
    def dist(a,b):return hypot(b[0]-a[0],a[1]-b[1])
    def cosine(x):return acos(max(-1,min(x,1)))
    def fold(side,sign,amount,sweep):
        # Fold shoulder to body, lower elbow, then let the tips trail.
        # Desired rotations are in the body frame, so a wrist never
        # accidentally inherits three times the bend of the shoulder.
        parent=Quaternion()
        angles=([(.288,-1.111,1.036),(.727,-1.542,-2.33),(-1.899,-1.486,-2.886)] if adult else
                [(1.13,-1.05,-.144),(1.62,-1.27,.048),(1.66,-1.23,.166)])
        for i,(part,(yaw,pitch,roll)) in enumerate(zip(('Wing','Forearm','Fan'),angles)):
            f=min(1,max(0,amount*(1+.048*i)))
            axis=sign*(roll*f+sweep*(1+i*.26))
            q=Quaternion((0,0,1),sign*yaw*f)@Quaternion((1,0,0),pitch*f)@Quaternion((0,-1,0),axis)
            if adult:
                closed=Quaternion((0,0,1),sign*yaw)@Quaternion((1,0,0),pitch)@Quaternion((0,-1,0),sign*roll)
                q=Quaternion((0,-1,0),sign*sweep*(1+i*.26))@Quaternion().slerp(closed,f)
            key=side+part
            bones[key].rotation_quaternion=rest[key].inverted()@parent.inverted()@q@rest[key]
            bones[key].keyframe_insert('rotation_quaternion',frame=frame,group=key)
            parent=q
        if adult:
            for label,link,px,py,pz,angle in vanes:
                rotate(side+label,0,sign*angle*amount)
    for frame in range(1,scene.frame_end+1):
        t=(frame-1)/fps
        phase=t*pi/4
        load=tuck=air=absorb=open_wing=stroke=bias=0.
        thrust=glide=brake=aerial=pitch=0.
        for start,flight in leaps[name]:
            dt=t-start
            # Arms open during the push and fan out to steady the landing.
            unfurl=smooth(dt,-.33,-.015)-smooth(dt,flight+.076,flight+.575)
            open_wing=max(open_wing,unfurl)
            if unfurl>0:
                stroke=unfurl*(.34-.54*smooth(dt,-.041,flight*.31)+.38*smooth(dt,flight*.62,flight)-.23*smooth(dt,flight,flight+.21))
                if adult:
                    stroke+=unfurl*(.09-.18*smooth(dt,0,.185)+.161*smooth(dt,.19,.418)
                                    +.112*smooth(dt,.492,.663)-.214*smooth(dt,.68,.863))
            if not -.63<=dt<=flight+.46:continue
            # Spring extension and landing compression meet the speed of
            # a 9.81 m/s² ballistic arc. Feet stay planted during loading.
            # The ride enlarges this entire stop by 1.38 for the seated
            # observer. Compensate here so world acceleration is 9.81.
            gravity=4.905/1.38
            compression=.119 if adult else .09
            push=compression*height*3/(gravity*flight)
            load=smooth(dt,-.59 if adult else -.46,-push-.06)-np.clip(1+dt/push,0,1)**3
            absorb=1-(1-np.clip((dt-flight)/push,0,1))**3-smooth(dt,flight+push,flight+.43)
            f=np.clip(dt/flight,0,1)
            air=gravity*flight**2*f*(1-f)/height
            tuck=sin(pi*f)**2
            if adult:
                aerial=f
                thrust=smooth(dt,-.133,.007)-smooth(dt,.065,.241)
                glide=smooth(dt,.063,.243)-smooth(dt,.458,.644)
                brake=smooth(dt,.463,.681)-smooth(dt,.72,.862)
                # The runtime track moves only while both feet are free.
                # Lean ahead over planted toes, carry the same horizontal
                # velocity through flight, then brake on the landing.
                run=.1
                speed=1.73/(flight+run)
                lead=.5*speed*run
                catch=np.clip((dt-flight)/run,0,1)
                bias=lead*(np.clip(1+dt/run,0,1)**2-2*f+catch*(2-catch))/height
        drop=(.119 if adult else .09)*(load+absorb)+.005*(1-cos(phase*4))*(1-open_wing)
        if adult:settling.append((frame,1-open_wing))
        pelvis=bones['Pelvis']
        pelvis.location=rest['Pelvis'].inverted()@Vector((0,-bias,air-drop))
        pelvis.keyframe_insert('location',frame=frame,group='Pelvis')
        if adult:
            # Load the hips, lift the chest into the downstroke, flatten
            # through the crest and flare before the leading foot touches.
            pitch=.176*load-.147*thrust+.039*glide-.211*brake+.175*absorb
            rotate('Pelvis',pitch)
            dip=.145*sin(phase*2-.85)+.054*cos(phase*5)+.074*load+.049*glide+.089*absorb
            look=(.102+.191*sin(phase*2)+.065*cos(phase*3))*(1-.69*open_wing)
        else:
            dip=(.066 if not spread else -.16)+.19*load+.12*absorb-.125*tuck+.067*cos(phase*5)
            look=.29*sin(phase*3+int(spread))+.091*cos(phase*7)
        reach_neck=.321*glide+.117*thrust-.119*brake
        rotate('Neck',dip*.38+(.423 if adult else 0)+reach_neck,look*.33)
        rotate('UpperNeck',dip*.31-(.293 if adult else 0)-.34*reach_neck-.36*pitch,look*.33)
        rotate('Skull',dip*.31+.029*sin(phase*9)-(.914 if adult else 0)-.66*reach_neck-.53*pitch,look*.34,.125*sin(phase*3))
        rotate('Tail',(-.22 if spread else .114 if adult else 0)+.11*load-.093*tuck-.75*pitch,.105*sin(phase*2))
        rotate('TailTip',.043*cos(phase*4)-.124*thrust+.097*glide-.162*brake,.09*sin(phase*2-1))
        for side,sign,levels in sides:
            h,k,r,f=levels[:4]
            # Solve hip to hock and hock to pad, then the internal knee.
            m,n,b=dist(h,k),dist(k,r),dist(r,f)
            reach=f[0]-h[0]-bias-(cos(pitch)-1)*(h[0]-hip)
            depth=top-foot-drop-sin(pitch)*(h[0]-hip)
            if not adult:
                reach-=.046*tuck
                depth-=tuck*(.067+sign*.013)
            d=hypot(reach,depth)
            a=max(abs(m-n)+.003,abs(d-b),dist(h,r)-.415*max(0,dist(h,f)-d))
            hipangle=atan2(reach,depth)-cosine((a*a+d*d-b*b)/(2*a*d))
            thigh=angle(h,k)-hipangle-cosine((m*m+a*a-n*n)/(2*m*a))
            shin=angle(k,r)-hipangle+cosine((n*n+a*a-m*m)/(2*n*a))
            ankle=angle(r,f)-atan2(reach,depth)-cosine((b*b+d*d-a*a)/(2*b*d))
            toes=.31*tuck
            if adult and 0<aerial<1:
                # Leave the planted solution at lift-off. Articulate each
                # segment in sagittal space, from the downward vertical.
                # Extend behind the hip, draw the shins up under the tail,
                # then reach for the rock with one foot leading the other.
                stance=np.array([thigh,shin,ankle,0])
                rest_angles=np.array([angle(h,k),angle(k,r),angle(r,f),0])
                pose=stance.copy()
                for weight,angles in [
                   (smooth(aerial,0,.14),(.132-.078*sign,-.525-.116*sign,-.38-.126*sign,-1.03)),
                   (smooth(aerial,.125+.018*sign,.392+.037*sign),(1.085-.125*sign,-1.74+.09*sign,-.89-.156*sign,-1.437-.095*sign)),
                   (smooth(aerial,.592+.06*sign,.876+.024*sign),(.82-.15*sign,-.805-.196*sign,.774-.189*sign,.088-.052*sign))]:
                    pose+=weight*(rest_angles-angles-pose)
                thigh,shin,ankle,toes=pose+(stance-pose)*smooth(aerial,.874,1)
            rotate(side+'Thigh',thigh-pitch)
            rotate(side+'Shin',shin-thigh)
            rotate(side+'Hock',ankle-shin)
            rotate(side+'Foot',toes-ankle)
            rotate(side+'Toes',.255*tuck)
            if adult:
                # Fan just before contact, curl in the middle of the
                # bound, leave every weight-bearing toe flat at rest.
                flare=open_wing*(1-tuck)
                rotate(side+'InnerToe',.34*tuck, sign*(.13*tuck-.101*flare))
                rotate(side+'CentreToe',.46*tuck, -sign*.016*flare)
                rotate(side+'OuterToe',.19*tuck, sign*(-.173*tuck+.133*flare))
                rotate(side+'Sickle',-.132*load-.232*tuck-.115*absorb,sign*.072*tuck)
                rotate(side+'SickleTip',.163*tuck-.073*open_wing)
            if adult or spread:
                fold(side,sign,1-open_wing,stroke+.018*sin(phase*6))
            else:
                rotate(side+'Wing',0,-sign*.19*open_wing,sign*(.032*cos(phase*4)+.245*open_wing))
                rotate(side+'Forearm',0,-sign*.104*open_wing,sign*.155*open_wing)
                rotate(side+'Fan',.045*sin(phase*5),0,sign*stroke*.42)
    obj.animation_data.action.name=name.title()+' | Jump school'
    if adult:settle_remiges(obj,wings,tucked,settling)
    scene.frame_set(1)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(folder/(name+'.glb')),export_format='GLB',
        export_image_format='JPEG',export_jpeg_quality=91,export_animations=True,
        export_force_sampling=True,export_animation_mode='ACTIVE_ACTIONS',export_optimize_animation_size=True)
for name in (sys.argv[sys.argv.index('--')+2:] or fits):rig(name)

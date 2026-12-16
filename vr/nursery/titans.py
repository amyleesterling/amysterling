"""Resculpt the in-house textured sauropod into three meadow exhibits.
Blender 4.3 in background, e.g. blender -b -t 2 -P titans.py -- /tmp/titan
Keeps an editable .blend for each and exports a planted rest pose to GLB.
Coordinate system is ten metres per unit. Length follows the centreline
of the reconstructed spine and skull. Fossil estimates are approximate.
"""
from pathlib import Path
import bpy,sys,numpy as np
from mathutils import Vector
from math import sin,cos,pi,hypot
root=Path(__file__).resolve().parent
folder=Path(sys.argv[sys.argv.index('--')+1])
folder.mkdir(parents=True,exist_ok=True)
# overall length, lateral width, shoulder scale, hip scale, trunk,
# neck reach, aspect, tail, head bulk and the species' skin palette.
giants={
 'argentino':(35.,1.11,.934,1.15,1.47,2.01,.715,2.04,.77,
       ('#cdad79','#839881','#315654','#2a4440','#b36e45')),
 'patago':(37.5,1.055,.944,1.04,1.49,2.11,1.01,2.19,.74,
       ('#f6cb91','#c58655','#893b2b','#492820','#dca64f')),
 'dread':(26.,1.17,.948,1.175,1.31,1.67,.62,1.77,.75,
       ('#e0bb81','#788194','#39384d','#20202f','#e69f66'))
}
def smooth(x,a,b):
    t=min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)
def rebuild(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(root/'assets/rigs/brachio.glb'))
    rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH')
    rig.animation_data_clear()
    for pb in rig.pose.bones:pb.matrix_basis.identity()
    mesh.name=name.capitalize()
    rig.name=mesh.name+' · column and stride'
    length,width,shoulder,hip,body,reach,rise,tail,bulk,palette=giants[name]
    # Use the neck arc as the independent axis. Offsets across it are
    # measured normal to the bend. This preserves cheek and throat depth
    # when the neck grows and the head takes a lower position.
    knots=np.array([[.225,.525],[.284,.561],[.345,.603],[.396,.650],[.440,.706],[.481,.768],[.517,.827],[.551,.877],[.591,.921]])
    u=(knots[:,0]-.225)*.68+(knots[:,1]-.525)*.733
    offsets=(knots[:,1]-.525)*.68-(knots[:,0]-.225)*.733
    poly=np.polyfit(u,offsets,5)
    def shape(p):
        x,y,z=map(float,p)
        f=-y
        hind=1-smooth(f,-.185,.198)
        thick=shoulder+(hip-shoulder)*hind
        behind=max(0,-f-.237)
        forward=f*body-behind*smooth(behind,0,.21)*(tail-body)
        # The rear grows taller relative to the shoulders. Narrow the
        # stance and keep these very heavy animals' legs under the hips.
        high=z*thick-.146*behind
        wide=width*x*(1-.12*(1-smooth(z,.09,.33)))
        a=.68*(f-.225)+.733*(z-.525)
        c=.68*(z-.525)-.733*(f-.225)
        blend=smooth(a,-.035,.149)*smooth(z,.347,.50)*smooth(f,.146,.29)
        if blend:
            k=min(.538,max(-.024,a))
            ref=0
            for n in poly:ref=ref*k+n
            side=c-ref
            height=.525*shoulder+rise*(k-.049*sin(2*pi*k/.538))+.063*sin(pi*k/.538)
            pull=.225*body+reach*(k-.015*sin(2*pi*k/.538))
            s=smooth(a,.412,.55)
            nx=width*(1-.21*s)
            lift=rise*(1-.57*cos(2*pi*k/.538))+.37*cos(pi*k/.538)
            slope=lift/hypot(reach,lift)
            arm=pull-side*slope*1.07
            top=height+side*1.12
            # The head and its eye sockets keep the same shape. A subtle
            # down-turn and smaller crest distinguish it from Brachiosaurus.
            if a>.37:
                s=smooth(a,.388,.542)
                head=.225*body+reach*.538+bulk*(f-.591)
                crown=.525*shoulder+rise*.538+bulk*(z-.921)-.164*(f-.591)
                crown-=.012*smooth(z,.959,1)
                arm+=(head-arm)*s
                top+=(crown-top)*s
                nx+=(bulk-nx)*s
            forward+=blend*(arm-forward)
            high+=blend*(top-high)
            wide+=blend*(nx*x-wide)
        return np.array([wide,-forward,high])
    # Use the same curve for all three size estimates. Report both
    # reconstructed length and standing height in the build log.
    line=[(0,.972,.249),(0,.76,.30),(0,.42,.35),(0,.175,.416),(0,0,.481)]
    line.extend((0,-f,h) for f,h in knots)
    line.extend([(0,-.68,.957),(0,-.761,.942)])
    guide=np.array([shape(p) for p in line])
    scale=.1*length/np.linalg.norm(np.diff(guide,axis=0),axis=1).sum()
    positions=[v.co.copy() for v in mesh.data.vertices]
    for v,p in zip(mesh.data.vertices,positions):v.co=scale*shape(p)
    mesh.data.update()
    # Align initial bones and skin together in edit space. Do not scale
    # a posed leg via a joint transform at runtime.
    bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    orig={b.name:(b.head.copy(),b.tail.copy()) for b in rig.data.edit_bones}
    for b in rig.data.edit_bones:
        head,tip=orig[b.name]
        b.head=scale*shape(head);b.tail=scale*shape(tip)
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh.select_set(True);bpy.context.view_layer.objects.active=mesh
    if mesh.data.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()
    for p in mesh.data.polygons:p.use_smooth=True
    mesh.data.update()
    print(name,mesh.dimensions[:],10*max(v.co.z for v in mesh.data.vertices))
    for lateral in [.026443,-.026608]:
        a=shape((lateral,-.690577,.974286))*scale
        aperture=.011429*bulk*scale
        print('iris',name,np.round([a[0],a[2],-a[1],aperture,aperture*.805],6))
    pigments=np.array([[int(c[j:j+2],16)/255 for j in (1,3,5)] for c in palette])**2.2
    def coat(v):
        x,y,z=v
        side=abs(x)
        a=.68*(-y-.225)+.733*(z-.525)
        w=.68*(z-.525)-.733*(-y-.225)
        neck=smooth(a,-.03,.185)*smooth(z,.37,.525)
        back=max(0,y-.204)
        width=.14*(1-smooth(back,.0,.77))+.013
        axis=.437-.125*smooth(y,-.128,.68)-back*.033
        dark=((z-axis)/width)*(1-neck)+neck*(w+.019)/.063
        t=(y-a*.12)*47+2.64*sin(19*z+7*y)+.34*sin(47*z+25*y)
        phase=cos(t)+.46*cos(1.83*t+4.73*z)+.21*sin(x*88+z*24)
        if name=='patago':
            marks=smooth(phase,.18,1.1)*smooth(dark,-.91,.82)
            velvet=1-smooth(abs(dark+.23+.075*sin(37*y)),.02,.26)
        elif name=='argentino':
            marks=.63*smooth(sin(26*y+18*z)+.45*cos(31*z-5*y),-.16,.75)*smooth(dark,-.44,1)
            velvet=1-smooth(abs(dark-.22+.186*sin(16*y)),.036,.209)
        else:
            marks=smooth(sin(126*y+25*z)+cos(109*z+30*y),.17,1.41)*smooth(dark,-2,.53)
            velvet=.75*smooth(dark,.61,1.11)
        throat=neck*smooth(a,.31,.49)*(1-smooth(w,.008,.05))
        dark+=.08*sin(t*.65)
        def mix(i,j,f):return i+(j-i)*f
        col=mix(pigments[0],pigments[1],smooth(dark,-1.21,-.02))
        col=mix(col,pigments[2],smooth(dark,-.25,.98))
        col=mix(col,pigments[3],marks*.96)
        col=mix(col,pigments[4],.81*max(velvet,throat))
        # Preserve the photographed skin's grain and the dark feet.
        return np.minimum(1,np.sqrt(col)*[1.08,1.26,1.52])
    attr=mesh.data.color_attributes.new(name='hide',type='FLOAT_COLOR',domain='POINT')
    for i,p in enumerate(positions):
        attr.data[i].color=(*coat(p),1.)
    mesh.data.color_attributes.active_color_index=0
    mesh.data.color_attributes.render_color_index=0
    rig.data.display_type='STICK';rig.show_in_front=True
    rig['metres_per_unit']=10.
    rig['body_length_m']=length
    mesh.data.materials[0].name=mesh.name+' · hide'
    bpy.context.scene.unit_settings.scale_length=10.
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(folder/(name+'.glb')),export_format='GLB',
        export_image_format='JPEG',export_jpeg_quality=93,export_animations=False,
        export_def_bones=False,export_extras=True,export_vertex_color='ACTIVE')
for name in giants:
    if len(sys.argv)==sys.argv.index('--')+2 or name in sys.argv:rebuild(name)

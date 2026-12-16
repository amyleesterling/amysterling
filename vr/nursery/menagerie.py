"""Original zoo animals, in metres. Run with Blender 4.3 in background
    blender -b -t 2 -P menagerie.py -- /tmp/zoo quetzal
Available species: quetzal. No additional source files.
Coordinates are (lateral, up, forward) in the game and converted on export.
"""
import bpy, sys
from pathlib import Path
from functools import lru_cache
from mathutils import Vector
from math import sin, cos, atan2, pi, sqrt, hypot, exp
V=Vector
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
def xyz(v):return v[0],-v[2],v[1]
def clamp(x):return max(0.,min(1.,x))
def ease(x):
    u=clamp(x)
    return u*u*(3.-2.*u)
def part(x,a,b):return ease((x-a)/(b-a))
def mix(a,b,f):return a*(1-f)+b*f
@lru_cache(None)
def rgb(hexcode):return V([((int(hexcode[k:k+2],16)/255.)**2.2) for k in (0,2,4)])
def tone(c):return rgb(c) if isinstance(c,str) else c
def stain(c,d,t):return mix(tone(c),tone(d),clamp(t))
def pigment(c,x,y,z):
    fleck=sin(x*99.+z*77.)*cos(y*73.+z*174.)
    return tone(c)*(.95+.15*fleck+.046*sin(x*19.+y*51.+z*12.))
def spline(seq,t):
    t=clamp(t)*(len(seq)-1)
    i=min(int(t),len(seq)-2)
    u=t-i
    a,b,c,d=[V(seq[min(len(seq)-1,max(i+j,0))]) for j in (-1,0,1,2)]
    return b+.5*u*((c-a)+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
def sample(keys,t):
    if t<=keys[0][0]:return keys[0][1:]
    for i in range(1,len(keys)):
        a,b=keys[i-1],keys[i]
        if t<=b[0]:
            return spline([p[1:] for p in keys],(i-1+(t-a[0])/(b[0]-a[0]))/(len(keys)-1))
    return keys[-1][1:]
def skin(chain,x):
    if x<=chain[0][0]:return {chain[0][1]:1}
    for (start,a),(end,b) in zip(chain,chain[1:]):
        if x>end: continue
        if a==b:return {a:1}
        u=part(x,start,end)
        return {a:1-u,b:u}
    return {chain[-1][1]:1}

class Sculpture:
    def __init__(self,name):
        self.name=name
        self.joints=[]
        self.vertices=[]
        self.faces=[]
        self.dyes=[]
        self.weights=[]
        self.surfaces=[]
        self.tucks={}
    def bone(self,name,head,tail,parent=None):
        self.joints.append((name,xyz(head),xyz(tail),parent))
    def lattice(self,n,m,fn,loop=True,flip=False,mat=0):
        start=len(self.vertices)
        for j in range(m+1):
            for k in range(n if loop else n+1):
                pos,color,weight=fn(k/n,j/m)
                self.vertices.append(xyz(pos))
                self.dyes.extend([*tone(color),1.])
                self.weights.append({weight:1} if isinstance(weight,str) else weight)
        w=n+int(not loop)
        for j in range(m):
            for i in range(n):
                a=start+j*w+i
                b=start+j*w+(i+1)%w
                self.faces.append((a,a+w,b+w,b) if flip else (a,b,b+w,a+w))
                self.surfaces.append(mat)
    def profile(self,rows,color,bones,n=32,res=3,warp=None,mat=0):
        # Sequence of [forward, height of centre, half width, half height].
        def fn(u,t):
            z,h,w,r=spline(rows,t)
            a=2*pi*u
            p=V((max(.0001,w)*cos(a),h+max(.0001,r)*sin(a),z))
            if warp:p=warp(p,a)
            coat=color(p,a) if callable(color) else color
            return p,pigment(coat,*p),skin(bones,z) if isinstance(bones,list) else bones
        self.lattice(n,(len(rows)-1)*res,fn,mat=mat)
    def ball(self,p,axes,c,bone,n=14,m=9,mat=0):
        def fn(u,t):
            b=(t-.5)*pi;a=u*pi*2
            return V(p)+V((axes[0]*cos(a)*cos(b),axes[1]*sin(a)*cos(b),axes[2]*sin(b))),c,bone
        self.lattice(n,m,fn,mat=mat)
    def stem(self,path,radii,c,bone,n=10,res=3,mat=0):
        # Sweep a cross section in a transported frame.
        last=None
        def point(t):return spline(path,t)
        def fn(u,t):
            nonlocal last
            if u==0:
                tangent=(point(t+.0002)-point(t-.0002)).normalized()
                normal=last[1] if last else (Y if abs(tangent.y)<.82 else Z)
                bx=normal.cross(tangent).normalized()
                last=(bx,tangent.cross(bx))
            j=min(int(t*(len(path)-1)),len(path)-2)
            r=mix(radii[j],radii[j+1],t*(len(path)-1)-j)
            a=u*pi*2
            p=point(t)+(last[0]*cos(a)+last[1]*sin(a))*r
            return p,pigment(c(p,a) if callable(c) else c,*p),bone(p) if callable(bone) else bone
        self.lattice(n,(len(path)-1)*res,fn,mat=mat)
    def eyes(self,x,y,z,r,bone,iris='df9a43'):
        for s in (-1,1):
            for dx,dy,dz,a,b,c,color in [
              (-.15,.03,0,1.05,1.18,1.16,'271910'),(.1,0,0,.93,.97,.99,'181815'),
              (.71,.02,.09,.4,.73,.73,iris),(.82,.05,.18,.358,.532,.51,'05080a'),
              (1.1,.31,.32,.093,.135,.13,'fffcdf')]:
                self.ball(((x+r*dx)*s,y+r*dy,z+r*dz),(a*r,b*r,c*r),color,bone,16,11,1)
    def save(self,out):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices,[],self.faces)
        obj=bpy.data.objects.new(self.name,mesh)
        bpy.context.collection.objects.link(obj)
        for face,idx in zip(mesh.polygons,self.surfaces):
            face.material_index=idx;face.use_smooth=True
        att=mesh.color_attributes.new(name='Skin',type='FLOAT_COLOR',domain='POINT')
        att.data.foreach_set('color',self.dyes)
        for k,roughness in [('Pigment',.67),('Cornea',.16),('Membrane',.56)]:
            material=bpy.data.materials.new(k);material.use_nodes=True
            nodes=material.node_tree.nodes
            bs=nodes.get('Principled BSDF')
            bs.inputs['Roughness'].default_value=roughness
            attr=nodes.new('ShaderNodeVertexColor');attr.layer_name=att.name
            material.node_tree.links.new(attr.outputs[0],bs.inputs['Base Color'])
            mesh.materials.append(material)
        data=bpy.data.armatures.new(self.name+' skeleton')
        rig=bpy.data.objects.new(self.name+' rig',data);bpy.context.collection.objects.link(rig)
        bpy.context.view_layer.objects.active=rig
        bpy.ops.object.mode_set(mode='EDIT')
        for key,a,b,parent in self.joints:
            j=data.edit_bones.new(key);j.head=a;j.tail=b
            if parent:j.parent=data.edit_bones[parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        rig.data.display_type='STICK';rig.show_in_front=True
        groups={name:obj.vertex_groups.new(name=name) for name,*_ in self.joints}
        for i,weights in enumerate(self.weights):
            for key,weight in weights.items():
                if weight>.000001:groups[key].add([i],weight,'REPLACE')
        obj.modifiers.new('Natural movement','ARMATURE').object=rig
        obj.parent=rig
        if self.tucks:
            obj.shape_key_add(name='Basis')
            fold=obj.shape_key_add(name='Pleat')
            for i,co in self.tucks.items():fold.data[i].co=co
        mesh.update()
        bpy.ops.wm.save_as_mainfile(filepath=str(out/(self.name+'.blend')),check_existing=False,compress=True)
        bpy.ops.export_scene.gltf(filepath=str(out/(self.name+'.glb')),export_format='GLB',
            export_animations=False,export_def_bones=False,export_extras=True,export_vertex_color='ACTIVE')
        print(self.name,len(self.vertices),'points',len(self.faces)*2,'triangles')

def quetzal():
    m=Sculpture('quetzal')
    m.bone('Breast',(0,.08,-.78),(0,.04,.34))
    m.bone('Neck',(0,.04,.32),(0,.27,1.45),'Breast')
    m.bone('Skull',(0,.28,1.45),(0,.11,2.5),'Neck')
    m.bone('Jaw',(0,.18,1.88),(0,-.022,3.64),'Skull')
    # Russet collar, white throat, dark slate shoulders and an amber face.
    def coat(p,a):
        x,y,z=p
        flank=sin(a)+.08*cos(31*z+2*a)+.04*sin(62*z)
        c=stain('fcdeb4','384859',part(flank,-.43,.12))
        c=stain(c,'1c2326',part(z,.05,.28)*part(z,.7,.48))
        c=stain(c,stain('db8c3f','ab4922',part(flank,-.28,.82)),part(z,.36,.61))
        c=stain(c,'f6d596',part(z,.65,.96)*part(flank,.23,-.39))
        c=stain(c,'f3b54c',part(z,1.14,1.63))
        c=stain(c,'613221',.22*part(z,.48,.74)*(.5+.5*sin(25*z+9*a+.7*sin(51*z)+2*cos(14*a))))
        return stain(c,'231f27',part(z,1.5,1.76)*part(flank,-.64,.03)*part(flank,.77,.3))
    m.profile([(-1.09,.08,0,0),(-.97,.09,.124,.098),(-.78,.123,.156,.157),
       (-.46,.085,.224,.207),(-.14,.075,.307,.282),(.14,.088,.31,.307),(.34,.086,.254,.25),(.5,.13,.161,.18),
       (.71,.179,.127,.132),(.97,.222,.116,.121),(1.27,.268,.107,.118),(1.55,.306,.113,.124),(1.724,.292,.146,.153),
       (1.91,.28,.196,.19),(2.09,.248,.168,.155),(2.227,.181,.132,.117),(2.46,.14,.091,.069),(2.56,.125,0,0)],
       coat,[(-1,'Breast'),(.27,'Breast'),(.67,'Neck'),(1.36,'Neck'),(1.77,'Skull')],40,4)
    # Ocher and scarlet keratin crest, sloped back from the long beak.
    def crest(p,a):
        x,y,z=p
        c=stain('ffc44c','d44522',part(y,.42,.65)+.15*cos(40*z+12*y))
        return stain(c,'7e2820',part(y,.66,.756))
    m.profile([(1.29,.68,0,0),(1.416,.661,.023,.096),(1.54,.578,.043,.17),(1.72,.516,.081,.192),
               (1.91,.446,.103,.139),(2.044,.399,.067,.064),(2.155,.358,0,0)],crest,'Skull',24,6)
    def beak(p,a):
        x,y,z=p
        c=stain('ef9039','d9ab67',part(z,2.07,2.66))
        c=stain(c,'694728',part(z,2.39,3.56))
        c=stain(c,'191e25',part(z,3.35,3.92))
        return stain(c,'462820',.35*part(sin(a),0,-.8)+.065*(1+sin(123*z+2*a))+.11*part(cos(46*z+27*a),.62,1))
    m.profile([(2.,.234,.1,.073),(2.134,.236,.181,.136),(2.27,.199,.173,.13),(2.41,.172,.131,.115),
               (2.72,.113,.09,.094),(3.07,.057,.072,.071),(3.51,-.005,.039,.039),(3.89,-.074,.014,.019),(3.995,-.105,0,0)],beak,'Skull',24,4)
    m.profile([(1.79,.175,.07,.043),(2.006,.147,.135,.081),(2.29,.058,.141,.081),(2.622,.011,.078,.061),
              (3.06,-.029,.063,.049),(3.49,-.061,.032,.027),(3.919,-.105,0,0)],beak,'Jaw',24,5)
    m.eyes(.164,.317,1.928,.047,'Skull','fbc466')
    for s in [-1,1]:
        m.ball((s*.144,.233,2.31),(.012,.042,.085),'382215','Skull',14,9)
        m.stem([(s*.146,.141,2),(s*.161,.113,2.22),(s*.106,.058,2.47),(s*.074,.003,2.88),
            (s*.052,-.027,3.32),(s*.024,-.07,3.68),(s*.009,-.095,3.9)],[.008,.017,.014,.011,.009,.006,0],'2c1e15','Skull',7)
        m.stem([(s*.124,.37,1.745),(s*.175,.37,1.93),(s*.141,.323,2.199)],
               [.016,.027,.01],'f87b23','Skull')
        side='L' if s<0 else 'R'
        # Tucked hind feet, the knee forms a strut behind the lower wing margin.
        leg=[(.084*s,.095,-.436),(.262*s,.061,-.664),(.344*s,.054,-1.05),(.335*s,-.014,-1.44),(.313*s,-.052,-1.89)]
        m.bone(side+'Leg',leg[0],leg[2],'Breast')
        m.bone(side+'Shin',leg[2],leg[-1],side+'Leg')
        m.bone(side+'Foot',leg[-1],(.315*s,-.08,-2.115),side+'Shin')
        weights=[(.72,side+'Leg'),(.96,side+'Leg'),(1.14,side+'Shin'),(1.89,side+'Shin')]
        m.stem(leg,[.124,.087,.051,.038,.027],'65483a',lambda p:skin(weights,-p.z),12,4)
        m.ball(leg[-1],(.048,.033,.05),'705444',side+'Foot',12,7)
        for j in range(-1,3):
            toe=[leg[-1],(.31*s+(j-.5)*.036,-.053,-2.04),(.31*s+(j-.5)*.052,-.054,-2.168+.033*abs(j-.5))]
            m.stem(toe,[.022,.013,.003],'4d352a',side+'Foot',7)
        # Wing membrane, metacarpal, first three free fingers and long fourth.
        wing=[(.1,.09,.114,-1.18),(.29,.142,.236,-1.1),(.68,.192,.084,-.937),
          (1.06,.149,-.125,-.88),(1.5,.215,.112,-.77),(2.12,.252,.51,-.658),
          (2.52,.302,.507,-.59),(3.12,.315,.325,-.547),(3.72,.275,.098,-.59),
          (4.38,.157,-.21,-.71),(4.97,.037,-.619,-.884),(5.41,-.079,-.974,-.998)]
        def edge(t):
            v,front,back=sample(wing,t)
            return V((s*t,v,front))
        wingbones=[(side+'Wing',.19,1.06),(side+'Elbow',1.06,2.14),(side+'Wrist',2.14,3.41),(side+'Finger',3.41,5.41)]
        weights=[(.082,'Breast')]
        parent='Breast'
        for key,a,b in wingbones:
            m.bone(key,edge(a),edge(b),parent)
            weights.extend([(a+.148,key),(b-.18,key)])
            parent=key
        def wingweight(p):return skin(weights,abs(p.x))
        def membrane(u,t):
            a=u*5.31+.10
            h,f,b=sample(wing,a)
            y=h+(f-b)*(.114*sin(pi*t)-.121*t+.006*sin(31*a+3*t)*sin(t*pi))
            z=mix(f,b,t)+.013*t**2*sin(48*a)
            if a<.51:y-=t*.062*part(a,.51,.22)
            p=V((s*a,y,z))
            bars=part(t+.065*sin(4.2*a),.61,.74)+.25*part(a,2.9,4.91)
            streak=.045*sin(a*41.+t*5.)+.086*sin(a*6.1+t*5.)
            c=stain('fae1ac','ad6342',.28+streak+.58*(1.-u))
            c=stain(c,'dc733a',part(t,.34,.55)*part(t,.74,.59))
            c=stain(c,'283340',bars+part(t,.148,.015)+part(a,4.5,5.12))
            c=stain(c,'cbab78',part(t,.89,1)*.52)
            # The membrane gathers in soft pleats along the spars.
            # Compression increases towards the wrist where the chord folds in.
            w=part(a,.13,1.75)
            pleat=V((s*a,h+(.032*sin(17.*t)*(.46+w)+.042*t)*part(a,5.41,4.83),f+(b-f)*t*(.36-.158*w)))
            m.tucks[len(m.vertices)]=xyz(pleat)
            return p,pigment(c,*p),wingweight(p)
        m.lattice(92,22,membrane,False,s<0,2)
        paths=[edge(p[0]) for p in wing]
        m.stem(paths,[.143,.122,.085,.091,.073,.059,.049,.038,.032,.025,.018,.005],'434049',wingweight,12,4)
        m.stem([edge(.98),edge(1.57)-Z*.15,edge(2.11)],[.026,.018,.008],'4c3d36',wingweight,8)
        for key in range(3):
            base=edge(2.135+.028*key)
            m.stem([base,base+V((s*(.018-.053*key),.04,.12-.025*key)),base+V((s*(.028-.069*key),.02,.169-.02*key)),
                    base+V((s*(.036-.078*key),-.045,.162-.02*key))],[.032,.022,.015,.001],'3d2c24',wingweight,8)
    # Stroke markings follow the leading edge of the folded digit.
    # Distal cervicals are long and comparatively straight in azhdarchids.
    # Keep the bill, eyes, and jaw hinge as a single rigid skull assembly.
    def stretch(v):
        x,b,y=v
        return (x,b-.87*part(-b,.46,1.27),y)
    for i,p in enumerate(m.vertices):
        if not any(any(s in name for s in ('Wing','Elbow','Finger','Wrist')) for name in m.weights[i]):
            m.vertices[i]=stretch(p)
    m.joints=[(name,stretch(a),stretch(b),parent) if name in ('Neck','Skull','Jaw') else
              (name,a,b,parent) for name,a,b,parent in m.joints]
    return m

if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    out=Path(args[0]);out.mkdir(exist_ok=True,parents=True)
    for name in args[1:]:globals()[name]().save(out)

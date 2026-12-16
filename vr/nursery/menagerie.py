"""Original zoo animals, in metres. Run with Blender 4.3 in background
    blender -b -t 2 -P menagerie.py -- /tmp/zoo quetzal
Valid names are quetzal, elasmo, mosa. No additional source files.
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
        self.lattice(n,m,fn,flip=self.name in ('mosa','elasmo'),mat=mat)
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
# The paddles have thickness, a cambered leading edge and a thin flexible
# trailing edge. Two blended joints carry each paddle through the water.
def paddle(m,tag,z,side,ple,front,parent):
    large=(1 if front else .86) if ple else (1.04 if front else .88)
    root=(.54 if front else .465) if ple else (.62 if front else .58)
    high=-.22 if ple else -.255
    sweep=.08 if ple else .22
    m.bone(tag,(side*root,high,z),(side*(root+.87*large),high-.12,z-.26),parent)
    m.bone(tag+'Tip',(side*(root+.87*large),high-.12,z-.26),(side*(root+1.72*large),high-.16,z-1.11),tag)
    if ple:
        rows=[(-.17,0,.02,.05),(0,.0,.14,.25),(.268,-.014,.127,.24),
              (.601,-.105,.108,.263),(.901,-.244,.091,.292),
              (1.29,-.461,.072,.273),(1.602,-.709,.048,.175),(1.785,-.906,.023,.091),(1.868,-1.028,.002,.003)]
        top='235d6a';under='f5cda2';edge='e78f4b';fleck='c9d3b2'
    else:
        rows=[(-.23,0,.033,.11),(-.01,0,.171,.31),(.29,-.075,.146,.38),(.625,-.263,.134,.415),
              (.969,-.536,.108,.432),(1.188,-.835,.077,.354),(1.3,-1.156,.055,.251),
              (1.387,-1.445,.024,.076),(1.399,-1.507,.002,.004)]
        top='213f4f';under='98b6b5';edge='557477';fleck='97bfbc'
    def wing(u,t):
        a=2*pi*u
        w,h,r,b=spline(rows,t)
        w*=large;h*=large
        x=(root+w)*side
        taper=.74+.38*cos(a)
        y=high-.131*sin(t*pi*.82)-max(.0,w-.6)*sweep*.55-sin(a)*r*taper
        Z=z+h+cos(a)*b*large
        q=part(-sin(a),-.41,.28)
        c=stain(under,top,q)
        c=stain(c,edge,part(cos(a),-.69,-.99)*part(t,.43,.92))
        c=stain(c,fleck,.71*part(sin(w*21+1.71*cos(a)+.3*sin(w*9)),.05,.89)*part(t,.37,.7)*q)
        return (x,y,Z),pigment(c,x,y,Z),skin([(root-.12,parent),(root+.18,tag),(root+.51*large,tag),(root+1.23*large,tag+'Tip')],abs(x))
    m.lattice(21,29,wing,flip=side<0)

def snout(m,ple):
    # The upper arc, cheek, lowered lip, nostril rim, eyebrow, iris and
    # eyelid are separate forms. Both jaws have a natural closed rest.
    if ple:
        z0,size,y0=7.25,.58,.25
        light,dark,cheek,olive='f6c88c','163f50','ac6244','bb9467'
    else:
        z0,size,y0=3.61,2.04,.045
        light,dark,cheek,olive='b9c8b2','1c3742','41546a','8c8c6b'
    def point(x,y,z):return (x*size,y0+size*y,z0+z*size)
    def rows(r):return [(z0+size*z,y0+size*y,size*x,size*hh) for (z,y,x,hh) in r]
    def tone(p,a):
        u=(p.z-z0)/size
        face=stain(cheek,dark,part(sin(a),-.61,.64))
        face=stain(face,olive,.44*part(sin(8*u+sin(12*a)),.37,.97))
        face=stain(face,light,part(sin(a),-.48,-.95))
        return stain(face,dark,.91*part(sin(a),-.93,-.59)*part(sin(a),.44,-.28)*part(u,.3,.11))
    upper=[(-.35,.01,.075,.07),(-.157,.025,.169,.126),(.017,.03,.216,.178),(.18,.055,.218,.181),(.31,.062,.193,.148),(.483,.035,.152,.12),(.61,.022,.14,.11),(.811,.004,.119,.087),(.92,.002,.1,.071),(.984,.0,.067,.057),(1.007,-.007,.0,.02)]
    if ple:
        upper=[(z,y+.023,x*.78,h*1.02) for z,y,x,h in upper]
    def snout_rail(p,a):
        # Flatten the tooth-bearing part of the cheek next to the mouth.
        z=(p.z-z0)/size
        cheek=part(z,.193,.36)*part(z,1.002,.953)
        f=1+cheek*.72*max(0.,-sin(a))**3.5
        return V((p.x*f,p.y,p.z))
    m.profile(rows(upper),tone,'Skull',40,6,warp=snout_rail)
    lower=[(-.14,-.027,.042,.017),(-.022,-.054,.169,.069),(.16,-.093,.201,.085),(.25,-.124,.166,.074),
         (.45,-.126,.133,.061),(.632,-.133,.114,.058),(.809,-.115,.103,.051),(.941,-.101,.084,.04),(.988,-.085,.05,.022),(1.0,-.081,.0,0)]
    if ple:lower=[(z,y+.019,x*.746,h*.85) for z,y,x,h in lower]
    m.bone('Jaw',point(0,-.08,.07),point(0,-.128,.87),'Skull')
    m.profile(rows(lower),lambda p,a:stain(light,cheek,part(sin(a),-.6,.5)),'Jaw',32,5,warp=lambda p,a:snout_rail(p,-a))
    # Mouth lining is recessed. Isolated conical crowns interlock with
    # their opposing row. No wide feeding gape during the swim.
    line=[(.148,-.092,.198,.029),(.224,-.096,.183,.025),(.34,-.094,.154,.022),
           (.467,-.085,.132,.021),(.61,-.083,.122,.02),(.729,-.079,.116,.018),(.844,-.075,.103,.015),
           (.92,-.071,.086,.014),(.968,-.068,.067,.015),(.991,-.058,.0,.005)]
    if ple:line=[(z,y+.021,x*.764,h*.95) for z,y,x,h in line]
    m.profile(rows(line),'2e1922','Skull',25,3)
    # Rounded lips taper toward the nose, with the roots of the teeth
    # seated behind the lip. The exposed parts differ in length.
    for side in (-1,1):
        d=.76 if ple else 1.
        arc=[point((r-.004)*side,y+.024*d,z) for z,y,r,h in line]
        lip=[point((r-.009)*side,y-.023*d,z) for z,y,r,h in line]
        m.stem(arc,[size*d*v for v in (.015,.027,.022,.022,.022,.021,.018,.016,.014,.013)],cheek,'Skull',9,3)
        m.stem(lip,[size*d*v for v in (.004,.011,.012,.012,.01,.01,.01,.009,.009,.009)],olive,'Jaw',8,3)
        for k in range(13):
            u=.361+.048*k+.003*sin(k*1.73)
            y,w,h=sample(line,u)
            height=(.021+.014*cos(k*1.14)**2)*(.68 if ple else 1.)
            thick=(.007 if ple else .011)*(.87+.21*sin(k*1.66))
            v=side*(w-.004)
            m.stem([point(v-side*.006,y+.021*d,u),point(v+side*.001,y+.006,u-.001),point(v+side*.001,y+.01-height*.7,u-.003),point(v-side*.002,y+.01-height,u-.009)],
                   [thick*size*1.12,thick*size,.53*thick*size,.0002*size],'eddbc3','Skull',7,2)
            if k>10 or ple:continue
            m.stem([point(v-side*.014,y-.022,u+.022),point(v-side*.011,y+.003,u+.02)],
                   [thick*size*.61,.00005],'c1c2a8','Jaw',6,2)
        nx,ny,nz=(.08,.109,.583) if ple else (.119,.11,.482)
        m.ball(point(nx*side,ny,nz),(.028*size,.021*size,.049*size),cheek,'Skull')
        m.ball(point((nx+.009)*side,ny+.008,nz+.003),(.018*size,.012*size,.029*size),'101c1b','Skull')
        bx=.151 if ple else .193
        ey=.097 if ple else .072
        # An almond-shaped socket wraps the eyeball.
        m.ball(point((bx-.016)*side,ey,.24),(.033*size,.057*size,.075*size),dark,'Skull',20,12)
        for above in (-1,1):
            m.stem([point(side*(bx-.016),ey,.164),point(side*(bx+.006),ey+above*.035,.22),
                    point(side*(bx+.006),ey+above*.034,.261),point(side*(bx-.035),ey,.344)],
                    [size*v for v in (.003,.017,.014,.003)],olive if above>0 else cheek,'Skull',9,4)
    x,y,z=point(.15 if ple else .192,.097 if ple else .072,.24)
    m.eyes(x,y,z,(.041 if ple else .033)*size,'Skull','cd8336' if ple else 'bb7e41')

def elasmo():
    m=Sculpture('elasmo')
    m.bone('Body',(0,0,-1.31),(0,.0,1.31))
    marks=[1.21,1.91,2.59,3.28,3.98,4.7,5.42,6.12,6.83,7.17]
    spine=[(1.,'Body')]
    for j,(u,v) in enumerate(zip(marks,marks[1:])):
        base='Neck'+str(j)
        m.bone(base,(0,.025*u,u),(0,.025*v,v),'Neck'+str(j-1) if j else 'Body')
        spine.append((.49*u+.51*v,base))
    m.bone('Skull',(0,.225,7.17),(0,.258,7.78),'Neck8')
    m.bone('Tail',(0,0,-1.04),(0,-.03,-2.03),'Body')
    m.bone('Tip',(0,-.03,-2.03),(0,-.145,-3.16),'Tail')
    spine=[(-2.35,'Tip'),(-1.62,'Tail'),(-.73,'Body')]+spine+[(7.23,'Skull')]
    def colors(p,a):
        x,y,z=p
        wave=sin(a)+.1*sin(z*7.6+1.57*cos(6*a))+.054*cos(z*16.+a)
        line=part(wave,-.84,-.27)
        c=stain('fbdbac','55a8a3',line)
        c=stain(c,'183856',part(wave,-.41,.071))
        collar=part(z,6.28,6.99)
        pattern=.5+.5*sin(12*z+3.6*sin(6*a+.37*sin(z*6)))
        spots=part(sin(28*a+z*2)+sin(21*z-2*sin(5*a)),1.03,1.82)
        c=stain(c,'449193',part(wave,.17,.47)*pattern)
        c=stain(c,'bad8ad',spots*part(wave,-.35,.08))
        c=stain(c,'db8443',collar*part(wave,.2,-.16))
        return stain(c,'112d37',collar*part(wave,-.17,.45))
    m.profile([(-3.29,-.152,.002,.002),(-3.04,-.123,.043,.062),(-2.8,-.113,.076,.095),(-2.52,-.081,.119,.127),
        (-2.14,-.044,.19,.189),(-1.76,-.04,.352,.275),(-1.43,-.029,.54,.389),(-1.03,-.021,.695,.476),
        (-.6,-.037,.784,.579),(-.1,-.017,.846,.623),(.38,.004,.814,.588),(.93,.021,.703,.507),
        (1.24,.027,.57,.407),(1.68,.025,.39,.33),(2.03,.02,.307,.296),(2.6,.032,.25,.25),
        (3.18,.06,.219,.224),(3.9,.09,.178,.201),(4.7,.126,.157,.179),(5.7,.16,.126,.154),
        (6.36,.19,.106,.135),(6.85,.218,.093,.105),(7.12,.235,.085,.089),(7.24,.245,.094,.091),
        (7.33,.25,.105,.09),(7.43,.25,.004,.004)],colors,spine,38,5)
    for side,tag in [(1,'L'),(-1,'R')]:
        paddle(m,tag+'Fore',1.01,side,True,True,'Body')
        paddle(m,tag+'Hind',-1.122,side,True,False,'Body')
    snout(m,True)
    return m

def mosa():
    m=Sculpture('mosa')
    m.bone('Body',(0,.01,-1.44),(0,.0,1.4))
    m.bone('Neck',(0,0,1.4),(0,.09,3.32),'Body')
    m.bone('Skull',(0,.06,3.32),(0,-.04,5.55),'Neck')
    tail=[(-1.39,0),(-2.67,0),(-3.76,-.022),(-4.84,-.035),(-5.89,-.084),(-6.88,-.24),(-7.98,-.99)]
    chain=[(3.59,'Skull'),(2.52,'Neck'),(.79,'Body'),(-.94,'Body')]
    for j,((u,y),(v,h)) in enumerate(zip(tail,tail[1:])):
        tag='Tail'+str(j)
        m.bone(tag,(0,y,u),(0,h,v),'Tail'+str(j-1) if j else 'Body')
        chain.append((mix(u,v,.48),tag))
    def colors(p,a):
        x,y,z=p
        wave=sin(a)+.067*sin(6.3*z-3.1*a)+.052*sin(11*z+a)
        fade=part(z,2.31,3.63)
        c=stain('e3dcc0','568289',part(wave,-.7,-.27))
        c=stain(c,'183249',part(wave,-.39,.44))
        shadow=part(cos(z*4.8+2.22*sin(4*a)+.13*sin(17*z)),.05,.78)
        c=stain(c,'101f38',.71*shadow*part(wave,-.44,.51))
        speck=part(sin(z*13.+a*5.)+cos(21*a-4.02*z),1.04,1.84)
        c=stain(c,'9ebab3',speck*part(wave,-.63,.0)*.58)
        return stain(c,'303644',.61*fade*part(wave,-.33,.19))
    m.profile([(-8.21,-1.16,.001,.001),(-8.04,-1.031,.042,.102),(-7.72,-.71,.084,.235),(-7.31,-.394,.111,.34),
          (-6.91,-.214,.112,.392),(-6.56,-.143,.126,.365),(-6.01,-.105,.172,.379),
          (-5.5,-.079,.23,.412),(-4.7,-.041,.31,.47),(-3.87,-.02,.415,.54),
          (-3.1,.004,.494,.609),(-2.55,-.01,.577,.675),(-1.91,-.026,.686,.725),(-1.15,-.072,.779,.82),
          (-.57,-.079,.84,.909),(.122,-.057,.875,.921),(.9,-.01,.842,.876),(1.43,.0,.801,.806),
          (1.97,.02,.718,.713),(2.5,.062,.618,.625),(2.93,.089,.52,.526),(3.28,.094,.409,.431),
          (3.59,.096,.393,.387),(3.927,.091,.406,.352),(4.105,.081,.19,.192),(4.21,.081,.0,.0)],colors,chain[::-1],44,5)
    # Reversed heterocercal fluke. The spine bends into the lower lobe.
    # A fossil of another mosasaur preserves both soft-tissue lobes.
    def fluke(u,t):
        h,mid,width,r=spline([(-1.454,-8.48,.001,.001),(-1.37,-8.338,.119,.016),(-1.098,-8.041,.30,.046),
            (-.77,-7.64,.508,.079),(-.426,-7.221,.682,.101),(-.176,-6.975,.671,.11),
            (.02,-6.948,.684,.095),(.192,-6.994,.782,.081),(.382,-7.095,.691,.071),
            (.716,-7.39,.444,.051),(.984,-7.668,.224,.034),(1.214,-7.929,.093,.02),
            (1.348,-8.075,.0,0)],t)
        a=u*2*pi;z=mid+cos(a)*width
        x=r*sin(a)*(1+.44*cos(a))
        c=stain('7ea39b','19324d',part(h,-1.42,.32))
        c=stain(c,'497886',.83*part(sin(h*12.4+z*7),.31,.86))
        c=stain(c,'263143',part(cos(a),-.67,-.99))
        return (x,h,z),pigment(c,x,h,z),skin(chain[::-1],z)
    m.lattice(28,44,fluke)
    for side,tag in [(1,'L'),(-1,'R')]:
        paddle(m,tag+'Fore',1.88,side,False,True,'Neck')
        paddle(m,tag+'Hind',-1.752,side,False,False,'Tail0')
    snout(m,False)
    return m


if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    out=Path(args[0]);out.mkdir(exist_ok=True,parents=True)
    for name in args[1:]:globals()[name]().save(out)

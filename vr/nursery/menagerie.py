"""Original zoo animals, in metres. Run with Blender 4.3 in background
    blender -b -t 2 -P menagerie.py -- /tmp/zoo quetzal
Valid names are quetzal, elasmo, mosa. Uses pelts.py to bake the skin maps.
Coordinates are (lateral, up, forward) in the game and converted on export.
"""
import bpy, sys, os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from pelts import atlas, enamel
from functools import lru_cache
from mathutils import Vector
from math import asin, sin, cos, atan2, pi, sqrt, hypot, exp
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
        self.lids={}
        self.patches=[]
        self.stitches={}
    def bone(self,name,head,tail,parent=None):
        self.joints.append((name,xyz(head),xyz(tail),parent))
    def lattice(self,n,m,fn,loop=True,flip=False,mat=0,patch=None):
        start=len(self.vertices)
        if patch:self.patches.append((patch,start,len(self.faces),n,m,loop,flip))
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
    def profile(self,rows,color,bones,n=32,res=3,warp=None,mat=0,patch=None):
        # Sequence of [forward, height of centre, half width, half height].
        def fn(u,t):
            z,h,w,r=spline(rows,t)
            a=2*pi*u
            p=V((max(.0001,w)*cos(a),h+max(.0001,r)*sin(a),z))
            if warp:p=warp(p,a)
            coat=color(p,a) if callable(color) else color
            return p,pigment(coat,*p),skin(bones,z) if isinstance(bones,list) else bones
        self.lattice(n,(len(rows)-1)*res,fn,mat=mat,patch=patch)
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
        # Articulated parts have independent UV islands. Seam vertices
        # that are also a continuous part of the body must share a normal.
        if self.stitches:
            self.faces=[tuple(self.stitches.get(i,i) for i in face) for face in self.faces]
        mesh.from_pydata(self.vertices,[],self.faces)
        obj=bpy.data.objects.new(self.name,mesh)
        bpy.context.collection.objects.link(obj)
        for face,idx in zip(mesh.polygons,self.surfaces):
            face.material_index=idx;face.use_smooth=True
        att=mesh.color_attributes.new(name='Skin',type='FLOAT_COLOR',domain='POINT')
        att.data.foreach_set('color',self.dyes)
        mesh.update()
        maps=atlas(mesh,self)
        for k,roughness in [('Pigment',.51),('Cornea',.137),('Membrane',.62)]:
            material=bpy.data.materials.new(k);material.use_nodes=True
            nodes=material.node_tree.nodes
            bs=nodes.get('Principled BSDF')
            bs.inputs['Roughness'].default_value=roughness
            attr=nodes.new('ShaderNodeVertexColor');attr.layer_name=att.name
            if maps and k!='Cornea':enamel(material,maps,attr)
            else:material.node_tree.links.new(attr.outputs[0],bs.inputs['Base Color'])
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
        if self.lids:
            lid=obj.shape_key_add(name='Blink')
            for i,co in self.lids.items():lid.data[i].co=co
        mesh.update()
        bpy.ops.wm.save_as_mainfile(filepath=str(out/(self.name+'.blend')),check_existing=False,compress=True)
        bpy.ops.export_scene.gltf(filepath=str(out/(self.name+'.glb')),export_format='GLB',
            export_animations=False,export_def_bones=False,export_extras=True,export_vertex_color='ACTIVE',
            export_image_format='JPEG',export_image_quality=93)
        print(self.name,len(self.vertices),'points',len(self.faces)*2,'triangles')

def quetzal():
    """Azhdarchid in the rest glide. Continuous shoulders, throat and skull.
    The long fourth digit and its membrane share one set of folding joints.
    Pattern, filaments, soft tissue and the extent of the crest are speculative.
    """
    import random
    rng=random.Random(821)
    m=Sculpture('quetzal')
    m.bone('Breast',(0,.08,-.78),(0,.04,.34))
    m.bone('Neck',(0,.04,.32),(0,.16,.71),'Breast')
    m.bone('Cervical2',(0,.16,.71),(0,.23,1.17),'Neck')
    m.bone('UpperNeck',(0,.23,1.17),(0,.28,1.45),'Cervical2')
    m.bone('Skull',(0,.28,1.45),(0,.11,2.5),'UpperNeck')
    m.bone('Jaw',(0,.18,1.88),(0,-.022,3.64),'Skull')
    chain=[(-1,'Breast'),(.23,'Breast'),(.563,'Neck'),(.887,'Cervical2'),
           (.966,'Cervical2'),(1.337,'UpperNeck'),(1.745,'Skull')]
    # Neck vertebrae transition to an expanded occiput above the gular
    # region. The last complete ring lies just behind the jaw articulation.
    rings=[
       (-1.08,.081,.003,.003,.003),(-.982,.082,.116,.117,.09),(-.73,.112,.189,.205,.16),
       (-.44,.079,.297,.262,.261),(-.21,.053,.385,.303,.401),(.04,.074,.408,.299,.45),
       (.236,.077,.363,.318,.394),(.39,.099,.291,.282,.331),(.515,.137,.221,.241,.269),
       (.707,.167,.17,.191,.214),(.968,.202,.145,.156,.172),(1.19,.242,.131,.155,.154),
       (1.359,.281,.137,.169,.155),(1.505,.292,.158,.205,.193),
       (1.665,.259,.197,.302,.211),(1.781,.204,.214,.362,.185),
       (1.89,.16,.224,.404,.157),(1.988,.147,.223,.403,.153),
       (2.074,.132,.211,.382,.156),(2.22,.108,.177,.338,.14),
       (2.41,.088,.145,.289,.122),(2.64,.062,.119,.241,.099),
       (2.87,.031,.098,.189,.077),(3.17,-.004,.078,.138,.058),
       (3.5,-.042,.053,.089,.04),(3.771,-.078,.028,.048,.023),
       (3.919,-.097,.011,.019,.01),(3.995,-.105,.001,.002,.002)]
    pivot=15
    n=len(rings)-1
    def contour(row,a,lo):
        z,y,w,h,b=row
        sa=sin(a)
        u=cos(a)
        if lo: # mandibular edge steps slightly inside the upper bill
            inset=part(z,1.785,2.09)
            x=w*u*(1.-.043*inset+.127*sa*inset)
            yy=y+b*sa-.0026*inset*part(z,3.95,3.68)
            z-=.076*part(z,3.15,4)
        else:
            keel=part(z,1.69,2.48)
            x=w*u*(1.-.489*keel*sa**1.8 if sa>0 else 1.)
            ridge=exp(-((z-2.004)/.172)**2-((sa-.734)/.145)**2)
            orbit=exp(-((z-1.959)/.102)**2-((sa-.458)/.208)**2)
            fossa=exp(-((z-2.247)/.145)**2-((sa-.405)/.184)**2)
            x*=1.+.154*ridge-.084*orbit-.115*fossa
            yy=y+h*sa
        # The ridge at the edge of the horny sheath and the angle of
        # the throat need a silhouette of their own against the sky.
        r=part(z,1.94,2.18)*part(z,3.89,2.91)
        v=part(z,.37,.88)*part(z,1.953,1.666)
        x*=1.+r*(.03*exp(-((abs(sa)-.094)/.060)**2)-.069*exp(-((abs(sa)-.24)/.081)**2))
        x*=1.+v*(.053*sin(10*a+3*z)+.015*cos(24*a+4*z))
        yy+=v*(.012*cos(9*a+4*z)-.028*part(sa,.11,-.71)*part(z,1.33,1.71))
        return (x,yy,z)
    def flesh(row,a,lo):
        x,y,z=contour(row,a,lo)
        v=sin(a)
        flank=v+.075*cos(34*z+2*a)+.043*sin(71*z-6*a)
        c=stain('e8d7b5','806052',part(flank,-.54,-.19))
        c=stain(c,'1f3941',part(flank,-.35,.047))
        c=stain(c,'162833',part(z,-.086,.14)*part(z,.79,.435)*part(flank,-.78,-.384))
        # A buff throat, a slate nape and a broken chestnut line along
        # their junction. Keep the predatory neck long and almost straight.
        stria=sin(13*z+27*v+.48*cos(47*z)+.96*cos(11*v))
        shaft=flank*.62+v*.38-.134*sin(4.79*z)+.025*stria
        blaze=part(z+.061*cos(a*8+z*13),.32,.717)
        seam=stain('e5c490','f6ddac',part(shaft,.03,-.44))
        seam=stain(seam,'bd6134',part(shaft,-.29,.23))
        seam=stain(seam,'18323e',part(shaft,.135,.29))
        seam=stain(seam,'548189',.53*part(shaft,.81,1))
        seam=stain(seam,'e8d39e',.84*part(abs(shaft-.517),.096,.002))
        seam=stain(seam,'763f30',.42*part(stria,.03,.991)*part(shaft,.39,-.29))
        c=stain(c,seam,blaze)
        if z>=1.29:
            # Dark lores and a pale supercilium. The eye sits inside a
            # sculpted orbit and its lids follow the head even in a dive.
            around=hypot((z-1.957)/.232,(y-.334+.14*(z-1.96))/.122)
            band=part(z,1.38,1.87)*part(z,2.86,2.27)
            c=stain(c,'b34624',part(z,1.48,1.81)*part(z,2.37,1.996))
            c=stain(c,'143b41',part(around,1.55,1.06))
            c=stain(c,'101920',part(around,1.18,.632))
            c=stain(c,'f3cc85',part(around,1.72,1.24)*part(around,.926,1.192)*part(y,.336,.43))
            c=stain(c,'7f2f23',band*part(y,.174,.092))
            c=stain(c,'d96938',part(z,1.543,1.822)*part(z,2.516,1.96)*part(v,-.19,-.82))
            c=stain(c,'f7d18a',band*part(abs(y+.282*(z-1.85)-.186+.008*stria),.044,.011))
            # A compressed, straight-edged rhamphotheca with a worn,
            # darker tip and subtle growth marks.
            ker=part(z+.025*sin(13*a),1.995+abs(v)*.145,2.211+abs(v)*.157)
            ochre=stain('995638','deb778',part(v,-.473,.646))
            ochre=stain(ochre,'322c2b',.735*part(hypot((z-2.29)/.275,(y+.22*(z-2.29)-.233)/.077),1.04,.364))
            ochre=stain(ochre,'4a4241',part(z+.074*sin(v*5),2.57,3.362))
            ochre=stain(ochre,'1b2628',part(z,3.097,3.91))
            ochre=stain(ochre,'ffcc7b',.621*part(abs(v-.124),.14,.018)*part(z,3.77,2.65))
            ochre=stain(ochre,'442521',.156*(.5+.5*sin(98*z+11*a))+.1*part(cos(45*z+21*a),.67,1))
            c=stain(c,ochre,ker)
            c=stain(c,'291814',part(abs(v),.135,.009)*part(z,1.856,2.141))
        weight=skin(chain,z) if not lo else skin([(1.821,'Skull'),(2.048,'Jaw')],z)
        return (x,y,z),pigment(c,x,y,z),weight
    def body(u,t):
        # Before the hinge both halves belong to the neck and cranium.
        row=spline(rings,t*pivot/n)
        pos,c,_=flesh(row,2*pi*u,u>.5)
        return pos,c,skin(chain,row[0])
    joint=len(m.vertices)+pivot*5*48
    m.lattice(48,pivot*5,body,patch='mantle')
    for lo in (False,True):
        def keratin(u,t):
            return flesh(spline(rings,(pivot+(n-pivot)*t)/n),pi*(u+lo),lo)
        for k in range(25):
            m.stitches[len(m.vertices)+k]=joint+(int(lo)*24+k)%48
        m.lattice(24,(n-pivot)*6,keratin,False,patch='bill' if lo else 'beak')
        def lining(u,t):
            row=spline(rings,(pivot+(n-pivot)*t)/n)
            width,yy,z=contour(row,0,lo)
            a=2*u-1
            shape=part(z,1.788,2.03)*part(z,3.94,3.041)*(1-a*a)
            curl=exp(-((abs(a)-.88)/.11)**2)
            if lo:
                tongue=part(z,3.05,2.441)*part(abs(a),.84,.41)*(1-.114*exp(-65*a*a))
                yy+=shape*(.041*tongue-.036+.009*curl)
                c=stain('552325','bb695e',tongue)
            else:
                yy+=shape*(.039-.019*curl+.003*sin(87*z-6*abs(a)))
                c=stain('472122','98564b',part(abs(a),.41,.88))
            c=stain(c,'38211d',part(abs(a),.83,1))
            w=skin([(1.821,'Skull'),(2.048,'Jaw')],z) if lo else 'Skull'
            return (width*a,yy,z),c,w
        m.lattice(16,(n-pivot)*5,lining,False,flip=lo,patch='pad' if lo else 'roof')
    # A premaxillary crest, rising from the bill rather than a spike on
    # the back of the head. Its shape is conjectural. Corneous grooves
    # and radial bars follow the growth of the fan out of the rostrum.
    def crest(p,a):
        x,y,z=p
        spoke=atan2(z-2.21,y-.107)
        k=hypot(z-2.21,y-.204)+.013*sin(71*spoke)+.017*cos(11*spoke)
        c=stain('f7ba54','bf3921',part(k,.275,.539))
        c=stain(c,'661c22',part(k,.512,.692))
        stripe=part(sin(24*spoke+.49*sin(54*spoke)),-.745,.739)*part(k,.293,.517)
        c=stain(c,'f08728',stripe*part(k,.689,.473)*.782)
        c=stain(c,'e7be78',.87*part(abs(k-.629),.027,.002))
        return stain(c,'1e3035',part(k,.655,.696))
    def rib(p,a):
        v=atan2(p.z-2.21,p.y-.107)
        p.x*=1.+.064*sin(v*71)+.029*cos(v*137)
        return p
    m.profile([(1.533,.471,.002,.002),(1.599,.554,.025,.089),(1.704,.618,.044,.151),
               (1.871,.645,.054,.221),(2.032,.598,.066,.242),(2.146,.552,.061,.213),
               (2.286,.444,.067,.169),(2.423,.342,.063,.088),(2.602,.270,.008,.001)],
              crest,'Skull',26,8,warp=rib,patch='crest')
    def wrap(y,z):
        h,w,up,dn=sample(rings,z)
        return contour((z,h,w,up,dn),asin(clamp((y-h)/up)),False)[0]
    # Fine tapered filaments around wing roots, breast and nape. All
    # anchored to the same deformation weights as the underlying skin.
    for j in range(1268):
        u=rng.random()
        t=(rng.random()*.874+.044)
        (x,y,z),c,w=body(u,t)
        a=u*pi*2
        normal=V((cos(a),sin(a),0))
        tangent=V((-sin(a),cos(a),0))
        p=V((x,y,z))
        ruff=part(z,.127,.37)*part(z,.824,.5)*part(normal.y,-.83,.13)
        length=(.034+.064*rng.random())*(.74+.27*cos(z*8.4)+.59*ruff)
        width=length*(.03+.08*rng.random())
        along=(-Z+normal*(.095+.226*rng.random())+tangent*(.29*rng.random()-.145)).normalized()
        def tuft(s,t):
            pos=p+length*(along*t+normal*(.136*sin(pi*t)-.059))+width*(1-t*.97)*(2*s-1)*tangent
            return pos,c*(.71+.46*t),w
        m.lattice(1,2,tuft,False,True,2)
    for s in [-1,1]:
        socket(m,s,wrap,1.967,.332,.076,.064,'Skull','e29439',lean=-.078)
        socket(m,s,wrap,2.324,.235,.077,.024,'Skull','985a36',False,-.214)
        # Fold two thin lids over the stationary cornea, meeting just
        # above centre. Vertices slide on the curvature of the eyeball.
        for side in (-1,1):
            def shutter(u,t):
                a=(u-.5)*pi
                du,dv=.076*.893*sin(a),.064*cos(a)
                z=1.967+du
                y=.332-.078*du
                def lid(amount):
                    v=side*(.952-t*(.104+amount*.873))+.087*t*amount
                    yy=y+v*dv
                    dome=max(0.,1.-sin(a)**2-(v*cos(a))**2)
                    x=wrap(yy,z)+.0093+.0148*dome+.0012*sin(t*14)*cos(a)**2
                    return (s*x,yy,z)
                m.lids[len(m.vertices)]=xyz(lid(1))
                return lid(0),stain('3b3e31','141d22',part(t,.62,.998)),'Skull'
            m.lattice(28,5,shutter,False,flip=s!=side,mat=2)
        def browline(z):
            y=.424+.021*cos((z-1.944)*14)-.125*(z-1.94)
            return (s*wrap(y,z),y,z)
        m.stem([browline(z) for z in (1.766,1.836,1.935,2.044,2.128)],[.001,.009,.018,.009,.001],'d49958','Skull',9)
        def cheek(u,t):
            z=1.809+.411*u*(1.-.153*sin(pi*t))
            h,w,up,dn=sample(rings,z)
            edge=part(z,1.821,2.048)
            y=h+.026-.053*t-.012*sin(t*pi)
            x=s*w*(.91-.069*u-(.117+.038*cos(t*17))*sin(pi*t))
            c=stain('5c2222','bb694c',.7*t+.16*u+.11*cos(t*17))
            return (x,y,z),c,{'Skull':1-t*edge,'Jaw':t*edge}
        m.lattice(13,9,cheek,False,flip=s<0,mat=2)
        side='L' if s<0 else 'R'
        # Tucked hind feet, the knee forms a strut behind the lower wing margin.
        leg=[(.084*s,.095,-.436),(.262*s,.061,-.664),(.344*s,.054,-1.05),(.335*s,-.014,-1.44),(.313*s,-.052,-1.89)]
        m.bone(side+'Leg',leg[0],leg[2],'Breast')
        m.bone(side+'Shin',leg[2],leg[-1],side+'Leg')
        m.bone(side+'Foot',leg[-1],(.315*s,-.08,-2.115),side+'Shin')
        weights=[(.72,side+'Leg'),(.96,side+'Leg'),(1.14,side+'Shin'),(1.89,side+'Shin')]
        def scales(p,a):
            c=stain('513c34','866557',part(-p.z,1.,1.87))
            c=stain(c,'2d2b2a',part(-p.z,.957,.63))
            return stain(c,'382929',.36*part(sin(p.z*143+3*cos(a)),.21,1))
        m.stem(leg,[.144,.112,.065,.045,.033],scales,lambda p:skin(weights,-p.z),14,8)
        m.ball(leg[-1],(.047,.035,.068),'795948',side+'Foot',14,8)
        for j in range(-1,3):
            x=.313*s
            length=(.184,.265,.293,.228)[j+1]
            w=(j-.5)*s
            toe=[leg[-1],(x+w*.023,-.049,-1.946),(x+w*.048,-.046,-1.89-.56*length),
                 (x+w*.065,-.054,-1.89-.81*length),(x+w*.076,-.054,-1.89-length)]
            m.stem(toe,[.024,.019,.015,.017,.01],scales,side+'Foot',8,3)
            p=V(toe[-1])
            m.stem([toe[-2],p,p+V((.003*w,.006,-.019)),p+V((.009*w,.022,-.034))],
                   [.003,.012,.008,.0003],'251e1c',side+'Foot',7,2)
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
            y=h+(f-b)*(.132*sin(pi*t)-.114*t+.008*sin(31*a+3*t)*sin(t*pi))
            z=mix(f,b,t)+.007*t**2*sin(48*a)
            if a<.51:y-=t*.062*part(a,.51,.22)
            p=V((s*a,y,z))
            sweep=a-.27*sin(3*t)+.043*sin(14*a+4*t)
            edge_t=t+.056*sin(4.2*a)+.035*cos(11.3*sweep)+.016*sin(47*a+16*t)
            streak=.12*sin(sweep*42.+t*5.)+.112*sin(sweep*6.1+t*5.)
            c=stain('e0c08a','a36142',.26+streak+.44*(1.-u))
            c=stain(c,'bf6131',part(t,.28,.49)*part(t,.72,.42))
            # Soft-edged pigment bands follow the direction of tension
            # in the patagium. Pale flecks break up the trailing border.
            bars=part(edge_t,.59,.76)+part(t,.261,.091)+part(a,4.05,5.04)
            c=stain(c,'172b31',bars)
            c=stain(c,'426267',part(t,.642,.879)*(.41+.37*cos(10*sweep))+.3*part(t,.15,.07))
            c=stain(c,'e4b675',.61*part(abs(edge_t-.688),.066,.016)*part(a,4.32,3.76))
            punct=part(sin(22.6*sweep),.35,.91)*part(abs(edge_t-.82),.056,.01)
            c=stain(c,'c69a60',.72*punct+.41*part(t,.91,.965)*part(t,1,.961))
            # The membrane gathers in soft pleats along the spars.
            # Compression increases towards the wrist where the chord folds in.
            w=part(a,.13,1.75)
            tuck=part(a,5.41,4.64)
            pleat=V((s*a,h+(.039*sin(16.*t)*(.46+w)+.083*t)*tuck,
                      f+(b-f)*t*(.56-.213*w)))
            m.tucks[len(m.vertices)]=xyz(pleat)
            return p,pigment(c,*p),wingweight(p)
        m.lattice(114,26,membrane,False,s<0,2,patch='wing')
        paths=[edge(p[0]) for p in wing]
        def hand(p,a):
            t=abs(p.x)
            c=stain('18272b','425f5e',part(sin(a)+.17*sin(29*t+6*a),-.6,.5))
            saddle=part(t,.28,.57)*part(t,1.404,.85)
            streak=sin(26*a+.49*sin(11*t+4*a)+.32*sin(t*46))
            c=stain(c,'926444',saddle*part(sin(a),.143,.792)*(.53+.21*streak))
            c=stain(c,'dcc49b',saddle*part(sin(a),.042,-.843)*(.39+.16*streak))
            c=stain(c,'ad7140',part(t,1.73,2.158)*part(t,2.82,2.187)*(.6+.32*sin(94*t)))
            return stain(c,'212d33',part(t,3.39,4.92))
        m.stem(paths,[.183,.174,.114,.094,.076,.06,.046,.036,.03,.022,.012,.003],hand,wingweight,22,8)
        # A short coat tapers from the upper arm to the bare wing
        # membrane. Each fibre shares the skinning under its root.
        for j in range(235):
            a=rng.uniform(.27,.905)
            p=edge(a)
            h=rng.uniform(-2.46,1.53)
            radial=V((.115*s,cos(h),sin(h)))
            tangent=V((0,-sin(h),cos(h)))
            sep=.159-.152*(a-.351) if a<.704 else .105-.05*(a-.704)
            start=p+radial*sep
            along=V((s*.785,-.18,-.71))+radial*.29
            length=rng.uniform(.048,.114)*part(a,1.057,.51)
            col=hand(start,h)
            def fuzz(u,t):
                v=start+length*along*t+.0061*(2*u-1)*(1-.98*t)*tangent
                return v,col*(.66+t*.48),wingweight(v)
            m.lattice(1,1,fuzz,False,False,2)
        # The small, taut membrane between the shoulder and the wrist
        # sweeps over the elbow. Draw it in towards the bone on folding.
        def leading(u,t):
            a=.243+1.873*u
            v=edge(a)
            arch=sin(pi*u)
            chord=max(.0,.196+.299*u-v.z-.059*arch)
            p=v+V((0.,.027*arch*(t+sin(pi*t)),t*chord-.009))
            c=stain('243539','657369',t*.61+.18*cos(u*57+t*9))
            c=stain(c,'c48a52',part(t,.885,1)*arch*.56)
            m.tucks[len(m.vertices)]=xyz(v+V((0.,.009,.022*t)))
            return p,pigment(c,*p),wingweight(p)
        m.lattice(46,7,leading,False,s>0,2)
        m.stem([edge(.98),edge(1.57)-Z*.15,edge(2.11)],[.027,.019,.006],'735443',wingweight,8)
        m.ball(edge(2.142),(.118,.073,.071),'674432',side+'Wrist',15,9)
        for key in range(3):
            base=edge(2.135+.028*key)
            v=V((s*(.021-.081*key),.044,.191-.026*key))
            tip=base+v
            m.stem([base,base+v*.54,tip-Y*.017,tip-Y*.034],[.032,.022,.018,.014],hand,wingweight,9)
            m.stem([tip-Y*.017,tip-Y*.04,tip-Y*.069-Z*.006,tip-Y*.089-Z*.032],
                   [.012,.016,.009,.0007],'21191a',wingweight,8)
    # Stroke markings follow the leading edge of the folded digit.
    # Distal cervicals are long and comparatively straight in azhdarchids.
    # Keep the bill, eyes, and jaw hinge as a single rigid skull assembly.
    def stretch(v):
        x,b,y=v
        return (x,b-.87*part(-b,.46,1.27),y)
    for i,p in enumerate(m.vertices):
        if not any(any(s in name for s in ('Wing','Elbow','Finger','Wrist')) for name in m.weights[i]):
            m.vertices[i]=stretch(p)
    m.lids={i:stretch(p) for i,p in m.lids.items()}
    m.joints=[(name,stretch(a),stretch(b),parent) if name in ('Neck','Cervical2','UpperNeck','Skull','Jaw') else
              (name,a,b,parent) for name,a,b,parent in m.joints]
    return m
# The paddles have thickness, a cambered leading edge and a thin flexible
# trailing edge. Two blended joints carry each paddle through the water.
def paddle(m,tag,z,side,ple,front,parent):
    large=(1 if front else .86) if ple else (1.04 if front else .88)
    root=(.54 if front else .465) if ple else (.593 if front else .566)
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
        rows=[(-.25,0,.057,.09),(-.058,.027,.281,.389),(.187,-.037,.235,.405),
              (.364,-.122,.144,.344),(.529,-.249,.116,.355),(.792,-.455,.098,.461),
              (1.071,-.68,.102,.507),(1.294,-.893,.076,.423),(1.433,-1.187,.052,.263),
              (1.491,-1.425,.028,.112),(1.506,-1.504,.005,.004)]
        top='263846';under='b3b495';edge='53645b';fleck='778971'
    def wing(u,t):
        a=2*pi*u
        w,h,r,b=spline(rows,t)
        w*=large;h*=large
        x=(root+w)*side
        taper=.74+.38*cos(a)
        foil=(.142*cos(a)*part(w,.08,.7)*part(t,1,.78)-.117*part(w,.18,.74)
              -.173*part(t,.57,.93)+.028*sin(3*a)*sin(pi*t)) if not ple else 0
        y=high-.131*sin(t*pi*.82)-max(.0,w-.6)*sweep*.55-sin(a)*r*taper+foil
        Z=z+h+cos(a)*b*large
        q=part(-sin(a),-.41,.28)
        c=stain(under,top,q) if ple else stain('696c58',stain(under,top,q),part(t,.18,.51))
        c=stain(c,edge,part(cos(a),-.69,-.99)*part(t,.43,.92))
        c=stain(c,fleck,(.67 if ple else .36)*part(sin(w*21+1.71*cos(a)+.3*sin(w*9)),.05,.89)*part(t,.37,.7)*q)
        return (x,y,Z),pigment(c,x,y,Z),skin([(root-.12,parent),(root+.18,tag),(root+.51*large,tag),(root+1.23*large,tag+'Tip')],abs(x))
    m.lattice(24,31,wing,flip=side<0,patch='fin')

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
    m.profile(rows(upper),tone,'Skull',40,6,warp=snout_rail,patch='cranium')
    lower=[(-.14,-.027,.042,.017),(-.022,-.054,.169,.069),(.16,-.093,.201,.085),(.25,-.124,.166,.074),
         (.45,-.126,.133,.061),(.632,-.133,.114,.058),(.809,-.115,.103,.051),(.941,-.101,.084,.04),(.988,-.085,.05,.022),(1.0,-.081,.0,0)]
    if ple:lower=[(z,y+.019,x*.746,h*.85) for z,y,x,h in lower]
    m.bone('Jaw',point(0,-.08,.07),point(0,-.128,.87),'Skull')
    m.profile(rows(lower),lambda p,a:stain(light,cheek,part(sin(a),-.6,.5)),'Jaw',32,5,warp=lambda p,a:snout_rail(p,-a),patch='throat')
    # Mouth lining is recessed. Isolated conical crowns interlock with
    # their opposing row. No wide feeding gape during the swim.
    line=[(.148,-.092,.198,.029),(.224,-.096,.183,.025),(.34,-.094,.154,.022),
           (.467,-.085,.132,.021),(.61,-.083,.122,.02),(.729,-.079,.116,.018),(.844,-.075,.103,.015),
           (.92,-.071,.086,.014),(.968,-.068,.067,.015),(.991,-.058,.0,.005)]
    if ple:line=[(z,y+.021,x*.764,h*.95) for z,y,x,h in line]
    m.profile(rows(line),'341920','Skull',25,3,patch='roof')
    def pad(u,t):
        z=.177+t*.804
        h,width,r=sample(line,z)
        a=2*u-1
        y=h-.012+.019*(1-a*a)*sin(pi*t)
        return point(width*.96*a,y,z),stain('944543','512022',abs(a)),'Jaw'
    m.lattice(14,37,pad,False,flip=True,patch='pad')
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
        (7.33,.25,.105,.09),(7.43,.25,.004,.004)],colors,spine,40,5,patch='flank')
    for side,tag in [(1,'L'),(-1,'R')]:
        paddle(m,tag+'Fore',1.01,side,True,True,'Body')
        paddle(m,tag+'Hind',-1.122,side,True,False,'Body')
    snout(m,True)
    return m

def socket(m,sign,wrap,z0,y0,rx,ry,bone,colour,iris=True,lean=0.):
    """Fit an almond-shaped opening to a curved cheek. Its last loop
    returns under the dermis. The dark centre never leaves the socket."""
    s=sign
    def ring(u,t):
        a=u*2*pi
        if iris:
            r,h=spline([(.001,.24),(.21,.231),(.395,.215),(.43,.205),(.56,.178),(.72,.113),
             (.79,.074),(.82,.068),(.834,.03),(.86,.0),(.93,.068),(1.02,.079),(1.14,.01),
             (1.26,.045),(1.41,.047),(1.62,-.17)],t)
            g=sin(39*a+11*r)*.46+.54*cos(59*a-8*r)
            c=stain('060c0d',colour,part(r,.484,.542)*(.7+.29*g))
            c=stain(c,'ce8a3c',.18*part(r,.618,.51)*part(r,.479,.53))
            c=stain(c,'10191d',part(r,.615,.761))
            c=stain(c,'76604a',.36*part(r,.86,.98)*part(r,1.42,1.02))
            c=stain(c,'343f36',part(r,.978,1.27))
            c*=1.-.56*part(sin(a)*r,.26,.91)
            h+=.044*part(r,.819,.984)*part(r,1.64,1.39)*sin(17*r+.33*sin(3*a)+.54*sin(6*a))
            # A narrow break of light along the tear film.
            c=stain(c,'fff8dc',.79*part(hypot(r*cos(a)-.22,r*sin(a)-.349),.139,.067))
            c=stain(c,'d9ebea',.25*part(hypot(r*cos(a)+.187,r*sin(a)-.396),.097,.03))
        else:
            r,h=spline([(.0,.0),(.23,.009),(.44,.007),(.59,.026),(.69,.083),(.8,.096),
                        (1.08,.075),(1.21,.026),(1.44,-.146)],t)
            c=stain('0a1312','2e332d',part(r,.55,.87))
            c=stain(c,colour,part(r,.84,1.27))
        dz=r*cos(a)*rx
        lid=1.-.145*part(r,.63,1.18)*sin(a) if iris else 1.
        yy=y0+ry*r*sin(a)*(1-.043*cos(2*a))*lid+dz*lean
        zz=z0+dz
        d=wrap(yy,zz)+rx*h
        return (s*d,yy,zz),c,bone
    detail=(42,25) if iris else (28,11)
    m.lattice(*detail,ring,flip=s<0,mat=1 if iris else 0)

def pelagic_hide(m,chain):
    # Unlike separate ellipsoids for the face and body, the occiput,
    # orbit and temporal arches are built from the very same rings.
    # Each rib is z, lip line, half width, height above and depth below.
    ribs=[(-8.21,-1.16,.001,.001),(-8.04,-1.031,.042,.102),(-7.72,-.71,.084,.235),
        (-7.31,-.394,.111,.34),(-6.91,-.214,.112,.392),(-6.56,-.143,.126,.365),
        (-6.01,-.105,.172,.379),(-5.5,-.079,.23,.412),(-4.7,-.041,.31,.47),
        (-3.87,-.02,.415,.54),(-3.1,.004,.494,.609),(-2.55,-.01,.577,.675),
        (-1.91,-.026,.686,.725),(-1.15,-.072,.779,.82),(-.57,-.079,.84,.909),
        (.122,-.057,.875,.921),(.9,-.01,.842,.876),(1.43,.0,.801,.806),
        (1.97,.02,.718,.713),(2.5,.062,.618,.625)]
    ribs=[(*r,r[3]) for r in ribs]+[(2.91,.059,.57,.576,.544),(3.17,.026,.545,.549,.483),
        (3.42,-.031,.547,.593,.453),(3.59,-.067,.549,.622,.432),(3.72,-.094,.54,.635,.4),
        (3.84,-.11,.53,.632,.375),(3.985,-.121,.501,.605,.343),
        (4.137,-.134,.464,.564,.32),(4.292,-.137,.418,.511,.287),
        (4.516,-.129,.373,.437,.248),(4.661,-.119,.352,.401,.224),
        (4.84,-.116,.332,.366,.209),(5.06,-.104,.303,.326,.193),
        (5.24,-.082,.272,.291,.177),(5.41,-.056,.236,.253,.157),
        (5.537,-.034,.2,.217,.128),(5.625,-.027,.15,.178,.102),
        (5.69,-.019,.091,.132,.08),(5.729,-.008,.042,.071,.044),
        (5.747,.004,.001,.001,.001)]
    first=24
    bite=ribs[first][0]
    span=len(ribs)-1
    dorsal='233139'
    # Position of the orbit and the external naris, on each side.
    eye=(4.148,.179)
    nare=(4.584,.174)
    def patch(r,a,low):
        z,y,w,up,down=r
        t=sin(a);b=abs(cos(a))
        front=part(z,3.,4.52)
        g=part(z,bite,bite+.105)*part(z,5.746,5.661)
        width=w*cos(a)*(1+(1-b)*.364*front)
        yy=y+(up if not low else down)*t
        # Taper the mandible inside the upper lip, with very little
        # daylight at full closure.
        yy+=g*(.008 if not low else -.010)*(1-abs(t))**3
        width*=1.-g*(.069 if low else .033)*part(abs(t),.21,.0)
        if z>3.44 and not low:
            orbit=((z-eye[0])/.181)**2+((yy-eye[1])/.123)**2
            nares=((z-nare[0])/.109)**2+((yy-nare[1]+.21*(z-nare[0]))/.069)**2
            arch=.057*exp(-((z-4.129)/.247)**2-((yy-.283-.075*(4.08-z))/.078)**2)
            width*=1.+arch/.48-.104*exp(-orbit*1.53)-.062*exp(-nares*1.45)
            ridge=exp(-((abs(width)-.157-.083*(4.68-z))/.051)**2)
            yy+=.027*ridge*part(z,3.44,3.96)*part(z,5.419,4.61)*part(t,.31,.82)
        if 1.6<z<3.83:
            ruff=.011*sin(49*z+4*sin(3*a)+.28*sin(12*a))+.006*sin(93*z+7*a)
            fold=ruff*part(z,2.26,3.16)*part(z,3.76,3.32)*part(t,.21,-.54)
            width*=1+fold;yy+=fold*t
        # Colour structure follows the vertical axis even though the
        # mouth is below the midpoint of the head.
        value=(yy-(y+(up-down)*.5))/max(.001,(up+down)*.5)
        broken=.109*sin(5.34*z+2.76*sin(a*3.18))+.042*cos(23*z+17*a)+.044*sin(21*z+7.43*a)
        wave=value+broken
        saddle=cos(5.75*z+1.42*sin(3.4*a+z*1.51))+.39*cos(10.48*z+.4*sin(9*a))
        upper=stain('5a6b64','192b3a',part(wave,-.412,.41))
        upper=stain(upper,'111923',.67*part(saddle,-.22,.82)*part(wave,-.59,.28))
        cheek=stain('59695c','121e2a',part(wave,-.22,.85))
        c=stain(upper,cheek,.84*part(z,3.13,4.32))
        rosette=sin(16*z+5*a+sin(3.1*z)+.53*cos(13*a))+cos(21*a+2.7*z+.9*cos(6*z))
        c=stain(c,'9c9a76',.19*part(rosette,1.19,1.87)*part(wave,-.72,.12))
        c=stain(c,'dbcfb0',part(wave,-.4,-.756))
        if z>3.45:
            y1=y-.037+.025*cos(14*z)
            jaw=part(z,3.42,3.94)
            c=stain(c,'85764e',.35*exp(-((yy-y1)/.137)**2)*jaw)
            c=stain(c,'d0bf94',.55*part(yy,y+.17,y+.04)*part(yy,y-.033,y)*jaw)
            c=stain(c,'302124',g*part(abs(t),.09,.015))
            trace=yy-.16+.041*cos(6*z)+.037*sin(19*z)
            c=stain(c,'0c1921',.663*exp(-(trace/.112)**2)*part(z,3.33,3.83)*part(z,4.54,4.18))
            c=stain(c,'101d22',.91*exp(-((z-eye[0])/.136)**2-((yy-eye[1])/.091)**2))
            c=stain(c,'101d22',.85*exp(-((z-nare[0])/.11)**2-((yy-nare[1])/.07)**2))
        joint=skin(chain,z) if not low or z<=bite else skin([(bite,'Skull'),(4.02,'Jaw')],z)
        return (width,yy,z),pigment(c,width,yy,z),joint
    def shank(u,t):
        angle=u*2*pi
        return patch(spline(ribs,first*t/span),angle,u>.5)
    junction=len(m.vertices)+56*first*6
    m.lattice(56,first*6,shank,patch='flank')
    m.bone('Jaw',(0,-.115,bite),(0,-.171,5.52),'Skull')
    for low in (False,True):
        def skull(u,t):
            return patch(spline(ribs,(first+(span-first)*t)/span),pi*(u+low),low)
        for i in range(29):
            m.stitches[len(m.vertices)+i]=junction+(int(low)*28+i)%56
        m.lattice(28,(span-first)*7,skull,False,patch='throat' if low else 'cranium')
    # Recessed gums. The cheek stretches between the upper and lower
    # rows for the first quarter of the opening.
    for low in (False,True):
        def palate(u,t):
            rib=spline(ribs,(first+(span-first)*t)/span)
            z,y,w,up,down=rib
            a=2*u-1
            (lip,yy,z),_,bone=patch(rib,0,low)
            x=lip*a
            taper=part(z,bite,3.94)*part(z,5.747,5.537)
            bowl=(1-a*a)*taper
            roll=exp(-((abs(a)-.86)/.118)**2)
            if low:
                tongue=part(abs(a),.74,.35)*part(z,5.63,5.11)*(.91-.144*exp(-41*a*a))
                yy+=bowl*(.061*tongue-.051+.017*roll)
            else:
                yy+=bowl*(.064-.025*roll+.006*cos(78*z-3*abs(a)))
            c=stain('291018','ae6253',part(abs(a),.65,.89))
            if low:c=stain(c,'904844',tongue)
            c=stain(c,'441f19',part(abs(a),.9,1))
            return (x,yy,z),c,bone
        m.lattice(14,7*(span-first),palate,False,flip=low,patch='pad' if low else 'roof')
    def cheekwrap(yy,z):
        y,w,up,down=sample(ribs,z)
        a=asin(clamp((yy-y)/up))
        return patch([z,y,w,up,down],a,False)[0][0]
    for side in (-1,1):
        socket(m,side,cheekwrap,*eye,.088,.067,'Skull','905928',lean=-.103)
        socket(m,side,cheekwrap,*nare,.067,.022,'Skull','24302c',False,-.19)
        for k in range(13):
            z=4.531+.086*k+.018*cos(4.919*k)+side*.005
            y,w,up,dn=sample(ribs,z)
            # Small irregular openings on the maxilla, distinct from the
            # much larger paired nares. Recess the rim into the skin.
            def pore(u,t):
                a=u*2*pi
                radius=.0054+.0019*sin(5.5*k)
                yy=y+.043+.008*sin(1.6*k)+radius*t*sin(a)
                zz=z+1.24*radius*t*cos(a)
                d=cheekwrap(yy,zz)+.0015-.0029*t**4
                return (side*d,yy,zz),stain('342e27','887757',t),'Skull'
            m.lattice(7,3,pore,flip=side<0)
        def corners(u,t):
            z=mix(bite,4.07,u)
            y,w,up,down=sample(ribs,z)
            yy=y+.024*(1-2*t)
            return (side*(w-.06-.05*u),yy,z),'662d2f',skin([(bite,'Skull'),(3.98,'Jaw')],mix(bite,z,t))
        m.lattice(11,6,corners,False,flip=side<0)
        for lower in (False,True):
            for j in range(15):
                z=4.023+.11*j+.005*sin(j*1.314)+(.049 if lower else 0)
                y,w,up,down=sample(ribs,z)
                width=.727 if lower else .825
                length=(.077 if lower else .109)*(.94+.128*sin(j*.978)+.074*cos(j*5.1))*part(z,5.82,5.39)
                x=w*width*side
                sideSign=1 if lower else -1
                def tooth(u,t):
                    a=u*2*pi
                    r=(.026 if lower else .034)*(1-.993*t**1.43)*(.96+.086*sin(j*9.3))
                    b=y+sideSign*(-.041+length*t)
                    c=stain('74413b','dfcfaa',part(t,.13,.73))
                    return (x*(1-.118*t*t)+r*cos(a),b,z-.032*t*t+r*sin(a)*1.14),c,'Jaw' if lower else 'Skull'
                m.lattice(9,6,tooth,flip=lower)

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
    pelagic_hide(m,chain[::-1])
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
    m.lattice(28,44,fluke,patch='fluke')
    for side,tag in [(1,'L'),(-1,'R')]:
        paddle(m,tag+'Fore',1.88,side,False,True,'Neck')
        paddle(m,tag+'Hind',-1.752,side,False,False,'Tail0')
    return m


if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    out=Path(args[0]);out.mkdir(exist_ok=True,parents=True)
    for name in args[1:]:globals()[name]().save(out)

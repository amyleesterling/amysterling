"""Small mesh and material helpers for the safari's Blender props.

Author in right-handed glTF space (+Y up, +Z forward). Wire the surface
maps explicitly so that the mobile GLB contains the same detail as Blender.
"""
from pathlib import Path
from math import sin,cos,tau
import tempfile
import struct,json,io
from PIL import Image
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parent
tmp=tempfile.TemporaryDirectory()

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def xyz(p):
    return (p[0],-p[2],p[1])

def surface(name,image,rough=.53,metal=0,alpha=False):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    tree=mat.node_tree
    shader=tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    filepath=Path(tmp.name)/(name+'.png')
    image.save(filepath)
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.location=(-400,280)
    tex.image=bpy.data.images.load(str(filepath))
    tex.image.pack()
    tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
    if alpha:
        mat.surface_render_method='BLENDED'
        tree.links.new(tex.outputs['Alpha'],shader.inputs['Alpha'])
    else:
        mat.use_backface_culling=True
    return mat

class Form:
    def __init__(self):
        self.vertices=[]
        self.faces=[]
        self.uv=[]
    def point(self,p,uv):
        self.vertices.append(p)
        self.uv.append(uv)
        return len(self.uv)-1
    def patch(self,rows,flip=False):
        for a,b in zip(rows,rows[1:]):
            for i in range(len(a)-1):
                face=(a[i],b[i],b[i+1],a[i+1])
                self.faces.append(face[::-1] if flip else face)
    def sweep(self,spine,radii,n=8,uv=lambda u,v:(u,v),up=(0,1,0),shape=None):
        """Tubes with parallel-transport frames. Radii may be elliptical."""
        path=[Vector(p) for p in spine]
        t=Vector(up)
        rows=[]
        for j,p in enumerate(path):
            v=j/(len(spine)-1)
            direction=(path[min(j+1,len(path)-1)]-path[max(0,j-1)]).normalized()
            if abs(t.dot(direction))>.999:
                t=Vector((0,0,1)) if abs(direction.z)<.95 else Vector((1,0,0))
            left=t.cross(direction).normalized()
            t=direction.cross(left).normalized()
            r=radii[j]
            rx,ry=r if isinstance(r,tuple) else (r,r)
            row=[]
            for k in range(n+1):
                u=k/n
                a=tau*u
                amp=shape(a,v) if shape else 1
                vertex=p+amp*(left*(rx*sin(a))+t*(ry*cos(a)))
                row.append(self.point(vertex,uv(u,v)))
            rows.append(row)
        self.patch(rows)
        for row,reverse in [(rows[0],False),(rows[-1],True)]:
            self.faces.append(row[-2::-1] if reverse else row[:-1])
    def finish(self,name,mat,pivot=(0,0,0),scale=1):
        objmesh=bpy.data.meshes.new(name)
        objmesh.from_pydata([xyz((Vector(p)-Vector(pivot))*scale) for p in self.vertices],[],self.faces)
        uv=objmesh.uv_layers.new(name='Surface')
        for face in objmesh.polygons:
            face.use_smooth=len(face.vertices)<=4
            for k in face.loop_indices:
                uv.data[k].uv=self.uv[objmesh.loops[k].vertex_index]
        # Copy smooth normals across the unwrapped seam while retaining UVs.
        objmesh.update()
        by_position={}
        for vertex in objmesh.vertices:
            key=tuple(round(a,7) for a in vertex.co)
            by_position.setdefault(key,Vector()).__iadd__(vertex.normal)
        normals=[by_position[tuple(round(a,7) for a in vertex.co)].normalized() for vertex in objmesh.vertices]
        objmesh.normals_split_custom_set_from_vertices(normals)
        obj=bpy.data.objects.new(name,objmesh)
        obj.location=xyz(Vector(pivot)*scale)
        bpy.context.scene.collection.objects.link(obj)
        objmesh.materials.append(mat)
        return obj


def compact(path):
    # Pack procedural textures with web-friendly compression. All the
    # supported browsers decode WebP, including current mobile Safari.
    raw=path.read_bytes()
    size=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+size])
    blob=raw[28+size:]
    target=bytearray()
    images={img['bufferView']:img for img in doc.get('images',[])}
    for i,view in enumerate(doc['bufferViews']):
        pos=view.get('byteOffset',0)
        data=blob[pos:pos+view['byteLength']]
        if i in images:
            out=io.BytesIO()
            img=Image.open(io.BytesIO(data))
            img.save(out,'WEBP',method=5,quality=89)
            images[i]['mimeType']='image/webp'
            data=out.getvalue()
        view.update(byteOffset=len(target),byteLength=len(data))
        target.extend(data)
        target.extend(bytes(-len(target)%4))
    for tex in doc.get('textures',[]):
        tex.setdefault('extensions',{})['EXT_texture_webp']={'source':tex.pop('source')}
    for key in ['extensionsUsed','extensionsRequired']:
        doc.setdefault(key,[]).append('EXT_texture_webp')
    doc['buffers'][0]['byteLength']=len(target)
    header=json.dumps(doc,separators=(',',':')).encode()
    header+=b' '*(-len(header)%4)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(target),len(header),b'JSON')+
                     header+struct.pack('<I4s',len(target),b'BIN\0')+target)

def export(name,output):
    output=Path(output)
    output.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(output/(name+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets'/(name+'.glb')),export_format='GLB',
        export_yup=True,export_normals=True,export_animations=False,export_cameras=False,
        export_lights=False,export_image_format='AUTO')
    compact(ROOT/'assets'/(name+'.glb'))

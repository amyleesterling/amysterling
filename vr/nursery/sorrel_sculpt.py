"""Sorrel's torso underneath the moving arms. Blender coordinates in, out.

Replace the folded contour and its baked shading together. The small body
feathers follow the slope of the breast, even when the arm lifts clear.
"""
import numpy as np
from PIL import Image
from nature_mesh import surface

def ramp(x,a,b):
    f=np.clip((x-a)/(b-a),0,1)
    return f*f*(3-2*f)

def covert_coat():
    rng=np.random.default_rng(42)
    # Local coordinates on the side in standing heights, bill to the right.
    v,u=np.mgrid[1:0:768j,0:1:1024j].astype('f')
    y=.24+.60*v
    z=.84*u-.11
    along=z-.20*y+.007*np.sin(z*82+y*22)+.004*np.cos(y*165)
    across=y-.13*z+.24*(z-.26)**2+.006*np.cos(43*z+37*y)
    # Staggered, tapered half-lapped rows of feathers. Each barb runs
    # diagonally out from a quill. Dapple the shafts near the shoulder.
    row=across*42
    edge=2*(row-np.rint(row))
    col=(along*.95-.023*np.abs(edge)**1.7)*20+.423*np.rint(row)
    root=col-np.floor(col)
    keyed=np.sin(np.floor(col)*26.49+np.rint(row)*32.19)
    fork=np.cos(85*col+52*np.abs(edge)+6*np.sin(11*row))
    bars=np.cos(77*along-21*across+.57*np.cos(161*across))
    shade=.88+.16*keyed+.17*bars+.054*fork+.15*np.sin(4*root+.7)-.28*edge**4
    shade+=.27*np.exp(-135*(edge-.09)**2)*(1-root)
    shade+=.08*rng.standard_normal(col.shape)
    pale=ramp(across+.007*bars,.536,.39)
    rust=np.array([149,95,55])*shade[...,None]
    cream=np.array([211,174,132])*(.57+.44*shade[...,None])
    color=rust+(cream-rust)*pale[...,None]
    return Image.fromarray(np.clip(color,0,255).astype('uint8'))

def resculpt(mesh,coords,hip):
    x,y,z=coords[:,0],coords[:,2],hip-coords[:,1]
    width=np.abs(x)
    # Elliptic rib cage, separate rounded haunch, shoulder cap, and a
    # smooth handoff to the original belly, neck, back and legs.
    field=ramp(y,.318,.429)*ramp(y,.77,.682)*ramp(z,-.061,.103)*ramp(z,.629,.518)
    depth=np.maximum(0,1-((y-.573)/.227)**2-((z-.298)/.36)**2)
    ribs=.154*np.sqrt(depth)
    haunch=.158*np.sqrt(np.maximum(0,1-((z-.214)/.22)**2-((y-.399)/.286)**2))
    chest=.141*np.sqrt(np.maximum(0,1-((z-.443)/.184)**2-((y-.604)/.165)**2))
    contour=np.maximum.reduce([ribs,haunch,chest])
    # Retain the relative depth of the feather relief at the breast.
    inner=np.maximum(.017,contour-.047)
    amt=field*ramp(width,inner-.03,inner+.034)
    target=contour+.17*(width-.207)
    x[:]=np.sign(x)*(width+amt*(np.maximum(.021,target)-width))
    # A long, stiff counterbalance with a compliant distal third.
    coords[:,1]+=.165*np.maximum(0,-z+.046)
    feathered=(width>.057+.094*ramp(y,.53,.357))&(z>.008)&(z<.573)&(y>.359)&(y<.72)
    # Cover the dark lower folded primaries right down to their ends.
    feathered|=(width>.049)&(z>.071)&(z<.478)&(y>.342)&(y<.615)
    mesh.data.materials.append(surface('Russet flank',covert_coat(),.96))
    uv=mesh.data.uv_layers.active.data
    for face in mesh.data.polygons:
        if sum(feathered[i] for i in face.vertices)<2:continue
        face.material_index=1
        for k in face.loop_indices:
            i=mesh.data.loops[k].vertex_index
            uv[k].uv=((z[i]+.11)/.84,(y[i]-.24)/.60)
    mesh.data.vertices.foreach_set('co',coords.astype('f').ravel())
    mesh.data.update()
    # Clear the old wing normals, respecting the duplicated UV seams.
    normals=np.array([v.normal[:] for v in mesh.data.vertices])
    _,ids=np.unique(coords.round(5),axis=0,return_inverse=True)
    ids=ids.ravel()
    common=np.zeros((int(ids.max()+1),3))
    tri=np.array([p.vertices[:] for p in mesh.data.polygons])
    a,b,c=coords[tri].transpose(1,0,2)
    face_norm=np.cross(b-a,c-a)
    for col in tri.T:np.add.at(common,ids[col],face_norm)
    common/=np.maximum(1e-10,np.linalg.norm(common,axis=1)[:,None])
    normals[amt>0]=common[ids[amt>0]]
    mesh.data.normals_split_custom_set_from_vertices(normals.tolist())

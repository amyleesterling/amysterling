// Measured in metres. A batch covers one wing, so a visitor looking into
// the court does not submit the entire garden to the GPU (or vice versa).
import * as T from './three.module.min.js'
import {mergeGeometries} from './merge.js'
const {PI,sin,cos,abs}=Math
export const TAU=PI*2
export const vec=(...xyz)=>new T.Vector3(...xyz)
export const seedRandom=n=>()=>((n=n*16807%2147483647)/2147483647)
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))

// Parts of the gilded woodwork share a single high resolution texture atlas.
export const bands={sun:[0,.223],lotus:[.224,.481],signs:[.483,.723],reed:[.725,.997],rosettes:[.834,.928],petals:[.728,.826]}
const palette={
  limestone:['block',0xffefd4,4.6],wall:['block',0xe6d1b2,5.2],
  plaster:['white_plaster_rough_01',0xffe5b8,2.3],black:['granite_wall',0x3e3a3b,3.8],
  flag:['tile',0xffecc1,5.9,.67],copper:['white_plaster_rough_01',0xb06836,.8,.38,.45],
  alabaster:['white_plaster_rough_01',0xf3dba8,1.6,.42],
  teak:['rough_wood',0xdbaa73,3.2],ebony:['rough_wood',0x82442d,2.2],
  azure:['white_plaster_rough_01',0x124d59,1.25,.48],royal:['white_plaster_rough_01',0x183359,2,.49],
  blue:['white_plaster_rough_01',0x105483,1.5,.36],carmine:['white_plaster_rough_01',0xb54626,2.3],
  dark:['white_plaster_rough_01',0x342522,1.8],
  gold:[null,0xf4b758,.88,.28,.83],paleGold:[null,0xffda88,.73,.25,.76],
  linenwhite:['rough_linen',0xffdda9,.52],textile:['rough_linen',0xffe6bf,.77],wine:['rough_linen',0x942925,1.1],
  navy:['rough_linen',0x173657,1.6],teal:['rough_linen',0x157572,1.13],
  inlay:['inlay',0xfff7e8,1,.45,.31],relief:['procession',0xfff5e4,1,.83],
  sand:['sand_01',0xffdb98,9.4],path:['path',0xfff2ca,5.2],lawn:['meadow',0xe1e49a,11],
  turquoise:['white_plaster_rough_01',0x10686c,2,.42],
  obsidian:[null,0x25201a,.5,.23,.37],ochre:[null,0xb75330,.74,.62],
  malachite:[null,0x137f7e,.7,.22,.18],lapis:[null,0x193c76,.55,.31,.14],ruby:[null,0xb33821,.6,.24,.17],
}
function finishMaterial(name,texture){
 const [src,color,,roughness=.83,metalness=0]=palette[name]
 const m=new T.MeshStandardMaterial({color,roughness,metalness,vertexColors:true})
 if(['block','tile','meadow','path'].includes(src)){
  const file='estate/'+src
  m.map=texture(file+'.webp')
  m.normalMap=texture(file+'-n.webp',false)
  m.roughnessMap=texture(file+'-r.webp',false)
  m.normalScale.setScalar(src==='block'?.58:.41)
 }else if(src==='inlay'||src==='procession'){
  m.map=texture('estate/'+src+'.webp')
  m.bumpMap=m.map;m.bumpScale=src==='inlay'?.004:.011
  m.side=T.DoubleSide
  if(src==='inlay'){
   // Gilding, enamel and the dark recesses of the carving reflect differently.
   m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     float leaf=smoothstep(.05,.36,diffuseColor.r-diffuseColor.b)*smoothstep(.02,.26,diffuseColor.g);
     metalnessFactor=.09+.57*leaf; roughnessFactor=.48-.19*leaf;
    `)
   }
  }
 }else if(src){
  m.map=texture(src+'_diff.jpg')
  m.normalMap=texture(src+'_nor_gl.jpg',false)
  m.normalScale.setScalar(src==='rough_linen'?.4:.24)
 }else if(metalness>.3){
  m.normalMap=texture('clay_plaster_nor_gl.jpg',false)
  m.normalScale.setScalar(.07)
  m.envMapIntensity=1.55
 }
 if(['textile','wine','navy','teal'].includes(name))m.side=T.DoubleSide
 return m
}

export function masonry(parent,texture,rand=seedRandom(795)){
 const parts=new Map(),mats=new Map()
 let detail=null
 function nearby(x,z,distance,draw){
  const old=detail
  detail={x,z,r2:distance**2}
  draw()
  detail=old
 }
 function material(name){
  if(!mats.has(name))mats.set(name,finishMaterial(name,texture))
  return mats.get(name)
 }
 function add(name,g,x=0,y=0,z=0,ry=0,rx=0,rz=0,amount=1,occlude=0){
  if(!g.index)throw Error('An indexed surface is required for '+name)
  if(!parts.has(name))parts.set(name,[])
  if(!g.attributes.color){
   const p=g.attributes.position,c=new Float32Array(p.count*3)
   const light=amount*(.939+.106*rand())
   if(occlude)g.computeBoundingBox()
   const min=g.boundingBox?.min.y,max=g.boundingBox?.max.y
   for(let i=0;i<p.count;i++){
    const shade=occlude?light*(1-occlude*(1-clamp((p.getY(i)-min)/(max-min+.001)))**3):light
    c[3*i]=shade;c[3*i+1]=shade;c[3*i+2]=shade
   }
   g.setAttribute('color',new T.BufferAttribute(c,3))
  }
  if(rx)g.rotateX(rx)
  if(rz)g.rotateZ(rz)
  if(ry)g.rotateY(ry)
  if(detail)g.userData.detail=detail
  g.translate(x,y,z);parts.get(name).push(g)
  return g
 }
 function box(k,x,y,z,w,h,d,ry=0,rx=0,rz=0,tint=1){
  const g=new T.BoxGeometry(w,h,d),{position:p,uv,normal:n}=g.attributes
  const unit=palette[k][2],a=rand(),b=rand()
  for(let i=0;i<p.count;i++){
   const u=(abs(n.getX(i))>.5?p.getZ(i):p.getX(i)),v=(abs(n.getY(i))>.5?p.getZ(i):p.getY(i))
   uv.setXY(i,u/unit+a,v/unit+b)
  }
  return add(k,g,x,y,z,ry,rx,rz,tint)
 }
 function decorate(g,strip,reps=1){
  const [a,b]=typeof strip==='string'?bands[strip]:strip
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*reps,1-b+uv.getY(i)*(b-a))
  return g
 }
 function panel(strip,x,y,z,w,h,reps=1,ry=0,rx=0,rz=0,tone=1){
  const g=new T.PlaneGeometry(w,h),isMural=strip==='relief'
  decorate(g,isMural?[.002,.998]:strip,reps)
  return add(isMural?'relief':'inlay',g,x,y,z,ry,rx,rz,tone)
 }
 function shaft(k,x,y,z,r,h,t=r,n=24,strip,reps=1){
  const g=new T.CylinderGeometry(t,r,h,n,h>2?5:1,!!strip)
  if(strip)decorate(g,strip,reps)
  else{
   const uv=g.attributes.uv,unit=palette[k][2],u=rand(),v=rand()
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(r*TAU/unit))+u,uv.getY(i)*h/unit+v)
  }
  return add(k,g,x,y,z,0,0,0,1,h>1.8?.38:0)
 }
 function lathe(k,x,y,z,profile,n=36,strip=null,reps=1){
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n)
  const uv=g.attributes.uv,pts=profile.length,y0=profile[0][1],dy=profile[pts-1][1]-y0
  if(strip){
   if(dy>0)for(let i=0;i<uv.count;i++)uv.setY(i,(profile[i%pts][1]-y0)/dy)
   decorate(g,strip,reps)
  }
  return add(k,g,x,y,z)
 }
 function bar(k,a,b,r,t=r,n=10){
  const start=vec(...a),dest=vec(...b),axis=dest.clone().sub(start)
  const g=new T.CylinderGeometry(t,r,axis.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),axis.normalize()))
  return add(k,g,...start.lerp(dest,.5).toArray())
 }
 function curve(k,points,r,n=14,sides=7){
  const line=new T.CatmullRomCurve3(points.map(q=>vec(...q)))
  return add(k,new T.TubeGeometry(line,n,r,sides))
 }
 function ring(k,x,y,z,r,t,rx=PI/2,ry=0){
  return add(k,new T.TorusGeometry(r,t,6,r>.5?48:26),x,y,z,ry,rx)
 }
 function oval(k,x,y,z,w,h,d,ry=0,rx=0,rz=0,n=14){
  return add(k,new T.SphereGeometry(1,n,Math.max(6,n>>1)).scale(w,h,d),x,y,z,ry,rx,rz)
 }
 function finish(label='',cast=true){
  for(const [k,list] of parts){
   const geometry=mergeGeometries(list)
   const mesh=new T.Mesh(geometry,material(k))
   if(list.some(g=>g.userData.detail)){
    // Keep the surface and distant outline. Omit fine carvings when their
    // features are smaller than a pixel. Update just the indices on crossings.
    const ranges=[],idx=geometry.index,source=idx.array.slice()
    idx.setUsage(T.DynamicDrawUsage)
    let offset=0
    for(const g of list){
     const limit=g.userData.detail,n=g.index.count
     if(ranges.length&&ranges.at(-1).limit===limit)ranges.at(-1).to+=n
     else ranges.push({limit,from:offset,to:offset+n,show:true})
     offset+=n
    }
    mesh.userData.adjustRelief=pos=>{
     let change=false
     for(const range of ranges){
      const limit=range.limit
      if(!limit)continue
      const draw=(pos.x-limit.x)**2+(pos.z-limit.z)**2<limit.r2
      if(range.show!==draw){range.show=draw;change=true}
     }
     if(!change)return
     let n=0
     for(const r of ranges)if(r.show){
      idx.array.set(source.subarray(r.from,r.to),n);n+=r.to-r.from
     }
     idx.clearUpdateRanges()
     if(n){idx.addUpdateRange(0,n);idx.needsUpdate=true}
     geometry.setDrawRange(0,n)
    }
   }
   mesh.receiveShadow=true
   mesh.castShadow=cast&&k!=='inlay'&&k!=='relief'
   mesh.name=label+' · '+k
   parent.add(mesh)
  }
  parts.clear()
 }
 return {add,nearby,box,panel,shaft,bar,lathe,curve,ring,oval,finish,material,decorate}
}

export function patch(cols,rows,sample){
 const g=new T.BufferGeometry(),p=[],uv=[],idx=[],color=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,k=p.length/3,[x,y,z,t=u,h=v,shade]=sample(u,v)
  p.push(x,y,z);uv.push(t,h)
  if(shade!==undefined)color.push(shade,shade,shade)
  if(i&&j)idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(color.length)g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

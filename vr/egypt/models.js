import * as T from './three.module.min.js'
import {GLTFLoader} from './GLTFLoader.js'
import {MeshoptDecoder} from './meshopt.js'
import {clone} from './SkeletonUtils.js'

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const models=new Map(),pending=new Map(),lods=new WeakMap()
const residents=['lady','official','captain']
const market=['grainseller','dockworker','lady','official','baker','porter','sailor','captain','steward','bread','fruit','figs','wheat','nilotic','onions','catch','coffer','urn']
const voyage=['dockworker',...residents,'guard','guardred','lotuslady','porter','sailor','baker','steward','bread','figs','wheat','nilotic','lion','urn','fruit','onions']
const bakers=['baker','lady','sailor','porter','official','fruit','wheat','bread','nilotic']
const shore=['flutist','sailor','captain','wheat','nilotic','fruit','figs','bread','onions']
const royal=['harpist','flutist','menkaure','throne','queen','lotuslady','steward','guard','guardred','bearer','plume','falcon','coffer','cat','urn','lion','lotus','shelves']

// Prefer the smaller textures on phones and standalone headsets. Animation
// and geometry are identical, so switching the texture budget cannot alter a pose.
const quality=new URLSearchParams(location.search).get('quality')
export const compact=quality==='light'||quality!=='full'&&(matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>0||navigator.deviceMemory<=4)
const lightAssets=new Set([...market,...royal,...voyage,...shore,...bakers])
const compactSheets=new Set('aswan sky bark clouds leaves materials palm-n procession meadow path block tile meadow-n path-n tile-n block-n ashlar-Diffuse ashlar-Rough ashlar-nor_gl limestone blocks'.split(' '))
export function surfaceURL(url){
 if(!compact)return url
 const name=url.replace('estate/','').replace(/\.(jpg|webp)$/,'')
 return compactSheets.has(name)||/_(diff|nor_gl)$/.test(name)?'estate/pocket/'+name+'.webp':url
}

// Each GLB holds one copy of the attributes and two sets of triangle indices.
// Every instance shares the surfaces, but owns its own skeleton and animation.
function decode(model){
 const {scene}=model
 scene.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true
  o.userData.sharedAsset=true
  if(o.material.map)o.material.map.anisotropy=4
  o.material.normalScale?.setScalar(.67)
  o.material.envMapIntensity=o.isSkinnedMesh?1.48:1.82
  const {lodIndex,lodCount}=o.userData
  if(lodIndex){
   const data=Uint8Array.from(atob(lodIndex),c=>c.charCodeAt(0))
   const indices=new Uint32Array(lodCount)
   MeshoptDecoder.decodeIndexBuffer(new Uint8Array(indices.buffer),lodCount,4,data)
   const high=o.geometry,low=new T.BufferGeometry()
   for(const [k,v] of Object.entries(high.attributes))low.setAttribute(k,v)
   low.setIndex(new T.BufferAttribute(new Uint16Array(indices),1))
   low.boundingBox=high.boundingBox
   low.boundingSphere=high.boundingSphere
   const pair={high,low}
   lods.set(high,pair);lods.set(low,pair)
   delete o.userData.lodIndex
  }
 })
 return model
}
async function fetchModel(name){
 if(compact&&lightAssets.has(name)){
  try{return await loader.loadAsync('estate/pocket/'+name+'.glb')}catch(e){console.warn('Using the full model for',name,e.message)}
 }
 return loader.loadAsync('estate/'+name+'.glb')
}
async function load(name){
 if(models.has(name))return models.get(name)
 if(!pending.has(name))pending.set(name,fetchModel(name).then(decode).then(asset=>{
  models.set(name,asset)
  return asset
 }).finally(()=>pending.delete(name)))
 return pending.get(name)
}
function release(name){
 const model=models.get(name)
 if(!model)return
 model.scene.traverse(o=>{
  if(!o.isMesh)return
  lods.get(o.geometry)?.low.dispose()
  o.geometry.dispose()
  for(const t of new Set(Object.values(o.material).filter(v=>v?.isTexture))){
   t.dispose();t.image?.close?.()
  }
  o.material.dispose()
 })
 models.delete(name)
}
let active=new Set(),recent=[]
// Inspection uses the full texture and dense mesh only for the object in
// hand. Keep a short history for Back, without evicting a model in the world.
export async function studyModel(name){
 const asset=await load(name)
 if(!active.has(name)){
  recent=[name,...recent.filter(n=>n!==name)]
  for(const n of recent.splice(3))if(!active.has(n))release(n)
 }
 return asset
}
export function shelfCopy(name){
 const source=models.get('shelves')?.scene.getObjectByName(name)
 if(!source)return null
 const holder=new T.Group()
 holder.name=name
 holder.add(source.clone())
 holder.extent=source.userData.extent
 return holder
}
export async function prepareModels(stop){
 const names=({3:['coffer','jackal','urn','blooms'],4:['horizon','lady','porter','official','sailor','bread','captain'],5:[...residents,...royal],6:[...residents,...royal],7:shore,8:market,9:bakers,10:['bread'],12:voyage})[stop]??[]
 active=new Set(names);recent=[]
 const jobs=names.filter(n=>!models.has(n))
 if(jobs.length){
  const veil=document.getElementById('veil')
  const label=document.createElement('div'),text=document.createElement('span'),bar=document.createElement('progress')
  label.className='preparing';text.textContent=({3:'Lighting the chamber…',4:'Visiting the Sphinx…',7:'On the riverbank…',8:'Opening the market…',9:'Visiting the baker…',10:'Returning to Maker Station…',12:'Getting the boats ready…'})[stop]??'Opening the royal court…'
  bar.max=jobs.length;bar.value=0
  label.append(text,bar)
  veil.replaceChildren(label)
  let done=0
  async function work(){
   while(jobs.length){
    const key=jobs.shift()
    try{await load(key)}catch{
     try{await load(key)}catch(e){console.warn('Could not load the model',key,e.message)}
    }
    bar.value=++done
   }
  }
  await Promise.all([work(),work(),work(),work()])
  label.remove()
 }
 // Dispose after the previous scene detaches, before rendering the next.
 return ()=>{for(const key of models.keys())if(!names.includes(key))release(key)}
}
export function modelCopy(name){
 const asset=models.get(name)
 if(!asset)return null
 const root=clone(asset.scene)
 root.name=name
 const parts=[]
 root.traverse(o=>{if(o.isMesh){
  const pair=lods.get(o.geometry)
  if(pair)parts.push([o,pair])
  if(o.isSkinnedMesh)o.boundingSphere=new T.Sphere(new T.Vector3(0,.88,0),1.32)
 }})
 root.setDetail=near=>{for(const [part,pair] of parts)part.geometry=near?pair.high:pair.low}
 root.animations=asset.animations
 return root
}
export function object3D(name){
 const root=modelCopy(name)
 if(!root)return null
 const [min,max]=root.userData.limits
 root.position.set(-(min[0]+max[0])/2,-min[1],-(min[2]+max[2])/2)
 const base=new T.Group()
 base.add(root)
 base.name=name
 base.extent=max.map((n,i)=>n-min[i])
 base.setDetail=root.setDetail
 return base
}
export function exhibit(scene,name,x,y,z,height,yaw=0){
 const g=object3D(name)
 if(!g)return
 g.scale.setScalar(height/g.extent[1])
 g.userData.distanceDetail=true
 g.position.set(x,y,z)
 g.rotation.y=yaw
 scene.add(g)
 return g
}

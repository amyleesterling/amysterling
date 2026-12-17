// Check the actual fruit and branch buffers after instancing and LOD selection.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const canvas=new Proxy({},{get:()=>()=>canvas});
globalThis.Path2D=class{constructor(){return canvas}};
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const T=await import('three');
const {sites,plantings}=await import('../estate-plan.js');
const {landmarks}=await import('../estate-features.js');
const {cherryFork,blossomTrees}=await import('../sakura.js');
const {x,z,reach}=sites[2],origin=new T.Vector3(x,0,z);
const trees=plantings.filter(p=>p[5]==='cherry');
const orchard=trees.map((pose,i)=>({pose,i})).filter(({pose:[a,,b]})=>Math.hypot(a-x,b-z)<reach);
assert.equal(orchard.length,14);
for(const low of [true,false]){
  const world=new T.Group(),stops=landmarks(world,{},low),fruit=world.getObjectByName('Orchard cherries');
  stops.update(0,origin,null);
  assert(fruit.visible);
  assert.equal(fruit.children.length,1);
  const geom=fruit.children[0].geometry,{position,color,normal}=geom.attributes;
  const span=position.count/orchard.length;
  assert(Number.isInteger(span));
  const grove=new T.Group(),bark=new T.Texture(),update=blossomTrees(grove,bark,trees,low,true);
  const matrix=new T.Matrix4(),tri=new T.Triangle(),tmp=new T.Vector3();
  let gap=Infinity;
  for(const [j,{pose,i}] of orchard.entries()){
    const [a,,b,h]=pose,anchor=cherryFork(pose,i,x);
    const berries=[],green=[];
    let connected=false,red=false;
    for(let k=j*span;k<(j+1)*span;k++){
      const p=new T.Vector3().fromBufferAttribute(position,k).add(fruit.parent.position);
      assert(tmp.fromBufferAttribute(normal,k).length()>.9);
      connected||=p.distanceTo(anchor)<.001;
      // Each dimpled fruit is one uninterrupted run of red vertices.
      if(color.getX(k)>5*color.getY(k)){
        if(!red)berries.push(new T.Box3());
        berries.at(-1).expandByPoint(p);
        red=true;
      }else{
        red=false;
        if(color.getY(k)>color.getX(k))green.push(p);
      }
    }
    assert(connected,'spur must start in the branch');
    assert.equal(berries.length,2);
    const pair=berries.map(box=>box.getCenter(new T.Vector3()));
    assert(pair[0].distanceTo(pair[1])>.19,'separate cherries');
    for(const c of pair)assert(green.some(p=>p.distanceTo(c)<.04),'stem enters fruit');
    for(const distance of [1,4,8]){
      update(0,new T.Vector3(a+h*distance,1.55,b),null);
      let wood;
      meshes:for(const m of grove.children)if(m.visible&&m.isInstancedMesh&&m.material.map===bark){
        for(let k=0;k<m.count;k++){
          m.getMatrixAt(k,matrix);
          if(Math.hypot(matrix.elements[12]-a,matrix.elements[14]-b)<.001){wood=m.geometry;break meshes}
        }
      }
      assert(wood);
      const up=new T.Ray(anchor,new T.Vector3(0,1,0)),down=new T.Ray(anchor,new T.Vector3(0,-1,0));
      let above=false,below=false;
      const ix=wood.index.array;
      for(let k=0;k<ix.length;k+=3){
        tri.setFromAttributeAndIndices(wood.attributes.position,ix[k],ix[k+1],ix[k+2]);
        const {a,b,c}=tri;
        a.applyMatrix4(matrix);b.applyMatrix4(matrix);c.applyMatrix4(matrix);
        above||=!!up.intersectTriangle(a,b,c,false,tmp)&&tmp.distanceTo(anchor)<.3;
        below||=!!down.intersectTriangle(a,b,c,false,tmp)&&tmp.distanceTo(anchor)<.3;
        for(const centre of pair)gap=Math.min(gap,tri.closestPointToPoint(centre,tmp).distanceTo(centre)-.09);
      }
      assert(above&&below,'wood must enclose the socket at every visible LOD');
    }
  }
  assert(gap>.08,'keep the entire fruit below the limbs');
  stops.update(0,new T.Vector3(x,45,z),null);
  assert(!fruit.visible,'cull the fruit before the skyline');
  console.log(low?'Mobile':'Desktop', '28 cherries, 14 sockets, 3 wood levels, clearance',gap.toFixed(3),'m,',geom.index.count/3,'triangles');
}

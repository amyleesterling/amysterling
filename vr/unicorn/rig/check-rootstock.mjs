// Require actual, transformed mesh vertices to clear the triangle terrain
// and every neighboring stem. Include both index ranges and wind limits.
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
const {meadowDells,orchardArt}=await import('../meadow-dells.js');
const {prairie}=await import('../cloudberry-plan.js');
const {blossomTrees}=await import('../sakura.js');
const {plantings}=await import('../estate-plan.js');
const {walkingSurface}=await import('../garden-steps.js');
const p=new T.Vector3(),m=new T.Matrix4(),q=new T.Vector3();
const herbs=['Lady fern','Fruit hedges','Wood sorrel','Foxgloves','Dog roses','Cloudberry wildflowers','Pasture tips','Oat grass','Oxeye daisies','Blue flags','Waterside reeds'];
for(const low of [true,false]){
  // Sweep the actual Royal Garden rings. The branch batch and the ground-
  // fitted stem are separate draws at the two closer levels only.
  const cherries=plantings.filter(p=>p[5]==='cherry');
  const grove=new T.Group(),bark=new T.Texture();
  const update=blossomTrees(grove,bark,cherries,low,true,walkingSurface(low));
  const tested=new Set();
  for(const [x,,z,h] of cherries){
    for(const ratio of [1,4,9,4]){
      update(2,new T.Vector3(x+h*ratio,1.5,z),null,null,180);
      const trunk=grove.children.find(o=>o.name==='Living root flare'&&
        Math.abs(o.matrix.elements[12]-x)<1e-6&&Math.abs(o.matrix.elements[14]-z)<1e-6);
      assert.equal(trunk.visible,ratio<9);
      if(!trunk.visible)continue;
      const {index,attributes,drawRange}=trunk.geometry;
      assert.equal(trunk.frustumCulled,false);
      assert.equal(drawRange.start===0,ratio===1);
      if(tested.has(index.array)&&ratio!==1)continue;
      assert.equal(drawRange.count%3,0);
      let max=0;
      for(let i=0;i<drawRange.count;i++)max=Math.max(max,index.getX(drawRange.start+i));
      assert.equal(max,attributes.position.count-1,'cherry crown ring');
      if(ratio===4)tested.add(index.array);
    }
  }
  assert.equal(tested.size,2,'test both cherry varieties');
  console.log(low?'Mobile':'Desktop',cherries.length,'garden cherries, close, middle, far and back');
  const root=new T.Group();
  const art={low,sky:new T.Texture(),grass:new T.Texture(),...await orchardArt({loadAsync:async()=>new T.Texture()})};
  const tick=meadowDells(root,prairie,art);
  const borders=new Map(),width=new Map(),checked=new Set();
  root.traverse(o=>{
    if(!o.isInstancedMesh||!herbs.includes(o.name))return;
    const {position,growth}=o.geometry.attributes;
    let r=0;
    for(let i=0;i<position.count;i++){
      const a=.07*Math.abs(growth?.getX(i)||0);
      r=Math.max(r,Math.hypot(Math.abs(position.getX(i))+a,Math.abs(position.getZ(i))+a*.244));
    }
    borders.set(o,r);
  });
  let submerged=Infinity,margin=Infinity,ferns=0;
  for(const [x,,z] of prairie.stands){
    const observer=new T.Vector3(x+.36,art.yAt(x,z)+1.46,z-.69);
    tick(1,observer,null);
    const tree=root.children[0].children.find(o=>o.name==='Living root flare'&&
      Math.hypot(o.matrix.elements[12]-x,o.matrix.elements[14]-z)<.0001);
    assert(tree?.visible,'No tree at '+[x,z]);
    const {sides,detail}=tree.userData,g=tree.geometry,pos=g.attributes.position;
    assert.equal(g.drawRange.start,0);
    assert(detail<g.index.count);
    // Check the actual index buffer, including the middle-distance draw.
    // WebGL may skip a complete mesh for just one invalid element.
    for(const [start,end] of [[0,detail],[detail,g.index.count]]){
      let last=0;
      for(let i=start;i<end;i++)last=Math.max(last,g.index.getX(i));
      assert.equal(last,pos.count-1,'trunk must end on its final ring');
    }
    const span=sides+1;
    let radius=0;
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(tree.matrix);
      if(i<span){
        submerged=Math.min(submerged,art.yAt(p.x,p.z)-p.y);
        const j=(i+1)%sides;
        q.fromBufferAttribute(pos,j).applyMatrix4(tree.matrix).lerp(p,.5);
        submerged=Math.min(submerged,art.yAt(q.x,q.z)-q.y);
      }
      if(i%span===0){
        q.fromBufferAttribute(pos,i+sides).applyMatrix4(tree.matrix);
        assert(q.distanceTo(p)<1e-6,'split in trunk');
      }
      radius=Math.max(radius,Math.hypot(p.x-x,p.z-z));
    }
    for(const [o,spread] of borders)for(let j=0;j<o.count;j++){
      o.getMatrixAt(j,m);p.setFromMatrixPosition(m);
      const d=Math.hypot(p.x-x,p.z-z);
      if(d>5)continue;
      checked.add(o.name);
      if(o.name==='Lady fern')ferns++;
      const gap=d-radius-spread*m.elements[5];
      if(gap<margin)margin=gap;
      assert(gap>.002,'wind envelope hits '+o.name+' by '+(-gap)+' at '+[x,z]);
    }
    width.set(tree,radius);
  }
  assert(submerged>.07,'root tip above grass');
  assert(ferns>40,'missing fern border');
  assert(width.size===prairie.stands.length);
  console.log(low?'Mobile':'Desktop',width.size,'trees,',ferns,'fern clumps nearby,',
    checked.size,'plant families, minimum burial',submerged.toFixed(3),'m and clearance',margin.toFixed(3),'m');
}

// Node 24. Use the coach skins and their actual runtime controller without
// a DOM, GPU, texture decoder or network. The lens test shares the fixture.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import fs from 'node:fs';
const here=p=>new URL(p,import.meta.url);
registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:here('../../cretaceous/assets/three.module.js').href};
  return next(name,context);
}});
const T=await import('three');
const {GLTFLoader}=await import('../../cretaceous/assets/GLTFLoader.js');
const {pegasus,flightFeathers}=await import('../pegasus.js');
const {sites,plantings}=await import('../estate-plan.js');
const {lookoutFlight,showLength}=await import('../lookout-flight.js');
const {min,max,hypot,abs,PI,cos,sin,sqrt}=Math;
const V=(...a)=>new T.Vector3(...a);
const degree=180/PI;

const loader={async loadAsync(uri){
  const buf=fs.readFileSync(here('../'+uri.split('?')[0]));
  const size=buf.readUInt32LE(12),j=JSON.parse(buf.subarray(20,20+size));
  for(const m of j.materials){
    delete m.normalTexture;
    delete m.pbrMetallicRoughness.baseColorTexture;
    delete m.pbrMetallicRoughness.metallicRoughnessTexture;
  }
  delete j.images;delete j.textures;
  buf.fill(32,20,20+size);buf.write(JSON.stringify(j),20);
  const gltf=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
  gltf.scene.traverse(m=>{if(m.isSkinnedMesh){m.material.map={};m.material.normalMap={}}});
  return gltf;
}};

// Select the six extrema of each bone's part of the skin, including every
// primary, secondary, ear, leg and curl. Recheck tight passes at full density.
function extrema(m){
  const {position,skinIndex}=m.geometry.attributes;
  const rows=new Map();
  for(let i=0;i<position.count;i++){
    const id=skinIndex.getX(i),row=rows.get(id)||[];
    for(let j=0;j<6;j++){
      const value=position.getComponent(i,j>>1)*(j%2?1:-1);
      if(!row[j]||value>row[j].value)row[j]={i,value};
    }
    rows.set(id,row);
  }
  return [...new Set([...rows.values()].flat().map(a=>a.i))];
}

export async function mount(side){
  const pony=await pegasus(loader,side<0?'dawn':'dusk'),pivot=new T.Group();
  const wings=flightFeathers(pony.root,{phase:side<0?0:.89});
  const skins=pony.meshes.map(m=>({m,samples:extrema(m)}));
  pivot.add(pony.root);
  return t=>{
    const pose=lookoutFlight(t,side);
    const {pos,rotation,spread,tuck,turn}=pose;
    pivot.position.copy(pos);pivot.rotation.copy(rotation);
    pony.update(t+1+side*.25,{air:1,tuck,turn,cycle:0});
    wings(t,spread,pose);
    pivot.updateMatrixWorld(true);
    const centre=V(0,side<0?1.47:1.48,0).applyEuler(rotation).add(pos);
    return {centre,vertices(visit,all=false){
      const p=V();
      for(const {m,samples} of skins){
        const n=all?m.geometry.attributes.position.count:samples.length;
        for(let i=0;i<n;i++)visit(m.getVertexPosition(all?i:samples[i],p).applyMatrix4(m.matrixWorld));
      }
    }};
  };
}

function rates(){
  assert(showLength>=32&&showLength<=40);
  const stats={speed:0,slow:Infinity,turn:0,bank:0,rollRate:0,pitch:0};
  const dt=1/120;
  for(const side of [-1,1]){
    assert.equal(lookoutFlight(3.5,side),null);
    assert.equal(lookoutFlight(showLength+.001,side),null);
    let prev,strokes=0;
    for(let j=0;j<=36*120;j++){
      const t=3.6+j*dt,m=lookoutFlight(t,side);
      const {rotation:r,pos,phase,glide,spread,tuck,opacity}=m;
      for(const k of [glide,spread,tuck,opacity])assert(k>=0&&k<=1);
      const q=new T.Quaternion().setFromEuler(r);
      const p=V(0,side<0?1.47:1.48,0).applyQuaternion(q).add(pos);
      if(prev){
        const v=p.clone().sub(prev.p).multiplyScalar(1/dt);
        const facing=V(0,0,1).applyQuaternion(q);
        assert(facing.dot(v.normalize())>.968,'nose strayed from travel direction');
        stats.speed=max(stats.speed,prev.p.distanceTo(p)/dt);
        stats.slow=min(stats.slow,prev.p.distanceTo(p)/dt);
        stats.turn=max(stats.turn,q.angleTo(prev.q)*degree/dt);
        stats.rollRate=max(stats.rollRate,abs(r.z-prev.r.z)*degree/dt);
        assert(phase>prev.phase);
        strokes+=(phase-prev.phase)*(1-glide)/(2*PI);
      }
      stats.pitch=max(stats.pitch,abs(r.x)*degree);
      stats.bank=max(stats.bank,abs(r.z)*degree);
      prev={p,q,r,phase};
    }
    assert(strokes>10&&strokes<21);
  }
  assert(stats.speed<13&&stats.slow>5&&stats.turn<56);
  assert(stats.pitch<22&&stats.bank<34&&stats.rollRate<18);
  return stats;
}

async function sweep(){
  const pilots=await Promise.all([mount(-1),mount(1)]);
  const guide=V(-.18,1.68,-332.98),free=V(sites[9].entry[0],1.51,sites[9].entry[1]);
  const trees=plantings.filter(([,y,z])=>z< -334);
  const stats={gap:Infinity,rail:Infinity,arch:Infinity,eye:Infinity,aboveDeck:Infinity,halfWidth:0};
  const closest=[Infinity,Infinity],crossings=[0,0],old=[];
  const check=(t,all)=>{
    const pair=pilots.map(run=>run(t)),axis=pair[1].centre.clone().sub(pair[0].centre).normalize();
    let gap=0;
    for(const [i,{centre,vertices}] of pair.entries()){
      if(!all){
        if((old[i]+377)*(centre.z+377)<=0)crossings[i]++;
        old[i]=centre.z;
      }
      closest[i]=min(closest[i],guide.distanceTo(centre));
      for(const [x,,z,h] of trees)assert(hypot(centre.x-x,centre.z-z)>3.4+h*.93);
      let support=Infinity;
      vertices(p=>{
        support=min(support,(i?1:-1)*p.dot(axis));
        stats.rail=min(stats.rail,hypot(p.x,p.z+341)-8.65);
        stats.aboveDeck=min(stats.aboveDeck,p.y);
        stats.eye=min(stats.eye,p.distanceTo(guide));
        // The two translucent bands in estate-features.js have nonzero
        // width. Test their lower edges, allowing for their .24 m bow.
        if(abs(p.z+377)<.51){
          const ceiling=-3+19.295*sqrt(max(0,1-(p.x/26.395)**2));
          stats.arch=min(stats.arch,ceiling-p.y);
        }
        if(abs(p.z+376)<.51){
          const ceiling=-2.7+20.8*sqrt(max(0,1-(p.x/28.5)**2));
          stats.arch=min(stats.arch,ceiling-p.y);
        }
        if(t<5||t>37.5)return;
        for(const eye of [guide,free]){
          const x=p.x-eye.x,y=p.y-eye.y,z=eye.z-p.z,angle=eye===guide?.153:.133;
          const depth=z*cos(angle)+y*sin(angle);
          stats.halfWidth=max(stats.halfWidth,abs(x/depth));
          assert(abs((y*cos(angle)-z*sin(angle))/depth)<.35);
          if(eye===guide&&x/z>.17&&x/z<.47)assert(y/z>.096,'behind Maribel');
        }
      },all);
      gap+=support;
    }
    // Positive signed separation of the two skins along an actual
    // separating axis. A centre-radius comparison misses swept feathers.
    stats.gap=min(stats.gap,gap);
  };
  for(let i=0;i<=36*20;i++)check(3.6+i/20,false);
  for(const t of [10.2,12.5,18.38,28.8,34.33])check(t,true);
  assert.deepEqual(crossings,[6,6]);
  assert(closest.every(d=>d<23));
  assert(stats.gap>1.8&&stats.rail>.8&&stats.eye>17&&stats.aboveDeck>3&&stats.arch>.65);
  assert(stats.halfWidth<.495);
  return stats;
}
if(import.meta.main){
  const summary={...rates(),...await sweep()};
  console.log('Lookout duet',Object.fromEntries(Object.entries(summary).map(([k,v])=>[k,+v.toFixed(3)])));
}

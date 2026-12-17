// Headless numerical checks for the real winter materials, route, casts
// and moving actors. No WebGL, network access, package install or DOM.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({resolve(name,ctx,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,ctx);
}});
const canvas=new Proxy({},{get:()=>()=>canvas});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const T=await import('three');
const {prepareFrost}=await import('../frost.js');
const {skating}=await import('../frost-skating.js');
const {V,rink,ice,height,fjordRide}=await import('../frost-plan.js');
const {gardenHeight}=await import('../botanic-ground.js');
const {max,min,abs,hypot}=Math;
const labels=['Turquoise spiral','Shooting star','Heart locket'];
const maps=new Map();
const make=await prepareFrost(null,{async loadAsync(file){
  const data=readFileSync(new URL('../'+file,import.meta.url));
  assert.equal(data.toString('ascii',8,12),'WEBP',file);
  const m=new T.Texture();assert(!maps.has(file));maps.set(file,m);return m;
}});
assert.equal(maps.size,4);
const grass=new T.Texture(),sky=new T.Texture();
const fir=Object.fromEntries(['tuft','needles','distance','bark','relief'].map(q=>[q,new T.Texture()]));
for(const low of [true,false]){
  const scene=new T.Group();
  const art={props:{fir},low,grass,sky};
  const region=make(scene,art);
  const find=name=>{const q=scene.getObjectByName(name);assert(q,name);return q};
  const used=new Set();
  scene.traverse(o=>{
    if(!o.material)return;
    for(const m of Object.values(o.material))if(m?.isTexture)used.add(m);
    for(const v of Object.values(o.material.uniforms||{}))if(v.value?.isTexture)used.add(v.value);
  });
  for(const [file,m] of maps){
    assert(used.has(m),'missing in disposal pass '+file);
    assert.equal(m.colorSpace,/veins|current/.test(file)?T.NoColorSpace:T.SRGBColorSpace);
  }
  const snow=find('Rime and powder').geometry;
  const yAt=gardenHeight(snow,snow.parameters.widthSegments);
  let seen=0,error=0,station=0;
  for(let j=1;j<fjordRide.length;j++){
    const [x,z]=fjordRide[j-1],[a,b]=fjordRide[j];
    for(let k=0;k<=160;k++){
      const px=x+(a-x)*k/160,pz=z+(b-z)*k/160;
      const contact=rink(px,pz)<1.267?max(yAt(px,pz),ice):yAt(px,pz);
      const e=abs(contact-region.floor(px,pz));
      error=max(error,e);seen++;
    }
  }
  for(const {entry:[x,z],id} of region.sites){
    station=max(station,abs(yAt(x,z)-height(x,z)));
    region.tick(1,V(x,region.floor(x,z)+1.55,z),null,.119);
    assert.equal(find('Silver Skate Pond').visible,hypot(x+44,z+36)<(low?37:57));
  }
  assert(station<.103,'station height error '+station);
  assert(error<.184,'route height error '+error);
  const site=region.sites.find(q=>q.id==='skate'),[x,z]=site.entry,play=region.activities.skate;
  const eye=V(x,region.floor(x,z)+1.55,z);
  let t=11;
  const step=dt=>{
    t+=dt;region.tick(t,eye,null);scene.updateMatrixWorld(true);
    assert(play.prompt.length<=80&&play.choices.length===3&&play.choices.every(c=>c.length<=16));
  };
  const ray=new T.Raycaster();
  const tap=(i,hand)=>{
    const obj=find(labels[i]),p=eye.clone().add(V(.224*hand,-.267,.091));
    ray.set(p,obj.getWorldPosition(V()).sub(p).normalize());
    const hit=region.touch(ray,t);
    assert(hit?.game&&hit.hz&&hit.notes?.length&&hit.at.isVector3);
    assert.equal(hit.text,play.prompt);
    assert(hit.at.distanceTo(obj.getWorldPosition(V()))<.002);
  };
  step(.11);play.focus(true,t);step(4.3);
  for(const hand of [-1,1])for(let i=0;i<27;i++){
    const sequence=[i%3,Math.floor(i/3)%3,Math.floor(i/9)];
    for(const action of sequence){tap(action,hand);step(.31)}
    assert.equal(play.choices[1],'Golden stars');
    for(const action of sequence){
      step(2.122);
      const stars=find('A sky full of stars');
      const bird=find('Skating puffin 1');
      if(action===0)assert(Math.cos(bird.rotation.y-Math.atan2(7,11))<-.979,'spin missed');
      if(action===1)assert(bird.position.y>ice+.743,'jump missed');
      if(action===2)assert(stars.visible&&stars.count>14,'heart missing');
      tap(action,hand);step(2.088);
      assert(play.prompt.includes('Shower'));
    }
    step(2.11);assert.equal(play.choices[0],'Dance again');
    if(i===0){
      play.choose(0,t);step(5);assert.equal(play.choices[0],'Blue stars');
      step(11);play.choose(1,t);step(.717);
      assert(find('Puffin').rotation.x>.19);
    }
    play.choose(2,t);step(.173);assert.equal(play.choices[0],'Twirl');
  }
  const target=find(labels[0]).getWorldPosition(V());ray.set(V(0,2,0),target.normalize());
  assert(!region.touch(ray,t)?.game,'remote hit');
  play.focus(false,t);step(5);
  region.tick(t+1,V(50,4,-31),null);
  assert(!find('Silver Skate Pond').visible);
  console.log(low?'low':'desktop','·',seen,'trail samples · max error',error.toFixed(4),'m at route,',station.toFixed(4),
    'm at stops · 27 programs per controller · replay, bow and return');

  // Continuous rig tests, including closing during a jump, checking
  // individual blade samples at the sole rather than relying on pivots.
  for(const fps of low?[9,24]:[30,60]){
    const group=new T.Group(),pulse={value:0};
    const stage=skating(group,art,{pulses:[null,null,pulse],clock:{value:0},night:{value:0}});
    const find=name=>group.getObjectByName(name),moves=stage.gamePlay;
    const pair=[find('Skating puffin 1'),find('Skating puffin 2')];
    const soles=pair.map(q=>q.children.filter(m=>m.name==='Silver skates'));
    const last=pair.map(()=>V()),v=V();
    const portrait=new T.PerspectiveCamera(64,.447,.021,200);
    portrait.zoom=site.portraitLens*site.playZoom[1];portrait.updateProjectionMatrix();
    portrait.position.copy(eye);portrait.rotation.set(-site.pitch,Math.atan2(7,11),0,'YXZ');
    portrait.updateMatrixWorld(true);
    let gap=100,speed=0,minimum=10,margin=0;
    for(let j=0;j<=fps*43;j++){
      const time=j/fps;
      if(j===fps*2||j===fps*25){
        moves.focus(true,time);
        if(moves.choices[0]==='Dance again')moves.choose(2,time);
        for(const c of [0,1,2])moves.choose(c,time);
      }
      if(j===fps*20||j===fps*35)moves.focus(false,time);
      stage.tick(time,eye);group.updateMatrixWorld(true);
      gap=min(gap,pair[0].position.distanceTo(pair[1].position));
      for(const [i,p] of pair.entries()){
        if(j>0)speed=max(speed,last[i].distanceTo(p.position)*fps);
        last[i].copy(p.position);
        assert(rink(p.position.x,p.position.z)<-.369);
        if(time>6&&time<20){
          for(const o of p.children[0].children){
            if(!o.isMesh)continue;
            const xyz=o.geometry.attributes.position;
            for(let a=0;a<xyz.count;a+=7){
              v.fromBufferAttribute(xyz,a).applyMatrix4(o.matrixWorld).project(portrait);
              margin=max(margin,abs(v.x));
            }
          }
        }
        let contact=Infinity;
        for(const blade of soles[i]){
          const xyz=blade.geometry.attributes.position;
          for(let k=0;k<xyz.count;k++)contact=min(contact,v.fromBufferAttribute(xyz,k).applyMatrix4(blade.matrixWorld).y);
        }
        minimum=min(minimum,contact-ice);
        assert(abs(contact-p.position.y)<.0011,'blade lost its plant');
      }
    }
    assert(minimum>.0003&&minimum<.0017);
    assert(gap>2.19,'rendezvous too tight '+gap);
    assert(speed<8.31,'skating speed '+speed);
    assert(margin<.979,'phone crop '+margin);
    console.log(fps,'Hz · closest',gap.toFixed(3),'m · peak',speed.toFixed(2),'m/s · blades',
      (minimum*1000).toFixed(2),'mm from ice · portrait width',margin.toFixed(3));
  }
}
delete globalThis.document;

// Begin the routine at different places on the free track, including
// while the original "skate" flourish is active. A rapid Back during
// any of the three steps has to clear the other puffin and all brooches.
{
  const group=new T.Group(),pulse={value:0};
  const stage=skating(group,{low:true,grass,sky},{pulses:[null,null,pulse],clock:{value:0},night:{value:0}});
  const pair=[1,2].map(k=>group.getObjectByName('Skating puffin '+k));
  const brooches=labels.map(k=>group.getObjectByName(k).getWorldPosition(V()));
  const last=pair.map(()=>V()),eye=V(-37,2.34,-25);
  let gap=Infinity,clearance=Infinity,peak=0,time=0;
  function sample(n){
    for(let i=0;i<n;i++){
      time+=1/18;
      stage.tick(time,eye);
      for(const [j,p] of pair.entries()){
        if(time>.11)peak=max(peak,last[j].distanceTo(p.position)*18);
        last[j].copy(p.position);
        for(const q of brooches)clearance=min(clearance,p.position.distanceTo(q));
      }
      gap=min(gap,pair[0].position.distanceTo(pair[1].position));
    }
  }
  for(let j=0;j<42;j++){
    pulse.value=j%2;sample(11+(j*37)%93);
    stage.gamePlay.focus(true,time);
    for(let k=0;k<3;k++)stage.gamePlay.choose(k,time);
    sample(21+(j*31)%271);
    stage.gamePlay.focus(false,time);
    sample(89);
  }
  assert(gap>2.19&&clearance>1.63&&peak<8.91,'approach '+[gap,clearance,peak]);
  console.log('42 early exits · puffin clearance',gap.toFixed(3),'m · to controls',clearance.toFixed(3),'m · peak',peak.toFixed(3),'m/s');
}

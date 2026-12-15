import * as T from 'three';
import {C,V,TAU,rand,smooth,mix,group,add,meshes,texture,shadow,Garden,batch,NEST,FLOWER} from './field.js';

import {adult} from './roaming.js';

// Add a soft, position-weighted skeleton to the unrigged hatchling mesh.
export function skeleton(source){
  const geo=source.geometry.clone(),p=geo.attributes.position,indices=[],weights=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const head=smooth(z,.12,.46)*smooth(y,-.06,.23);
    const tail=smooth(-z,.1,.8),foot=smooth(-y,.19,.54)*(1-smooth(-z,.23,.56));
    const weight=Math.max(0,1-head-tail-foot);
    indices.push(0,1,2,x>0?3:4);weights.push(weight,head,tail,foot)
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  // Amber irises and a pair of corneal catchlights, aligned with the two sockets.
  const eyeGeo=new T.SphereGeometry(1,24,16);
  const iris=texture(256,256,c=>{
    const g=c.createRadialGradient(128,128,0,128,128,128);
    [[0,'#070c0d'],[.5,'#111310'],[.54,'#c28a39'],[.68,'#9a6223'],[.88,'#743f1b'],[.94,'#21120d'],[1,'#14120e']].forEach(([p,col])=>g.addColorStop(p,col));
    c.fillStyle=g;c.fillRect(0,0,256,256);
    for(let i=0;i<131;i++){
      const a=i*2.4;c.fillStyle='#ffe8a83c';c.save();c.translate(128,128);c.rotate(a);c.fillRect(70+rand(0,14),0,rand(14,35),1.7);c.restore()
    }
    c.fillStyle='#fff';c.beginPath();c.arc(94,81,19,0,TAU);c.fill();c.beginPath();c.arc(123,105,7,0,TAU);c.fill()
  });
  const globe=new T.MeshStandardMaterial({color:'#2a1712',roughness:.18});
  const lens=new T.SphereGeometry(1,24,16,0,TAU,0,Math.PI*.38);
  lens.rotateX(Math.PI/2);
  for(let i=0;i<lens.attributes.position.count;i++){
    const p=lens.attributes.position;
    lens.attributes.uv.setXY(i,.5+p.getX(i)*.53,.5+p.getY(i)*.53)
  }
  const eyeMat=new T.MeshStandardMaterial({map:iris,emissiveMap:iris,emissive:'#ffede1',emissiveIntensity:.36,roughness:.22});
  return (parent,scale,tint)=>{
    const g=group(parent),mat=source.material.clone();mat.color.set(tint);mat.metalness=0;
    const m=new T.SkinnedMesh(geo,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
    const bones=Array.from({length:5},()=>new T.Bone()),[body,head,tail,left,right]=bones;
    m.add(body);body.add(head,tail,left,right);
    head.position.set(0,.23,.29);tail.position.set(0,-.07,-.08);
    left.position.set(.2,-.08,0);right.position.set(-.2,-.08,0);
    m.bind(new T.Skeleton(bones));m.normalizeSkinWeights();
    g.add(m);g.scale.setScalar(scale);
    const eyes=[];
    for(const side of [-1,1]){
      const socket=group(head,side*.114,.574-head.position.y,.657-head.position.z);
      socket.rotation.y=side*.675;socket.scale.setScalar(.050);
      add(socket,eyeGeo,globe);add(socket,lens,eyeMat).scale.setScalar(1.012);
      eyes.push(socket)
    }
    const seed=rand(0,TAU);
    function move(t,look,call,step,lift=0){
      const f=seed+t;
      const blink=smooth(Math.cos(f*1.11),.992,1);
      for(const eye of eyes)eye.scale.y=.046*(1-blink*.94);
      head.rotation.set(-.035+.075*Math.sin(2.2*f)-.27*call-.12*lift,look+.18*Math.sin(f*1.23),.095*Math.cos(f*2.3)+.19*call);
      tail.rotation.y=.29*Math.sin(f*2.6)+call*.22;
      tail.rotation.x=.07*Math.sin(f*2.17)+call*.15;
      left.rotation.x=.32*step;right.rotation.x=-.32*step;
      left.position.y=-.08+Math.max(0,step)*.126;right.position.y=-.08+Math.max(0,-step)*.126;
      body.scale.y=1+.017*Math.sin(f*3.3);
      body.position.y=.011*Math.sin(f*3.3)+Math.abs(step)*.053
    }
    function peek(t,look,chirp){
      move(t,look,chirp,0,.4);
      head.scale.setScalar(1.19);
      // Tuck the tail and legs into the hollow lower half of the shell.
      tail.rotation.set(-1.26,.08*Math.sin(t*2),0);
      left.rotation.x=right.rotation.x=-.24;
      head.rotation.z+=.13*Math.sin(t*1.75);
    }
    return {g,move,peek}
  }
}
function siblings(scene,makeBaby){
  const pair=[[.02,1.6,.57,.43,'#ffe7c2'],[1.14,1.27,.485,-.68,'#d0e7bb']].map(([x,z,s,yaw,tint])=>{
    const baby=makeBaby(scene,s,tint),shade=shadow(scene,x,.002,z,s*1.55,s*2,.69);
    return {...baby,shade,x,z,s,yaw}
  });
  return (t,sinceCall,sinceCrack)=>{
    pair.forEach(({g,move,shade,x,z,s,yaw},i)=>{
      const f=sinceCall-i*.59;
      const appear=smooth(f,0,1.38)-smooth(f,5.12,6.5);
      const movePhase=f<3?f:f-5.12;
      const moving=smooth(movePhase,0,.17)-smooth(movePhase,1.17,1.38);
      const step=moving*Math.sin(movePhase*13.66);
      const answer=smooth(f,1.33,1.63)-smooth(f,2.22,2.6);
      const hatching=smooth(sinceCrack,.4,2.12)-smooth(sinceCrack,5.9,7.32);
      const bob=smooth(Math.sin(t*1.22+i*2.5),.78,1);
      g.position.set(x+(i?-.14:.11)*appear,s*.703+.027*Math.abs(step),z+appear*.82);
      g.rotation.y=mix(yaw+(i?.056:-.07)*Math.sin(t*.85),i?-.22:.18,appear)-hatching*(i?.55:1.29);
      shade.position.x=g.position.x;shade.position.z=g.position.z;
      move(t,-.28*hatching+.15*bob,answer+.26*bob,step,appear)
    })
  }
}

function eggshell(upper,mat){
  const geo=new T.BufferGeometry(),p=[],uv=[],indices=[];
  const steps=60,rows=16;
  for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
    const f=i/steps,angle=TAU*f;
    const cut=.54+.054*Math.cos(15*angle)+.015*Math.sin(9*angle);
    const v=upper?mix(cut,1,j/rows):mix(0,cut,j/rows);
    const r=.127*Math.sin(Math.PI*v)*(1+.12*Math.cos(Math.PI*v));
    p.push(r*Math.sin(angle),-.187*Math.cos(v*Math.PI),r*Math.cos(angle));
    uv.push(f,v);
    const n=j*(steps+1)+i;
    if(i&&j)indices.push(n-steps-2,n-steps-1,n,n-steps-2,n,n-1)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  return new T.Mesh(geo,mat)
}

export function nest(scene,gltf,makeBaby,soil,halfShell=false){
  const base=group(scene,NEST.x,0,NEST.z),model=gltf.scene;
  model.scale.setScalar(1.55);base.add(model);
  meshes(model).forEach(m=>{m.castShadow=true;m.receiveShadow=true});
  const mound=meshes(model).find(m=>m.name.startsWith('Nest'));
  const ground=soil.clone();ground.repeat.set(1.85,1.85);
  const pos=mound.geometry.attributes.position,uv=mound.geometry.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)*.87+.5,pos.getZ(i)*.87+.5);
  mound.material=new T.MeshStandardMaterial({map:ground,color:'#836440',roughness:1,bumpMap:ground,bumpScale:.027});
  shadow(base,0,.003,0,2.42,2.38,.8);
  shadow(base,0,.231,0,1.12,1.12,.66);
  const litter=new Garden();
  for(let i=0;i<820;i++){
    const a=rand(0,TAU),r=rand(.4,.94);
    const h=(r<.465?.155+r*.233:r<.651?.2635+(r-.465)*.25:r<.868?.31-(r-.651)*.5714:(.961-r)*2)+rand(.004,.027);
    const foot=V(Math.sin(a)*r,h,Math.cos(a)*r);
    const tint=C('#572e18').lerp(C('#e5b868'),rand());
    const dir=a+rand(1.1,1.94);
    const len=rand(.064,.213);
    const q=foot.clone().add(V(Math.sin(dir)*len,rand(-.04,.026),Math.cos(dir)*len));
    if(i%3===0)litter.blade(foot,dir,len,rand(-.02,.05),rand(.001,.025),rand(.015,.04),'#593513',i%2?'#b17724':'#768535',4);
    else litter.stem(foot,q,rand(.002,.011),.002,tint,tint,4)
  }
  litter.build(base,true);
  const egg=group(base,0,.406,0);
  const map=texture(768,512,(c,w,h)=>{
    c.fillStyle='#ffe5ac';c.fillRect(0,0,w,h);
    for(let i=0;i<6800;i++){
      const x=rand(0,w),y=rand(0,h),r=rand(.22,1.68)*(i%21===0?3:1);
      c.fillStyle=i%3?'#a8572580':'#713e32a9';
      c.beginPath();c.ellipse(x,y,r*1.6,r,rand(0,6),0,TAU);c.fill()
    }
  });
  const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.72});
  const clutch=meshes(model).find(m=>m.name.startsWith('Eggs'));
  clutch.material=mat.clone();clutch.material.color.set('#e8dfc7');
  const eggs=clutch.geometry.attributes.position;
  for(let i=0;i<eggs.count;i++){
    const az=-Math.floor(i/358)*TAU/8;
    const x=eggs.getX(i)-.175*Math.cos(az),z=eggs.getZ(i)-.175*Math.sin(az);
    clutch.geometry.attributes.uv.setXY(i,.5+Math.atan2(x,z)/TAU,(eggs.getY(i)-.1424)/.17)
  }
  const cap=eggshell(true,mat),lower=eggshell(false,mat);
  egg.add(lower,cap);cap.castShadow=lower.castShadow=true;cap.receiveShadow=lower.receiveShadow=true;
  const chick=makeBaby(base,.197,'#fff0ce');
  const chips=[];
  for(let i=0;i<12;i++){
    const chip=add(base,new T.TetrahedronGeometry(rand(.009,.025)),mat,true);
    chips.push({chip,az:i*2.4,speed:rand(.32,.76),launch:rand(.82,1.6)})
  }
  return (t,f)=>{
    if(!Number.isFinite(f))f=-1;
    const wobble=smooth(f,0,.53)-smooth(f,1.72,1.99);
    const jump=smooth(f,1.45,1.8)-smooth(f,1.79,2.09);
    egg.rotation.z=wobble*.155*Math.sin(f*23)+.015*Math.sin(t*4);
    egg.rotation.x=wobble*.09*Math.sin(f*13);
    const open=smooth(f,1.82,2.65);
    const hop=Math.max(0,Math.min(1,(f-1.82)/.83));
    cap.position.set(-.654*hop,.022*jump+.53*4*hop*(1-hop)-.055*open,.136*hop);
    cap.rotation.z=2.66*hop;cap.rotation.y=hop*1.24;
    if(halfShell){
      // Two pushes with a pause just above the jagged edge. Stay in the
      // shell at full size while scanning the clearing after the hatch.
      const first=smooth(f,1.94,2.85),second=smooth(f,3.83,4.61);
      const settle=smooth(f,4.62,5.25);
      const cheep=smooth(f,4.23,4.54)-smooth(f,4.54,4.93);
      chick.g.visible=first>0;
      chick.g.scale.setScalar(.18);
      chick.g.position.set(0,.328+.061*first+.057*second-.017*settle+.005*Math.sin(t*3.3),-.022);
      chick.g.rotation.y=-.19+.17*Math.sin(f*1.29);
      chick.peek(t,.22*Math.sin(f*1.54),cheep);
    }else{
      const rise=smooth(f,1.88,2.87);
      chick.g.visible=rise>.001;
      chick.g.scale.setScalar(.197*(.3+.7*rise));
      chick.g.position.set(0,.354+rise*.131+.015*rise*Math.sin(t*3.3),-.005);
      chick.g.rotation.y=.33*Math.sin(t*1.41)-.16;
      chick.move(t,.09,.81*(smooth(f,2.5,2.89)-smooth(f,3.1,3.62)),0,.63);
    }
    for(const {chip,az,speed,launch} of chips){
      const u=Math.max(0,f-1.81);chip.visible=u>0&&u<1.2;
      if(chip.visible){
        const time=Math.min(u,(launch+Math.sqrt(launch**2+1.35))/4);
        chip.position.set(Math.cos(az)*speed*time,.44+launch*time-2*time*time,Math.sin(az)*speed*time);
        chip.rotation.set(time*8,az+time*6,time*10);chip.scale.setScalar(1-smooth(u,.81,1.2))
      }
    }
    return wobble+smooth(f,1.9,2.75)-smooth(f,3.05,4.5)
  }
}

function butterfly(scene,map){
  const perch=FLOWER.clone().add(V(0,.139,.018));
  const body=group(scene),wings=[];
  map.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,alphaTest:.49,side:T.DoubleSide,roughness:.43,emissive:'#6faafa',emissiveMap:map,emissiveIntensity:.28});
  for(const sign of [-1,1]){
    const geo=new T.PlaneGeometry(1,1,12,14),p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      const x=.005+u*.114;
      p.setXYZ(i,x*sign,.009*Math.sin(Math.PI*u)+.014*u*(v-.5),(.50-v)*.16);
      uv.setX(i,.5+sign*(.019+.481*u))
    }
    geo.computeVertexNormals();
    wings.push(add(body,geo,material,true))
  }
  const detail=new Garden();detail.stem(V(0,0,.052),V(0,0,-.022),.002,.008,'#101323','#173144',10);
  detail.stem(V(0,0,-.022),V(0,0,-.031),.008,.004,'#172332','#272016',10);
  for(const k of [-1,1]){
    const tip=V(.025*k,.021,-.074);
    detail.stem(V(.002*k,.002,-.029),tip,.0007,.00045,'#19191a','#25160c');
    detail.stem(tip,tip.clone().add(V(.002*k,.002,-.004)),.0012,.001,'#3b2410','#e89321');
    for(let i=0;i<3;i++){
      const a=V(.002*k,0,-.016+i*.009),b=V(.011*k,-.003,-.019+i*.014);
      detail.stem(a,b,.0009,.00065,'#22211d');detail.stem(b,b.clone().add(V(k*.005,-.015,-.006)),.00065,.00035,'#22211d')
    }
  }
  detail.build(body);
  const path=new T.CatmullRomCurve3([perch,perch.clone().add(V(-.15,.25,.08)),perch.clone().add(V(-.28,.28,.26)),
    perch.clone().add(V(-.015,.178,.33)),perch.clone().add(V(.04,.145,.35)),perch.clone().add(V(.12,.22,.27)),
    perch.clone().add(V(.29,.35,.055)),perch.clone().add(V(.16,.16,-.05)),perch]);
  const p=V();
  return (t,since)=>{
    const fly=smooth(since,0,.5)-smooth(since,6.5,7.2);
    path.getPoint(smooth(since,0,7.2),p);
    body.position.copy(p);body.position.y+=fly*.015*Math.sin(8*t);
    body.rotation.set(.24+fly*.38+.08*Math.sin(t*1.4),-.34+fly*.68*Math.cos(2*t)+.11*Math.sin(t*1.2),fly*.2*Math.cos(t*2));
    const beat=fly*(1-.7*(smooth(since,2,2.73)-smooth(since,3.93,4.6)));
    const angle=mix(.49+.39*Math.cos(t*2.1)+.09*Math.cos(t*4.1),.47+.75*Math.sin(t*33),beat);
    wings[0].rotation.z=-angle;wings[1].rotation.z=angle;
    return body.position
  }
}

export function wildlife(scene,a){
  const rex=adult(scene,a.trex),makeBaby=skeleton(meshes(a.baby.scene)[0]);
  const young=siblings(scene,makeBaby),eggs=nest(scene,a.nest,makeBaby,a.soil),flutter=butterfly(scene,a.wings);
  return (state,dt)=>{
    const {time:t,mode,crack,call,flight}=state;
    const gait=rex(dt,state);young(t,t-call,t-crack);
    const hatch=eggs(t,t-crack),wing=flutter(t,t-flight);
    return {finished:gait.finished,gait,hatch,wing}
  }
}

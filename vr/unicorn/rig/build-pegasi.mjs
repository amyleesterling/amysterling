// Original articulated wings for Cloudberry Vale. See pegasus-coats.py
// for the build sequence. The outputs include the fitted body, an animated
// forelock, a bilateral wing skeleton and two additional animation clips.
import * as T from '../../cretaceous/assets/three.module.js';
import {wingFit,wingPlan,rigWing} from './pegasus-flight.js';
import {registerHooks} from 'node:module';
import {locomotion} from '../gait.js';
import {refitGround} from './refit-clips.mjs';
import fs from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

registerHooks({resolve(name,context,next){
  if(name==='three')return {shortCircuit:true,url:new URL('../../cretaceous/assets/three.module.js',import.meta.url).href};
  return next(name,context);
}});
const {refineSkin}=await import('./skin.js');
const {sin,cos,PI,min,max,abs,sqrt}=Math;
const path=fileURLToPath(new URL('../assets/',import.meta.url));
const [maps,output=join(path,'coach')]=process.argv.slice(2);
assert(maps,'Supply the directory containing the feather textures');
const v=(...p)=>new T.Vector3(...p);
const s=T.MathUtils.smoothstep;
const sides=['L','R'];
const boneName=(side,key)=>'Wing'+side+'_'+key;
const name='FlightPlumage';

function base(id){
  const raw=fs.readFileSync(join(maps,id+'.glb')),end=20+raw.readUInt32LE(12);
  const j=JSON.parse(raw.subarray(20,end));
  const blobs=[raw.subarray(end+8)];
  assert.equal(blobs[0].length,j.buffers[0].byteLength);
  function view(bytes){
    const byteOffset=j.buffers[0].byteLength,byteLength=bytes.byteLength;
    const padding=(-byteLength)&3;
    blobs.push(bytes,Buffer.alloc(padding));
    j.buffers[0].byteLength+=byteLength+padding;
    return j.bufferViews.push({buffer:0,byteOffset,byteLength})-1;
  }
  function attr(array,type,opts={}){
    const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type];
    const componentType=array instanceof Uint8Array?5121:array instanceof Uint16Array?5123:array instanceof Uint32Array?5125:5126;
    if(componentType===5126)array=Float32Array.from(array);
    return j.accessors.push({bufferView:view(Buffer.from(array.buffer)),componentType,type,
      count:array.length/n,...opts})-1;
  }
  function texture(id){
    const data=fs.readFileSync(join(maps,id+'.webp'));
    const source=j.images.push({name:'Wing_'+id,mimeType:'image/webp',bufferView:view(data)})-1;
    const index=j.textures.push({sampler:0,extensions:{EXT_texture_webp:{source}}})-1;
    return {index};
  }
  // Replace the original tightly packed byte weights in place in the
  // exported layout. The rest of the streams keep their accessor IDs.
  function weights(data){
    const a=j.accessors[5],v=j.bufferViews[a.bufferView];
    assert(data instanceof Uint16Array&&v.byteLength===data.length&&!a.byteOffset&&!v.byteStride);
    const end=v.byteOffset+v.byteLength;
    assert(end<=blobs[0].length);
    blobs[0]=Buffer.concat([blobs[0].subarray(0,v.byteOffset),Buffer.from(data.buffer,data.byteOffset,data.byteLength),blobs[0].subarray(end)]);
    const more=data.byteLength-v.byteLength;
    for(const b of j.bufferViews)if(b.byteOffset>=end)b.byteOffset+=more;
    a.componentType=5123;
    v.byteLength=data.byteLength;
    j.buffers[0].byteLength+=more;
  }
  function save(){
    const json=Buffer.from(JSON.stringify(j)),data=Buffer.concat(blobs);
    const n=Math.ceil(json.length/4)*4,header=Buffer.alloc(28+n,32);
    [0x46546c67,2,header.length+data.length,n,0x4e4f534a].forEach((x,i)=>header.writeUInt32LE(x,i*4));
    json.copy(header,20);
    header.writeUInt32LE(data.length,20+n);header.writeUInt32LE(0x004e4942,24+n);
    fs.mkdirSync(output,{recursive:true});
    fs.writeFileSync(join(output,id+'.glb'),Buffer.concat([header,data]));
  }
  return {j,attr,texture,save,weights,raw:blobs[0]};
}

// Emit both faces of the rig from the same original sculpture. Feather
// coordinates are length along the shaft, height and signed vane width.
function sculpture(id,parts,get,spine){
  const {scale}=wingFit[id];
  const position=[],uv=[],color=[],indices=[],joints=[],weights=[];
  const sideBones=[spine.parent,spine];
  for(const side of sides)for(const {key} of parts)sideBones.push(get(side,key));
  const index=new Map(sideBones.map((b,i)=>[b,i]));
  const pos=v();
  let count=0;
  for(const side of sides){
    const sign=side==='L'?1:-1;
    function surface(bone,tip,tile,across,along,reverse,point){
      const start=position.length/3;
      for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
        const u=j/along,w=i/across;
        const [x,y,z,tone,blend=0]=point(u,w*2-1);
        pos.set(sign*x*scale,y*scale,z*scale).applyMatrix4(bone.matrixWorld);
        position.push(...pos.toArray());
        uv.push(((tile%4)*512+13+486*w)/2048,((tile>>2)*1024+14+995*u)/2048);
        const c=min(255,Math.round(255*tone));
        color.push(c,c,c,255);
        const mix=Math.round(255*blend);
        joints.push(index.get(bone),index.get(tip),0,0);
        weights.push(255-mix,mix,0,0);
        if(!i||!j)continue;
        const d=start+j*(across+1)+i,b=d-across-1,a=b-1,c1=d-1;
        if((sign>0)!==reverse)indices.push(a,b,c1,c1,b,d);
        else indices.push(a,c1,b,c1,d,b);
      }
    }
    for(const p of parts){
      if(p.kind==='tip'||p.kind==='plate')continue;
      const bone=get(side,p.key),tip=p.tip?get(side,p.tip.key):bone;
      if(p.kind==='arm'){
        // Brachium, radius and hand with rows of softly arched marginal
        // coverts following the leading edge, above and below the wrist.
        const root=p.key==='Shoulder';
        const [r,r1,n]={
          Shoulder:[.068,.047,7],Elbow:[.047,.036,8],
          Carpus:[.036,.025,6],Finger:[.025,.012,3]
        }[p.key];
        const radius=t=>r+(r1-r)*s(t,0,1);
        surface(bone,root?get(side,'Scapula'):bone,7,14,11,false,(u,w)=>{
          const a=PI*w;
          const x=-r*.67+u*(p.len+.67*(r+r1));
          const d=radius(u)*sqrt(max(.0001,1-(1-s(u,0,.23)+s(u,.82,1))**2));
          return [x,-d*.76*sin(a),d*cos(a),.925,root?.86*(1-s(u,0,.39)):0];
        });
        // Rows of graduated, overlapping arc-shaped feathers. Avoid a
        // ring of feathers perpendicular to each arm near the joints.
        for(let row=-3;row<=3;row++){
          const m=n+((row+5)%2),upper=row<0?-1:1;
          const edge=abs(row)/3;
          for(let i=0;i<m;i++){
            const f=(i+.3+.17*cos(row*8+i*5.55))/m;
            const xx=p.len*f-(row===0?.037:.05);
            const rand=sin(i*7.81+row*9.41);
            const arc=row*.54+.127*rand;
            const len=(.089+.035*edge+.013*rand)*(p.key==='Finger'?.67:p.key==='Elbow'?.72:1);
            count++;
            surface(bone,root?get(side,'Scapula'):bone,edge>.8?4:i%2+5,4,7,false,(u,w)=>{
              const bell=max(.0001,1-(2*u-1)**2)**.62;
              const width=.021*(1+.28*edge)*w*bell;
              const x=xx+len*u+width*.46*upper;
              const d=radius(x/p.len);
              const a=arc+upper*(.12+.51*edge)*u-(width/d);
              const thick=d+.002+.006*edge+(.011-.007*w*w)*bell;
              const y=thick*.94*sin(a);
              const z=thick*cos(a)-.034*edge*u;
              return [x,y,z,.81+.19*s(u,.1,.85)-.09*w*w,root?.89*(1-s(x,-.05,.08)):0];
            });
          }
        }
        continue;
      }
      const {i,f,len,width,kind}=p;
      if(kind==='Mantle'){
        for(let row=0;row<3;row++){
          count++;
          const flex=.72+.29*cos(i*3.911+row);
          surface(bone,bone,row===0?4:5,6,8,false,(u,w)=>{
            const h=max(.001,4*u*(1-u))**.71;
            const arc=.016*sin(u*PI);
            const a=w*width*h*(.94-.13*row);
            const x=u*len*(1-.191*row)-.011;
            const y=.029+.006*row+(.013-.009*w*w)*h-.029*u*u-.24*a;
            const z=a+arc*flex-.006*row;
            return [x,y,z,.79+.21*s(u,.11,.79)-.074*w*w];
          });
        }
        continue;
      }
      const primary=kind==='Primary',scapula=kind==='Scapular';
      // The wider trailing web, rolled leading edge and narrowed outer
      // fingers give each primary a distinct front and back.
      function feather(row,length,w,y0,sideOffset,direction,tile,across,along){
        count++;
        const cover=row!==0,lower=direction<0;
        const vari=.968+.032*cos(i*7.17+row);
        const curve=(.018+.022*sin(i*2.4+row))*(cover?.45:1);
        const angle=.034*sin(i*11.4+row*5.2);
        surface(bone,tip,tile,across,along,lower,(u,h)=>{
          const v=(u-.5)*2;
          const blunt=cover?.63:primary?.68:.57;
          const shape=max(.001,1-v*v)**blunt;
          const narrow=primary&&!cover?1-.11*s(f,.3,.96)*s(u,.58,.88):1;
          const web=h*w*shape*narrow*(1+.14*h+.041*sin(u*18+2.4*i));
          const tipSplit=primary&&!cover?s(u,.56,1)*(.021+.021*f):0;
          const z=sideOffset+web+tipSplit+length*(curve*sin(PI*u)+angle*u);
          const rachis=.0023*(1-.85*u)*max(0,1-4.5*abs(h));
          const camber=.0087*shape*(1-abs(h)**1.7);
          const slope=-.23*web;
          const arch=cover?.006:.013;
          const y=y0+direction*(camber+arch*sin(PI*u)+rachis)
            +slope+(.004*sin(4.2*i+row)+.003)*u-.025*u*u*(cover?.21:1);
          const x=u*length*vari-.008;
          // The natural overlap shadow in the root half of each vane
          // remains visible when dynamic shadow maps are off in a headset.
          const ao=.61+.39*s(u,.14,.89)-.13*h*h;
          const shade=ao*(.971+.029*sin(i*2.7+.8*row))*(lower?.97:1);
          return [x,y,z,shade,p.tip?s(x/len,.33,.78):0];
        });
      }
      feather(0,len,width,0,0,1,i%4,10,primary?21:16);
      // Alternating offset rows of greater and lesser coverts, with a
      // shorter ventral pair and a border of down at the leading edge.
      feather(1,len*.553,width*.73,.012,.004,1,4+i%2,6,10);
      feather(2,len*.366,width*.61,.023,-.003,1,5-i%2,6,8);
      feather(3,len*.262,width*.59,.035,.002,1,6,4,7);
      feather(4,len*.526,width*.84,-.012,.003,-1,4+i%2,6,8);
      feather(5,len*.317,width*.86,-.026,-.002,-1,6,4,7);
      if(!scapula||i%2===0){
        feather(6,len*.185,width*.56,.045,-.014,1,6,4,5);
        feather(7,len*.192,width*.58,-.027,.013,-1,6,4,5);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geo.computeVertexNormals();geo.computeBoundingBox();
  const {min:lo,max:hi}=geo.boundingBox;
  const bounds={min:lo.toArray(),max:hi.toArray()};
  console.log(id,count,'sculpted feathers,',position.length/3,'vertices,',indices.length/3,'triangles,',sideBones.length,'skin joints');
  return {position,normal:geo.attributes.normal.array,uv,color,indices,joints,weights,bounds,sideBones};
}

// A lifted plume between the ears, with wind-blown smaller locks on
// either side. Sweep the section with a parallel transport frame, so the
// finer hairs follow their curl when it reverses across the forehead.
function forelock(file,id,bones,byName){
  const {j,attr,texture}=file,head=byName.Poll;
  const dawn=id==='dawn';
  const origin=dawn?v(-.004,.900,.498):v(.034,.882,.418);
  const lock=new T.Bone();
  lock.name='Fringe';
  lock.position.copy(origin).sub(head.getWorldPosition(v()));
  lock.userData.node=j.nodes.push({name:lock.name,translation:lock.position.toArray()})-1;
  (j.nodes[head.userData.node].children??=[]).push(lock.userData.node);
  head.add(lock);byName.Fringe=lock;bones.push(lock);
  bones[0].updateMatrixWorld(true);
  const position=[],uv=[],color=[],weight=[],joint=[],indices=[];
  const base=dawn?0xffae7b:0x131452,rose=dawn?0xfb8c61:0x5f43c2,tip=dawn?0xffddb0:0x5946b2;
  function curl(points,width,height,col,seed,resolution=10){
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>v(x,y,z).multiplyScalar(.001)
      .applyAxisAngle(v(0,1,0),dawn?0:.304).add(origin)));
    const along=23,n=resolution;
    const frame=curve.computeFrenetFrames(along,false);
    const start=position.length/3;
    const t=new T.Color(col),u=new T.Color(tip);
    for(let i=0;i<=along;i++){
      const f=i/along,center=curve.getPointAt(f);
      const thick=(.68+.34*sin(f*PI))*(1-.994*s(f,.28,1)**1.45);
      const tone=t.clone().lerp(u,.10+.38*f).multiplyScalar(.72+.28*sin(PI*f*.82));
      const flex=Math.round(255*s(f,.39,.91));
      for(let k=0;k<=n;k++){
        const angle=2*PI*k/n+.63*f-.51*seed+.48*sin(6*f+seed);
        const point=center.clone().addScaledVector(frame.normals[i],width*thick*cos(angle))
          .addScaledVector(frame.binormals[i],height*thick*sin(angle));
        position.push(...point.toArray());
        uv.push(k/n,f);
        color.push(...tone.toArray().map(x=>Math.round(255*min(1,x))),255);
        joint.push(0,1,0,0);weight.push(255-flex,flex,0,0);
        if(!i||!k)continue;
        const d=start+i*(n+1)+k,c=d-1,b=d-n-1,a=b-1;
        indices.push(a,b,c,c,b,d);
      }
    }
  }
  const center=[[8,56,-59],[6,40,-14],[-4,17,9],[-27,1,15],[-49,-12,6],[-57,-32,-7],[-51,-43,-4]];
  curl(center,.017,.014,base,.76,14);
  curl([[-11,42,-55],[-13,33,-12],[2,12,9],[-5,-3,15],[-18,-14,12],[-31,-22,7]],.015,.013,rose,2);
  curl([[1,47,-47],[15,31,-8],[18,18,4],[32,5,-1],[53,2,-8],[72,-10,-27],[77,-30,-55]],.014,.010,base,.4);
  curl([[16,39,-50],[19,38,-11],[24,21,3],[27,9,6],[44,3,-4],[58,-8,-16]],.010,.008,tip,1.6);
  curl([[7,44,-41],[3,28,3],[-8,13,21],[-33,1,24],[-43,-17,17],[-58,-28,12],[-61,-20,8]],.008,.006,tip,3.14);
  curl([[-5,45,-36],[8,31,-5],[8,14,16],[-3,-5,18],[-10,-14,9],[-19,-17,8]],.010,.006,base,.7);
  curl([[10,36,-14],[7,23,6],[-13,9,22],[-26,-7,19],[-44,-16,15],[-55,-19,11]],.006,.004,rose,.87);
  for(let h=0;h<7;h++){
    const points=center.map(([x,y,z],i)=>[x+7*cos(h*2.8+i*1.4),y+12*sin(h+i*.9)+5,z+14+7*sin(h*5+i*.9)]);
    curl(points,.0012,.001, h%3===0?rose:tip,h*1.24,4);
  }
  const g=new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.computeVertexNormals();g.computeBoundingBox();
  const {min:lo,max:hi}=g.boundingBox;
  const attributes={
    POSITION:attr(position,'VEC3',{min:lo.toArray(),max:hi.toArray()}),NORMAL:attr(g.attributes.normal.array,'VEC3'),
    TEXCOORD_0:attr(uv,'VEC2'),COLOR_0:attr(Uint8Array.from(color),'VEC4',{normalized:true}),
    JOINTS_0:attr(Uint8Array.from(joint),'VEC4'),WEIGHTS_0:attr(Uint8Array.from(weight),'VEC4',{normalized:true})
  };
  const material=j.materials.push({name:'Silk',doubleSided:true,pbrMetallicRoughness:{
    baseColorTexture:texture('tress'),metallicFactor:.048,roughnessFactor:.43}})-1;
  const mesh=j.meshes.push({name:'Curls',primitives:[
    {attributes,indices:attr(Uint16Array.from(indices),'SCALAR'),material}]})-1;
  const pair=[head,lock],ibm=pair.flatMap(b=>b.matrixWorld.clone().invert().toArray());
  const skin=j.skins.push({name:'Fringe',joints:pair.map(b=>b.userData.node),skeleton:head.userData.node,
    inverseBindMatrices:attr(ibm,'MAT4')})-1;
  j.scenes[j.scene].nodes.push(j.nodes.push({name:'Tresses',mesh,skin})-1);
}

function bakeClip({j,attr},name,bones,drive,pose,unfold){
  const time=[],tracks=bones.map(()=>[]),height=[];
  const steps=44,duration=unfold?2:2*PI/4.28;
  const {Neck,Poll,Crest,Dock,Tail,Fringe}=Object.fromEntries(bones.map(b=>[b.name,b]));
  for(let i=0;i<=steps;i++){
    const u=i/steps,a=unfold?s(u,0,1):1,phase=u*2*PI;
    time.push(u*duration);
    pose({tuck:a,air:a,time:phase/3.65});
    drive(phase,a);
    // Elegantly lift the poll on the power stroke. Let the mane, fringe
    // and tail follow in order. Unfurl ends at frame zero of Flight.
    Neck.rotation.x=a*(-.114+.027*sin(phase-.44));
    Poll.rotation.x=a*(-.019+.022*sin(phase-.83));
    Crest.rotation.set(a*(.047+.026*cos(phase)),0,.071*a*sin(phase-.92));
    Fringe.rotation.set(-.08*a,.11*a*cos(phase),.053*a*sin(phase));
    Dock.rotation.set(.216*a,.093*a*sin(phase),0);
    Tail.rotation.set(.059*a*sin(phase-.5),.093*a*sin(phase-.68),0);
    bones[1].position.y+=.018*a*sin(phase-.7);
    bones.forEach((bone,k)=>tracks[k].push(...bone.quaternion.toArray()));
    height.push(...bones[1].position.toArray());
  }
  const channels=[],samplers=[];
  const input=attr(time,'SCALAR',{min:[0],max:[duration]});
  function channel(bone,path,values,type){
    const output=attr(values,type);
    channels.push({target:{node:bone.userData.node,path},sampler:samplers.push({input,output,interpolation:'LINEAR'})-1});
  }
  channel(bones[1],'translation',height,'VEC3');
  tracks.forEach((values,k)=>{
    const bind=j.nodes[bones[k].userData.node].rotation||[0,0,0,1];
    if(values.some((v,i)=>abs(v-bind[i%4])>.000001))channel(bones[k],'rotation',values,'VEC4');
  });
  j.animations.push({name,channels,samplers});
}

// Refine the leg binding before extending the skin. The outer fibres
// of the shoulder follow the scapula. The underlying ribs and the crest
// remain independently animated. The weight falloff is in bind space.
function shoulder(file,bones,get,id){
  const {j,attr,raw}=file;
  function array(i,Type){
    const a=j.accessors[i],view=j.bufferViews[a.bufferView];
    return new Type(raw.buffer,raw.byteOffset+view.byteOffset+(a.byteOffset||0),view.byteLength/Type.BYTES_PER_ELEMENT);
  }
  const n=j.accessors[0].count;
  const p=new T.InterleavedBufferAttribute(new T.InterleavedBuffer(array(0,Float32Array),8),3,0);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',p);
  geometry.setAttribute('skinWeight',new T.Uint8BufferAttribute(array(5,Uint8Array),4,true));
  const ix=new T.Uint8BufferAttribute(array(4,Uint8Array),4);
  geometry.setAttribute('skinIndex',ix);
  const lip=bones.find(b=>b.name==='Poll').getWorldPosition(new T.Vector3());
  lip.add(new T.Vector3(...(id==='dawn'?[-.008,-.175,.184]:[.013,-.151,.173])));
  refineSkin(geometry,{bones:bones.slice(0,28)},lip.toArray());
  const w=geometry.attributes.skinWeight;
  const {center,root}=wingFit[id],skin=j.skins[0];
  const joint=sides.map(side=>skin.joints.push(get(side,'Scapula').userData.node)-1);
  const mat=bones.slice(0,28).concat(sides.map(side=>get(side,'Scapula')));
  const inverse=mat.flatMap(b=>b.matrixWorld.clone().invert().toArray());
  skin.inverseBindMatrices=attr(inverse,'MAT4');
  for(let i=0;i<n;i++){
    const x=p.getX(i)-center,y=p.getY(i),z=p.getZ(i);
    const r=Math.hypot((y-root[1])/.084,(z-root[2])/.114);
    const weight=.51*(1-s(r,.03,1))*s(abs(x),root[0]-.045,root[0]+.029);
    if(weight<.002)continue;
    const side=joint[x>0?0:1],blend=Math.round(65535*weight);
    const free=65535-blend;
    const first=Math.round(w.getX(i)*free),second=min(free-first,Math.round(w.getY(i)*free));
    ix.setXYZW(i,ix.getX(i),ix.getY(i),ix.getZ(i),side);
    w.array.set([first,second,free-first-second,blend],i*4);
  }
  array(4,Uint8Array).set(ix.array);
  file.weights(w.array);
}

for(const id of ['dawn','dusk']){
  const file=base(id),{j,attr,texture}=file;
  const {root,center,scale}=wingFit[id],parts=wingPlan();
  const bones=j.skins[0].joints.map(node=>{
    const b=new T.Bone(),meta=j.nodes[node];b.userData.node=node;b.name=meta.name;
    b.position.fromArray(meta.translation);return b;
  });
  for(const b of bones)for(const child of j.nodes[b.userData.node].children||[])b.add(bones[child]);
  const byName=Object.fromEntries(bones.map(b=>[b.name,b]));
  refitGround(file,bones);
  const spine=byName.Spine;
  const get=(side,key)=>byName[boneName(side,key)];
  for(const side of sides)for(const p of parts){
    const parent=p.parent?get(side,p.parent.key):spine;
    const b=new T.Bone(),sign=side==='L'?1:-1;
    byName[b.name=boneName(side,p.key)]=b;
    b.position.fromArray(p.p).multiplyScalar(scale);b.position.x*=sign;
    if(!p.parent)b.position.set(center+sign*root[0],root[1]-spine.position.y,root[2]);
    b.userData.node=j.nodes.push({name:b.name,translation:b.position.toArray()})-1;
    (j.nodes[parent.userData.node].children??=[]).push(b.userData.node);
    parent.add(b);bones.push(b);
  }
  const drive=rigWing(parts,get);
  drive(0,0);
  for(const b of bones.slice(j.skins[0].joints.length))j.nodes[b.userData.node].rotation=b.quaternion.toArray();
  bones[0].updateMatrixWorld(true);
  shoulder(file,bones,get,id);
  const a=sculpture(id,parts,get,spine);
  const inverse=a.sideBones.flatMap(b=>b.matrixWorld.clone().invert().toArray());
  const skin=j.skins.push({name:id+' wing skeleton',skeleton:0,joints:a.sideBones.map(b=>b.userData.node),
    inverseBindMatrices:attr(inverse,'MAT4')})-1;
  const material=j.materials.push({name:'Iridescent plumage',doubleSided:true,alphaMode:'MASK',alphaCutoff:.44,
    normalTexture:{...texture('relief'),scale:.74},pbrMetallicRoughness:{
      baseColorTexture:texture(id),metallicFactor:.035,roughnessFactor:.55}})-1;
  const attributes={
    POSITION:attr(a.position,'VEC3',a.bounds),NORMAL:attr(a.normal,'VEC3'),
    TEXCOORD_0:attr(a.uv,'VEC2'),COLOR_0:attr(Uint8Array.from(a.color),'VEC4',{normalized:true}),
    JOINTS_0:attr(Uint8Array.from(a.joints),'VEC4'),WEIGHTS_0:attr(Uint8Array.from(a.weights),'VEC4',{normalized:true})
  };
  const indices=attr(a.position.length/3>65535?Uint32Array.from(a.indices):Uint16Array.from(a.indices),'SCALAR');
  const mesh=j.meshes.push({name,primitives:[{attributes,indices,material}]})-1;
  const node=j.nodes.push({name,mesh,skin})-1;
  j.scenes[j.scene].nodes.push(node);
  forelock(file,id,bones,byName);
  const pose=locomotion(byName);
  bakeClip(file,'Flight',bones,drive,pose,false);
  bakeClip(file,'Unfurl',bones,drive,pose,true);
  file.save();
}

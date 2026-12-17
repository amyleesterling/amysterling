import * as T from 'three';
import {voiceJaw} from './vocal-jaws.js?v=coast2';
import {lagoon} from './coats.js?v=crest1';
const {sin,cos,PI}=Math;
const {smoothstep:s,clamp}=T.MathUtils;

// The paired crests are fossil anatomy. This concertina collar is a
// fictional courtship display for one of the zoo's adult characters.
function silk(){
 const size=384,rgba=new Uint8Array(size*size*4);
 const palette=lagoon?[0x243142,0x075a69,0x32c6b1,0xffdc88,0x112139,0xf27b34,0xacfbcd]:
   [0x4b1c1b,0xac2f20,0xf38421,0xffce6d,0x152538,0x129b9e,0xc6efbf];
 const tones=palette.map(hex=>new T.Color(hex).convertLinearToSRGB()),c=new T.Color();
 let seed=7184;
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const a=(i+.5)/size,r=(j+.5)/size;
   const ray=2*PI*a*12;
   const stripe=r+.018*sin(ray*.5)+.019*sin(16*a);
   const fine=.006*sin(124*r+3*cos(ray))+.009*cos(29*a+sin(72*r));
   const t=stripe+fine;
   c.copy(tones[0]).lerp(tones[1],s(t,.14,.52)).lerp(tones[2],s(t,.27,.67))
    .lerp(tones[3],s(t,.62,.72)).lerp(tones[1],s(t,.71,.79))
    .lerp(tones[4],s(t,.79,.84)).lerp(tones[5],s(t,.854,.897))
    .lerp(tones[4],s(t,.897,.93)).lerp(tones[3],s(r,.959,.979));
   // Irregular paired eyespots between the folds, with a pale crescent.
   const k=Math.floor(a*6),x=a*6-k-.5,y=r-.679-.024*sin(k*4);
   const dist=Math.hypot(x*3.04,y*8.6)+fine*2;
   c.lerp(tones[4],1-s(dist,.87,1.03));
   c.lerp(tones[5],1-s(dist,.63,.78));
   c.lerp(tones[4],1-s(dist-y*3,.32,.53));
   c.lerp(tones[6],1-s(Math.hypot(4*x-.31,11*y+.26),.09,.29));
   seed=1664525*seed+1013904223>>>0;
   const rib=.91+.092*cos(ray)+.055*cos(2*ray)+.045*sin(5*ray+r*6);
   c.multiplyScalar(rib*(.91+.18*seed/4294967296));
   const n=(j*size+i)*4;
   rgba[n]=Math.min(255,c.r*255);rgba[n+1]=Math.min(255,c.g*255);
   rgba[n+2]=Math.min(255,c.b*255);rgba[n+3]=255;
 }
 const map=new T.DataTexture(rgba,size,size,T.RGBAFormat);
 map.colorSpace=T.SRGBColorSpace;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return map;
}

// Three poses of the same radiating ribs. The middle pose keeps the
// outer edge sweeping in an arc instead of stretching straight out.
function membrane(){
 const arc=72,depth=11,uv=[],indices=[],points=[[],[],[]];
 for(const side of [-1,1]){
   for(let i=0;i<=arc;i++)for(let j=0;j<=depth;j++){
     const u=i/arc,r=j/depth,a=.18+2.77*u;
     const ridge=cos(24*PI*u),scallop=.035*ridge-.025*cos(12*PI*u);
     const size=(.84+.16*sin(a)+scallop)*(.55+.45*sin(PI*u)**.39);
     const x=.029+.014*sin(a),y=.812+.064*cos(a),z=.405-.039*cos(a);
     const fold=.022*ridge*r**.68;
     const open=new T.Vector3(.325*sin(a)*size,.253*cos(a)*size-.019,-.086-.039*cos(a)+fold);
     const rest=new T.Vector3(.013+.017*sin(a)+.005*ridge,-.206+.031*cos(a),-.087-.113*cos(a));
     const mid=open.clone().normalize().add(rest.clone().normalize()).normalize();
     mid.multiplyScalar(.53*(open.length()+rest.length()));
     for(const [k,v] of [rest,mid,open].entries()){
       points[k].push(side*(x+v.x*r),y+v.y*r,z+v.z*r+.035*sin(PI*r)*(k/2));
     }
     const n=uv.length/2;
     if(i&&j){
       const m=n-depth-1;
       if(side>0)indices.push(m-1,m,n,m-1,n,n-1);
       else indices.push(m-1,n,m,m-1,n-1,n);
     }
     uv.push(u,r);
   }
 }
 const g=new T.BufferGeometry();
 g.setIndex(indices);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const normals=[],positions=points.map(a=>new T.Float32BufferAttribute(a,3));
 for(const attr of positions){
   g.setAttribute('position',attr);g.deleteAttribute('normal');g.computeVertexNormals();
   normals.push(g.attributes.normal);
 }
 g.setAttribute('position',positions[0]);g.setAttribute('normal',normals[0]);
 g.morphAttributes.position=positions.slice(1);g.morphAttributes.normal=normals.slice(1);
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:silk(),roughness:.79,side:T.DoubleSide}));
 mesh.name='Sunburst · folding collar';
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
 return mesh;
}
export function collar(actor){
 const skin=actor.getObjectByProperty('isSkinnedMesh',true),skull=actor.getObjectByName('Skull');
 const frame=new T.Group(),fan=membrane();
 frame.matrix.copy(skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(skull)]);
 frame.matrixAutoUpdate=false;
 skull.add(frame);frame.add(fan);
 const q=new T.Quaternion(),dir=new T.Vector3(),target=new T.Vector3(),origin=new T.Vector3();
 let last=0,request=-Infinity,previous=0,hoot=-Infinity;
 return (age,turn,eye,voices,reply,atRiver)=>{
   const t=age%16;
   // Let the little blue dragonfly settle on the wrist between displays.
   if(age<previous||!Number.isFinite(reply))request=-Infinity;
   previous=age;
   const when=age-reply;
   if(!atRiver&&reply<.5&&when-request>3.3&&(when%16<.68||when%16>10.75))request=when;
   // A chirp may extend the display without interrupting a rib halfway
   // through its stroke. The wrist stays clear while the insect visits.
   const show=t<7?t-.82:t-11.46,answer=age-request;
   const look=u=>s(u,-.74,.22)-s(u,2.47,3.36);
   const fanOut=u=>s(u,.02,.56)-s(u,2.15,2.67);
   const attention=Math.max(look(show),s(answer,0,.54)-s(answer,2.77,3.36));
   const pulse=Math.max(fanOut(show),fanOut(answer-.34)),phase=age-.82;
   const open=atRiver?0:pulse*(.954+.038*sin(7*phase)+.008*sin(19*phase));
   const mix=fan.morphTargetInfluences;
   mix[0]=2*open*(1-open);mix[1]=open*open;
   if(!atRiver&&attention>0){
     frame.getWorldQuaternion(q);
     dir.set(0,0,1).applyQuaternion(q);
     frame.localToWorld(origin.set(0,.815,.41));
     if(eye)target.copy(eye).sub(origin).normalize();else target.copy(dir);
     const yaw=Math.atan2(target.x*dir.z-dir.x*target.z,target.z*dir.z+target.x*dir.x);
     const y=attention*(clamp(yaw,-1.03,1.03)+.107*sin(3.6*phase));
     const x=attention*(clamp(dir.y-target.y,-.3,.43)-.126*open+.06*cos(phase*6));
     for(const [part,amt] of [['Neck',.32],['UpperNeck',.32],['Skull',.36]])turn(part,x*amt,y*amt,amt*open*.069*cos(phase*5));
     if(last<.035&&open>=.035)voices.push({sound:'unfurl',role:'Fan-open',anchor:skull,pos:origin.clone()});
     if(last<.86&&open>=.86){
       hoot=age;
       voices.push({role:'Fan-hoot',anchor:skull,pos:origin.clone(),pitch:.78});
     }
     if(last>.84&&open<=.84)voices.push({sound:'fold',role:'Fan-fold',dryOnly:true,anchor:skull,pos:origin.clone()});
   }
   if(open<.1||age<hoot)hoot=-Infinity;
   const voice=age-hoot;
   voiceJaw(skull,s(voice,0,.139)-s(voice,.424,.889));
   last=open;
 };
}

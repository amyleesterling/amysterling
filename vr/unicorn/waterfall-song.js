// A small water organ tuned to the seven notes of the valley. The
// visitor can repeat a phrase, play chords, or use it as an instrument.
import * as T from 'three';
import {V,half,tau,shaft,lamp,rosette,pearl,gold,champagne,brass,rose,teal,sea,ink,alabaster} from './waterfall-stone.js?v=falls48';
import {hall} from './waterfall-plan.js?v=falls48';
import {playLines} from './play-lines.js?v=ripple52';
import {halo} from '../cretaceous/field.js';
const {sin,cos,abs,PI,exp,pow}=Math;
const colors=[0xff325e,0xff8229,0xffdd27,0x16df86,0x15c4f0,0x5256fb,0xdf41f5];
const labels=['Ruby','Amber','Citrine','Emerald','Topaz','Sapphire','Amethyst'];
export const songs=[[0,2,4,2,0],[4,3,2,1,0],[1,5,4,6,4,1],[0,4,4,5,4,2,0]];

export function phrasing(sound){
  const hitTimes=Array(7).fill(-10);
  let song=-1,begin=-9,queued=0,listen=false,beat=0,next=0,echo=-30;
  function play(i,t,volume){
    hitTimes[i]=t;
    sound?.instrument('harp',i,volume);
    sound?.instrument('bells',i,volume*.67,12);
  }
  function demo(t){
    if(queued||listen)next=song;
    song=next;next=(song+1)%songs.length;
    queued=songs[song].length;beat=0;begin=t+1.027;
    listen=false;echo=-30;
    return {text:playLines['water-melody']};
  }
  function note(i,t){
    if(!Number.isInteger(i)||i<0||i>6)return;
    if(queued){listen=true;queued=0}
    play(i,t,.93);
    if(listen){
      const row=songs[song];
      if(row[beat]===i){
        beat++;
        if(beat===row.length){
          listen=false;echo=t;
          return {text:playLines['water-chord']};
        }
      }
      return {text:row.map((n,p)=>p<beat?'✦':labels[n]).join(' · ')};
    }
    return {};
  }
  function tick(t){
    if(queued){
      const row=songs[song];
      while(queued&&t>=begin+(row.length-queued)*.594){
        const i=row.length-queued;
        if(t-begin-i*.594<.39)play(row[i],t,.93);
        if(!--queued)listen=true;
      }
    }
    if(t-echo>=.44&&t-echo<1.42){
      for(const j of [0,2,4,6]){
        const at=echo+.44+.091*j;
        if(t>=at&&hitTimes[j]<at){
          play(j,t,.523);
        }
      }
    }
  }
  return {demo,note,tick,hitTimes,leave(){queued=0;listen=false;echo=-30},get hint(){return listen?songs[song][beat]:-1}};
}

function organ(b){
  const blue=0x0c5270;
  // Pipe feet, mouths, tuning slots and braces form a second, larger
  // instrument above the fountain, visible from across the main hall.
  b.block('enamel',blue,0,3.57,-7.55,13.115,7.14,.418);
  for(let j=-12;j<=12;j++){
    const x=j*.493,high=5.339+1.984*cos(j*PI/6)+1.042*abs(j/12);
    b.turn('gilt',j%2?brass:gold,x,0,-7.027,[[.053,.56],[.084,1.36],[.153,1.749],[.211,1.934],[.207,high-.089],[.235,high]],14);
    for(const y of [1.86,high-.129])b.turn('gilt',champagne,x,y,-7.027,[[.193,-.047],[.224,-.011],[.226,.026],[.205,.093]],12);
    b.block('enamel',0x211c37,x,2.29,-6.835,.174,.139,.051);
    b.block('gilt',gold,x,2.415,-6.819,.202,.164,.045,[-.177,0,0]);
    b.block('enamel',ink,x,high-.736,-6.844,.132,.84,.051);
    if(j%3===0)lamp(b,x,high,-7.037,.721);
  }
  for(const y of [.09,.32,1.64,2.039]){
    b.block('stone',alabaster,0,y,-7.23,13.843,.17,1.052);
    b.block('gilt',gold,0,y+.09,-7.22,13.693,.027,1.183);
  }
  for(const s of [-1,1]){
    shaft(b,s*6.07,0,-6.52,8.643,.471,true);
    for(let j=0;j<3;j++){
      const x=s*(2.16+j*1.208);
      b.block('pane',sea,x,.937,-6.659,1.121,1.115,.218);
      rosette(b,V(x,.937,-6.54),.536,false,6,teal);
    }
    for(let i=0;i<(s<0?4:2);i++){
      const x=s<0?-8.221:9.003,z=(s<0?1.066:7.237)-i*2.208;
      b.block('pane',0x146886,x,3.211,z,.162,5.529,2.072);
      for(const d of [-1,1])b.block('gilt',gold,x-s*.107,3.172,z+d*.973,.048,5.48,.127);
      b.gem(colors[(i+3)%7],x-s*.209,3.281,z,.187,.798,.473);
      for(const k of [-1,1])for(const d of [-1,1])
        b.rod('gilt',gold,V(x-s*.149,3.21,z+k*.875),V(x-s*.149,3.21+d*1.997,z),.048,.041,6);
    }
  }
  for(let j=-1;j<=1;j++){
    const x=j*2.871,y=3.341+1.231*abs(j),z=-6.573;
    const trace=(u,d)=>V(x+1.369*cos(PI*u)*d,y+1.376*sin(tau*u),z);
    for(const d of [-1,1])b.strand('gilt',champagne,.054,u=>trace(u,d),31,6);
  }
}

function basin(b){
  const w=V(1,1,.67),n=b.low?38:62;
  b.turn('stone',alabaster,0,0,0,[[2.416,.011],[2.47,.102],[2.362,.163],[2.069,.211],
    [2.196,.521],[2.46,.786],[2.483,.899],[2.147,.943],[2.07,.788]],n,w);
  for(const [r,h] of [[2.446,.081],[2.349,.172],[2.148,.424],[2.489,.837],[2.425,.913]]){
    b.turn('gilt',gold,0,h,0,[[r-.065,-.061],[r+.045,-.022],[r+.048,.024],[r-.062,.063]],n,w);
  }
  b.turn('enamel',ink,0,0,0,[[2.163,.482],[2.303,.655],[2.388,.729]],n,w);
  b.turn('pane',0x36bdc3,0,0,0,[[2.252,.897],[0,.897]],n,w);
  for(let j=0;j<42;j++){
    const a=j*tau/42;
    b.gem(j%2?0xf4f1fd:teal,2.318*sin(a),.609,1.565*cos(a),.083,.116,.047,[0,a,0]);
  }
  // Two leaves of gilded shell turn up from the outermost sprays.
  for(const s of [-1,1]){
    b.strand('gilt',gold,.084,[V(0,.966,-.792),V(s*1.022,1.171,-.756),V(s*1.935,1.777,-.536),
      V(s*2.162,3.11,-.369),V(s*1.868,3.414,-.281),V(s*1.584,3.239,-.163),V(s*1.691,3.022,-.187)],30,8);
    b.gem(teal,s*1.702,2.923,-.198,.123,.201,.134);
    for(let k=0;k<5;k++){
      const path=(u,v)=>V(s*(1.975+(.336+.29*sin(PI*v)+.119*k)*sin(u*half)),1.27+u*(.18+.321*k)+.141*sin(PI*u)-.114*v,-.157-.101*k-.08*v);
      b.cloth('nacre',k%2?pearl:0xa5eee9,path,12,6);
      b.strand('gilt',gold,.029,u=>path(u,1),13,5);
    }
  }
}


const xPos=i=>(i-3)*.571,zPos=i=>1.403-.059*(i-3)**2;
function spouts(group,b,low){
  // Each stream follows a parabola from a pipe to its matching basin.
  // The shader carries time and pressure. Geometry stays in GPU memory.
  const count=low?19:28,sides=low?6:9;
  const pos=[],uv=[],idx=[],tint=[],lanes=[];
  for(let k=0;k<7;k++){
    const color=new T.Color(colors[k]);
    for(let i=0;i<=count;i++){
      const u=i/count;
      for(let j=0;j<=sides;j++){
        const start=pos.length/3;
        pos.push(xPos(k),1.087,-.276);
        uv.push(u,j/sides);lanes.push(k);
        tint.push(color.r,color.g,color.b);
        if(j<sides&&i<count)idx.push(start,start+1,start+sides+1,start+sides+1,start+1,start+sides+2);
      }
    }
    b.turn('gilt',brass,xPos(k),.89,-.276,[[.196,0],[.149,.067],[.071,.128],[.132,.194],[.11,.224]],14);
    b.turn('gilt',gold,xPos(k),.89,.478,[[.172,-.013],[.198,.042],[.186,.139],[.155,.191]],14);
  }
  const g=new T.BufferGeometry();
  for(const [attr,a,n] of [['position',pos,3],['uv',uv,2],['lane',lanes,1],['tint',tint,3]])g.setAttribute(attr,new T.Float32BufferAttribute(a,n));
  g.setIndex(idx);g.boundingSphere=new T.Sphere(V(0,2,0),3.51);
  const pressure=new Float32Array(7),clock={value:0};
  const mat=new T.ShaderMaterial({
    uniforms:{pressure:{value:pressure},clock},side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
    attribute float lane;attribute vec3 tint;
    uniform float pressure[7];uniform float clock;
    varying vec3 color; varying vec2 coords;varying float play;
    void main(){
      int i=int(lane+.1);float a=pressure[i];
      float radius=(.052+.049*a)*(1.+.065*sin(67.*uv.x-clock*12.));
      float height=1.027+.598*cos(.654*(lane-3.))+.017*sin(clock*3.+lane)+.979*a;
      float t=uv.x,twist=uv.y*6.283185;
      vec3 crossSection=vec3(cos(twist),normalize(vec2(.754,-4.*height*(1.-2.*t)))*sin(twist));
      vec3 p=position+vec3(0.,t*(4.*height*(1.-t)-.067),.754*t)+crossSection*radius;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      color=tint;coords=uv;play=a;
    }`,
    fragmentShader:`
    varying vec3 color;varying vec2 coords;varying float play;
    uniform float clock;
    void main(){
      float b=coords.y*6.2831853+.28*sin(clock*2.5-29.*coords.x);
      float a=sin(coords.x*142.-clock*26.+.41*sin(b));
      float f=pow(max(0.,cos(b*3.+.213*a)),5.);
      float h=pow(max(0.,sin(b+clock*.3)),3.);
      vec3 drop=mix(color,vec3(.52,.923,1.),.192+.11*a)*(.969+.995*play);
      gl_FragColor=vec4(drop+.26*h+f*.998,.78+.14*f+.08*play);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const streams=new T.Mesh(g,mat);streams.name='Seven tuned jets';group.add(streams);
  const countDrops=low?8:15,N=7*countDrops;
  const droplets=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({toneMapped:false}),N);
  droplets.frustumCulled=false;group.add(droplets);
  const d=new T.Object3D(),color=new T.Color();
  for(let j=0;j<N;j++)droplets.setColorAt(j,color.set(colors[Math.floor(j/countDrops)]).lerp(new T.Color(0xffffff),.4));
  return {pressure,tick(t){
    clock.value=t;
    for(let j=0;j<N;j++){
      const i=Math.floor(j/countDrops),s=(.375+t*(1.72-.63*pressure[i])+j*.7264)%1;
      const r=.034+.138*s,a=j*3.878,sz=.02*(1-.62*s+.94*pressure[i]);
      d.position.set(xPos(i)+r*cos(a),1.039+(.64+2.818*pressure[i])*s*(1-s)-s*.128,.43+r*sin(a));
      d.scale.set(sz,sz*(1+1.19*abs(.5-s)),sz);d.updateMatrix();droplets.setMatrixAt(j,d.matrix);
    }
    droplets.instanceMatrix.needsUpdate=true;
  }};
}

export function waterMusic(root,atelier,sound){
  const {make,finish,low}=atelier,room=new T.Group();root.add(room);
  room.position.set(22.46,hall,-29);room.rotation.y=-half;
  const pipes=make();organ(pipes);finish(room,pipes,'The gallery organ');
  const stand=make();basin(stand);
  const stream=spouts(room,stand,low);
  const sharedLight=halo([[0,.91],[.181,.612],[.52,.22],[1,0]]);
  const keys=[],fires=[],markers=[],boxes=[],buttons=[],melody=phrasing(sound);
  const shape=new T.OctahedronGeometry(1,1);
  const M=new T.MeshBasicMaterial({visible:false});
  for(let i=0;i<7;i++){
    const x=xPos(i),z=zPos(i),colour=colors[i];
    stand.turn('gilt',brass,x,.823,z,[[.248,0],[.208,.155],[.173,.229],[.19,.271]],14);
    stand.ring('gilt',gold,x,1.224,z,.233,.039,undefined,V(1,1.123,1),18);
    stand.bead('enamel',ink,x,1.224,z-.033,.223,.26,.071,undefined,10);
    const gem=new T.Mesh(shape,new T.MeshStandardMaterial({color:colour,emissive:colour,emissiveIntensity:.19,metalness:.203,roughness:.121,flatShading:true}));
    gem.name=labels[i];gem.scale.set(.204,.235,.119);gem.position.set(x,1.224,z+.051);
    room.add(gem);keys.push(gem);
    const flame=new T.Sprite(new T.SpriteMaterial({map:sharedLight,color:colour,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    flame.scale.setScalar(1.04);room.add(flame);fires.push(flame);
    const marker=new T.Mesh(new T.OctahedronGeometry(.078),new T.MeshBasicMaterial({color:0xfff2af,toneMapped:false}));
    marker.position.set(x,1.606,z);room.add(marker);markers.push(marker);
    const cap=new T.Mesh(new T.SphereGeometry(.264,10,7),M);
    cap.position.copy(gem.position);room.add(cap);buttons.push(cap);
    const touch=new T.Mesh(new T.BoxGeometry(.57,2.56,.988),M);
    touch.position.set(x,2.036,.119);room.add(touch);boxes.push(touch);
  }
  finish(room,stand,'The halcyon fountain');
  function tick(t,audible){
    if(!audible){melody.leave();return}
    melody.tick(t);
    if(!room.visible)return;
    for(let i=0;i<7;i++){
      const age=t-melody.hitTimes[i],hit=Math.min(1,age*20)*exp(-age*3.814);
      const cue=melody.hint===i?.45+.07*sin(t*6):0,amp=hit+cue;
      const gem=keys[i];
      gem.position.z=zPos(i)+.057-.129*hit;
      gem.material.emissiveIntensity=.218+amp*1.234;
      fires[i].position.copy(gem.position);fires[i].position.z+=.152;
      fires[i].material.opacity=.216+.687*amp;
      stream.pressure[i]=Math.max(0,hit);
      markers[i].visible=cue>0;
      markers[i].position.y=1.65+.068*sin(t*5.7);
      markers[i].rotation.y=t*3.2;
    }
    stream.tick(t);
  }
  function touch(ray,t){
    if(!room.visible||ray.ray.origin.x<8.3)return;
    const first=ray.intersectObjects(buttons,false)[0];
    if(first?.distance<10.97)return melody.note(buttons.indexOf(first.object),t);
    const pick=ray.intersectObjects(boxes,false)[0];
    if(pick?.distance<10.97)return melody.note(boxes.indexOf(pick.object),t);
  }
  return {room,tick,touch,note:melody.note,demo:melody.demo};
}

// The seven strings have distinct physical targets. A pluck runs along the
// string and the band of aurora overhead, even outside the automatic song.
import * as T from 'three';
import {Inlay} from './ornaments.js?v=opal5';
import {snowflake} from './frost-ice.js?v=cloud13c';
import {V,C,PI,TAU,sin,cos,s,clamp} from './frost-plan.js?v=cloud13c';

const lapis=0x28577b,milk=0xfff6dc,gold=0xffc56a,blue=0x3daabb;
const strings=[0xff8468,0xffdb69,0xbcf18e,0x47e6bf,0x50d8ff,0x8b9bff,0xff90d7];
const scale=[220,247,277.18,329.63,369.99,440,554.37];
const base=x=>1.02+.763*(x+1.39);
const crest=x=>5.14-.31*x+.433*cos(x*1.411+.739);
function harp(group,low){
  const b=new Inlay(low);
  b.turn('stone',lapis,0,0,0,[[2.661,-.34],[2.61,.111],[2.47,.211],[2.47,.285],[.001,.285]],32,V(1,1,.361));
  b.ring('gilt',gold,0,.19,0,2.47,.086,[PI/2,0,0],V(1,.361,1));
  const x=-1.917;
  b.turn('stone',milk,x,0,0,[[.491,.251],[.396,.711],[.28,.98],[.176,1.56],[.151,4.72],
    [.209,5.18],[.417,5.39],[.321,5.611],[.227,5.85],[.067,6.11]],16);
  for(const [y,r] of [[.391,.451],[.731,.384],[1.04,.261],[4.94,.209],[5.213,.264],[5.41,.441],[5.811,.281]]){
    b.ring('gilt',gold,x,y,0,r,.054,[PI/2,0,0]);
  }
  for(let j=0;j<3;j++){
    const a=j*TAU/3;
    b.strand('gilt',gold,.023,t=>V(x+.191*cos(a+18.849*t),1.139+3.77*t,.191*sin(a+18.849*t)),low?22:46);
  }
  b.gem(blue,x,6.194,0,.243,.451);
  const box=t=>V(-1.918+t*4.447,base(-1.918+t*4.447),0);
  b.strand('wood',lapis,.316,box);
  for(const sign of [-1,1]){
    b.strand('gilt',gold,.067,t=>box(t).add(V(-.148,.211,.201*sign)));
    b.strand('gilt',gold,.079,t=>box(t).add(V(.166,-.241,.191*sign)));
    b.strand('gilt',milk,.026,t=>box(t).add(V(0,.044,.32*sign)));
    for(let j=0;j<8;j++){
      const p=box(.091+.108*j);b.gem(strings[j%7],p.x,p.y,.316*sign,.069,.121,.071,[0,0,-.848]);
    }
  }
  const scroll=[V(x-.131,5.144,0)];
  for(let j=0;j<=19;j++){
    const a=-1.88+j*.206;
    scroll.push(V(a,crest(a),0));
  }
  for(let j=0;j<=17;j++){
    const t=j/17,a=.75*PI-TAU*t,r=.613-.449*t;
    scroll.push(V(2.43+r*cos(a),4.65+r*sin(a),0));
  }
  b.strand('wood',lapis,.222,scroll,low?28:58,low?8:12);
  for(const k of [-1,1]){
    b.strand('gilt',gold,.047,scroll.map(p=>p.clone().add(V(0,.119,k*.183))),53);
    b.strand('gilt',milk,.034,scroll.map(p=>p.clone().add(V(0,-.083,k*.21))),53);
  }
  b.bead('gilt',gold,2.511,4.126,0,.29,.283,.344);b.gem(blue,2.41,4.69,0,.297,.328,.293);
  const notes=[];
  for(let j=0;j<strings.length;j++){
    const x=-1.367+.491*j,a=base(x),d=crest(x),tone=strings[j];
    const top=V(x,d,0),foot=V(x,a,0);
    b.rod('gilt',gold,V(x,d,-.357),V(x,d,.357),.093);
    b.bead('gilt',gold,x,a+.247,0,.093);
    for(const sign of [-1,1])b.gem(tone,x,d,.364*sign,.118,.162,.111);
    const mat=new T.MeshBasicMaterial({color:tone});
    const mesh=new T.Mesh(new T.CylinderGeometry(.033,.033,d-a,7,12),mat);
    mesh.name='Harp string '+(j+1);mesh.position.set(x,(a+d)/2,0);group.add(mesh);
    const bead=new T.Mesh(new T.OctahedronGeometry(.137),mat);
    bead.name='Plucked note';group.add(bead);
    notes.push({foot:foot.add(group.position),top:top.add(group.position),x,a,d,mesh,bead,tone:C(tone)});
  }
  b.finish(group,false).name='Harp of the north';
  return notes;
}
function curtain(parent,state){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{clock:state.clock,strength:{value:0},accent:{value:0},tone:{value:C(strings[0])}},
    vertexShader:`uniform float clock;varying vec2 ribbon;
      void main(){
        ribbon=uv;
        float a=position.x*2.66;
        float wave=.61*sin(11.*a-.473*clock)+.45*sin(17.41*a+.231*clock);
        float radius=82.+5.*wave;
        float y=12.2+4.94*sin(4.*a+.63*clock)+3.91*wave+58.*uv.y;
        vec3 p=vec3(radius*sin(a)+4.*uv.y*sin(clock*.13),y,-radius*cos(a));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 ribbon;uniform float clock,strength,accent;uniform vec3 tone;
      void main(){
        float u=ribbon.x,v=ribbon.y;
        float d=u+.008*sin(62.*u-clock*.231)+.00091*cos(v*4.+clock*.941);
        float fibers=.617+.24*sin(731.*d)+.163*sin(1221.*d);
        float sheets=.63+.27*cos(81.*d+.521*clock)+.117*sin(153.*d-.731*clock);
        float opacity=smoothstep(.06,.26,u)*(1.-smoothstep(.74,.94,u));
        opacity*=smoothstep(.0,.081,v)*(1.-smoothstep(.131,.962,v));
        opacity*=strength*clamp(sheets*fibers*1.24,0.,1.);
        vec3 col=mix(vec3(.011,.91,.53),vec3(.36,.014,.93),smoothstep(.12,.71,v));
        col=mix(col,tone,accent*.78)+.13*sheets;
        gl_FragColor=vec4(col,opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  const m=new T.Mesh(new T.PlaneGeometry(1,1,121,7),mat);
  m.name='Playing the aurora';m.frustumCulled=false;parent.add(m);
  return m;
}
function snowStars(parent,low,state){
  const n=low?15:29;
  const star=new T.InstancedMesh(snowflake(.091),new T.MeshBasicMaterial({vertexColors:true}),n);
  star.name='Solstice snow stars';star.frustumCulled=false;parent.add(star);
  const matrix=new T.Matrix4(),sizes=V();
  return t=>{
    const power=state.pulses[0].value;
    star.visible=power>.002;if(!star.visible)return;
    for(let j=0;j<n;j++){
      const a=j*2.399+t*.371,h=(.179*t+j*.391)%1;
      const d=1.241+h*1.611;
      const f=power*sin(h*PI)*(.61+.54*cos(a));
      matrix.makeRotationZ(t*.619+j).scale(sizes.setScalar(f));
      matrix.setPosition((j%2?1.48:-1.48)+d*cos(a),.61+3.674*h,(j%2?-6.39:-3.61)+d*sin(a));
      star.setMatrixAt(j,matrix);
    }
    star.instanceMatrix.needsUpdate=true;
  };
}
export function lights(parent,art,state){
  const group=new T.Group();group.name='Northern Lights Ridge';group.position.set(-14,8.216,-78);parent.add(group);
  const keys=harp(group,art.low),sky=curtain(parent,state),stars=snowStars(parent,art.low,state);
  const u=sky.material.uniforms,white=C(0xffffff);
  let played=-100,selected=0;
  function tick(t,eye){
    stars(t);
    group.visible=eye.distanceToSquared(group.position)<(art.low?43:61)**2;
    const age=state.ages[6],manual=t-played,index=manual<4?selected:Math.floor(age*2.04)%7;
    const phase=manual<4?manual:age%(.5/1.02);
    const power=Math.max(1-s(manual,1.613,4),state.pulses[6].value);
    sky.visible=power>.001&&group.visible;
    if(sky.visible){
      sky.position.copy(eye);
      u.tone.value.copy(keys[index].tone);
      u.accent.value=(1-s(phase,0,1.357))*(manual<4?1:.37);
      u.strength.value=power;
    }
    if(!group.visible)return;
    for(const [i,note] of keys.entries()){
      const pluck=i===index?power*(1-s(phase,.1,.961)):0;
      note.mesh.material.color.copy(note.tone).lerp(white,.37+.63*pluck);
      note.mesh.scale.x=1+1.691*pluck;
      note.bead.position.set(note.x,note.a+(.147+.711*((t*.211+i*.341)%1))*(note.d-note.a),0);
      note.bead.scale.setScalar(.67+pluck);
      note.bead.rotation.y=t*.911+i;
    }
  }
  function pluck(i,t){
    const note=keys[i];
    if(!note)return;
    played=t;selected=i;
    return {at:note.foot.clone().lerp(note.top,.5),hz:scale[i],notes:[1,2],text:'A note of color lights the sky.'};
  }
  function touch(ray,t){
    if(!group.visible||ray.ray.origin.distanceTo(group.position)>21)return;
    for(const [i,note] of keys.entries()){
      if(ray.ray.distanceSqToSegment(note.foot,note.top)>.237**2)continue;
      return pluck(i,t);
    }
  }
  return {tick,touch,pluck};
}

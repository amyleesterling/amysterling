// Two Atlantic puffins skate one track. A quarter-cycle lead lets them
// trade lanes without hitting one another at the crossing.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {V,C,PI,TAU,sin,cos,s,abs,max,min,lerp,atan2,ice} from './frost-plan.js?v=forest45';

const coal=C(0x182038),slate=C(0x2f3855),pearl=C(0xfff1df),white=C(0xfffcff),ink=C(0x09091a);
const carrot=C(0xf46420),lemon=C(0xffc02f),rock=C(0x3f6379),silver=C(0xd6efff);
const peony=C(0xe83777),aqua=C(0x1cb6ae);

function pond(group,{sky,grass},state,locations){
  const mat=new T.ShaderMaterial({
    uniforms:{clock:state.clock,moon:state.night,glow:state.pulses[2],panorama:{value:sky},
      snow:{value:grass},spots:{value:locations}},
    vertexShader:`varying vec3 world;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`varying vec3 world;
      uniform vec3 spots[2];
      uniform sampler2D panorama,snow;
      uniform float clock,moon,glow;
      void main(){
        vec2 p=world.xz;
        vec3 ray=normalize(world-cameraPosition);
        vec3 d=reflect(ray,vec3(0.,1.,0.));
        vec2 uv=vec2(.5+.149*atan(d.x,-d.z),.38+.61*d.y);
        float frost=texture2D(snow,p*.37).r;
        vec3 sky=texture2D(panorama,uv+frost*.041).rgb;
        float facing=pow(1.-max(.0,d.y),3.);
        vec3 color=mix(vec3(.13,.387,.647),sky,.231+.447*facing);
        float snowflake=.37+.44*texture2D(snow,p*.61+.041).b;
        color+=.131*snowflake;
        float ice=length((p+vec2(44.,36.))/vec2(14.61,10.83));
        color=mix(color,vec3(.72,.863,1.),smoothstep(.74,1.113,ice));
        float skate=length((p+vec2(44.,36.))/vec2(7.64,6.417));
        float mark=pow(.5+.5*sin(skate*216.+sin(p.x*1.81)),19.);
        color+=mark*.127*(1.-smoothstep(.03,.41,abs(1.-skate)));
        for(int i=0;i<2;i++){
          vec2 r=p-spots[i].xz;
          float contact=1.-smoothstep(.091,.613,length(r));
          color*=1.-.61*contact;
          vec3 mirror=spots[i]+vec3(0.,-.67,0.);
          vec3 to=mirror-cameraPosition;
          vec3 local=ray*dot(to,ray)-to;
          float penumbra=1.-smoothstep(.19,.579,length(local.xz)+.277*abs(local.y));
          color=mix(color,vec3(.091,.159,.351),penumbra*.53);
        }
        color*=1.-moon*.34;
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const panel=new T.Mesh(new T.PlaneGeometry(35,26),mat);
  panel.name='Silver skating ice';panel.rotation.x=-PI*.5;panel.position.set(-44,ice,-36);group.add(panel);
}
function torso(b,tint,low){
  b.ellipse(V(0,.567,-.107),V(.334,.474,.35),(u,v)=>coal.clone().lerp(slate,v),low?11:18,11);
  b.ellipse(V(0,.554,.069),V(.284,.394,.296),pearl,low?9:14,10);
  b.ellipse(V(0,.317,-.411),V(.152,.146,.193),coal,9,6);
  // Knitted collar with contrasting stripe and twin scarf tails.
  for(let j=0;j<6;j++){
    const curve=t=>V(.276*cos(TAU*t),.814+j*.029,.254*sin(TAU*t)+.029);
    const color=j===2?pearl:tint;
    b.tube(curve,.036,color,color,5,15);
  }
  for(const k of [-1,1]){
    b.sheet(3,13,(u,v)=>{
      const p=V(k*(.143+.284*v)+.127*(u-.5),.857+.074*sin(8*v)-.164*v+.09*u,-.147-.688*v);
      return [p,v>.77&&v<.91?pearl:tint];
    });
  }
  for(const k of [-1,1]){
    const foot=V(k*.139,.144,.033);
    b.ellipse(foot,V(.121,.081,.16),carrot,9,6);
    for(let j=-1;j<=1;j++){
      const start=foot.clone().add(V(.056*j,0,.067));
      b.ellipse(start,V(.054,.04,.141),lemon,7,4);
    }
    b.tube(t=>V(.139*k,.019+.127*t**7,-.11+.36*t),.019,silver,white,6,8);
    for(const z of [-.049,.089])b.tube(t=>V(.139*k,.02+.116*t,z),.029,silver,rock,5,3);
  }
}
function face(b,low){
  b.ellipse(V(),V(.311,.314,.31),coal,low?12:18,12);
  for(const k of [-1,1]){
    b.ellipse(V(k*.13,.009,.153),V(.176,.223,.163),pearl,13,9);
    b.ellipse(V(k*.163,.051,.291),V(.067,.071,.041),carrot,11,7);
    b.ellipse(V(k*.161,.051,.303),V(.057,.061,.041),ink,11,7);
    b.ellipse(V(k*.154,.073,.339),V(.017,.021,.011),white,6,4);
    b.ellipse(V(k*.123,-.116,.274),V(.076,.063,.059),lemon,8,6);
  }
  const stripes=[0,.17,.349,.371,.557,.621,.89,1];
  const colors=[rock,slate,rock,lemon,lemon,carrot,carrot,carrot];
  b.sheet(14,7,(u,v)=>{
    const i=Math.round(v*7),t=stripes[i],a=u*TAU;
    const w=.163*(1-t**1.47)+.013;
    const p=V(w*cos(a),-.057-.107*t+w*1.114*sin(a),.211+.33*t);
    return [p,colors[i]];
  },true);
  for(const k of [-1,1]){
    const line=t=>V(k*(.173-.161*t**1.47),-.097-.071*t,.227+.31*t);
    b.tube(line,.009,coal,carrot,5,7);
  }
}
function wing(b,side){
  b.sheet(9,8,(u,t)=>{
    const a=u*TAU,w=.037+.104*sin(PI*t)**.74;
    return [V(side*(.04+.187*t+.69*w*sin(a)),-.471*t,w*cos(a)-.194*t),slate.clone().lerp(coal,t)];
  },true);
  for(let j=0;j<4;j++){
    const begin=V(side*.134,-.193,-.31+j*.063);
    b.tube(t=>begin.clone().add(V(side*.096*t,-.303*t,-.094*t)),t=>.051*(1-.967*t),coal,slate,6,4);
  }
}
function track(p,a){
  const x=7.311*sin(a),z=3.86*sin(a*2);
  return p.set(-44+.847*x+.531*z,ice+.011,-36-.531*x+.847*z);
}
function skater(group,art,i,state,mat,at){
  const figure=new T.Group();group.add(figure);figure.name='Skating puffin '+(i+1);
  const tint=i?aqua:peony,scale=i?1.116:1.21;
  const body=new Bed(),mask=new Bed();
  torso(body,tint,art.low);face(mask,art.low);
  body.build(figure,'Knitted scarf',mat);
  const head=mask.build(figure,'Puffin',mat);
  head.position.set(0,1.14,.044);
  const wings=[-1,1].map(side=>{
    const b=new Bed();wing(b,side);
    const m=b.build(figure,'Puffin wing',mat);
    m.position.set(.226*side,.774,-.029);return m;
  });
  figure.scale.setScalar(scale);
  const ribbon=new Bed(),count=art.low?34:68;
  ribbon.sheet(1,count,(u,v)=>[V(u,0,v),tint.clone().lerp(pearl,.23).multiplyScalar(.48+.51*v)]);
  const trail=ribbon.build(group,'Silver tracery',new T.MeshBasicMaterial({
    side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.71,depthWrite:false
  }));
  trail.frustumCulled=false;
  const attr=trail.geometry.attributes.position;attr.setUsage(T.DynamicDrawUsage);
  const pos=V(),ahead=V(),direction=V(),center=V();
  let tap=-31;
  function tick(t,phase,activity){
    const a=phase+i*PI*.5;
    track(pos,a);track(ahead,a+.011);
    direction.copy(ahead).sub(pos).normalize();
    const lift=s(t-tap,0,1.37);
    const arrival=s(abs(sin(a*2)),.871,.999);
    const jump=.397*arrival*activity+.569*sin(lift*PI);
    at.copy(pos);
    figure.position.copy(pos);figure.position.y+=jump;
    const twirl=activity*TAU*s(sin(a*2),.61,.997)+TAU*lift;
    figure.rotation.set(.061*sin(3*t+i),atan2(direction.x,direction.z)+twirl,
      .111*sin(a*3)+.077*sin(t*3),'YXZ');
    head.rotation.set(.116*cos(t*2.4+i),.313*sin(t*1.09+i),.113*sin(t+i));
    for(let j=0;j<2;j++)wings[j].rotation.z=(j*2-1)*(.261+.743*activity+.371*sin(t*4.6+i)+.437*jump);
    center.copy(figure.position);center.y+=.931;
    trail.visible=activity>.031;
    if(trail.visible){
      for(let j=0;j<=count;j++){
        const v=j/count,az=a-1.34*(1-v);
        track(pos,az);track(ahead,az+.006);direction.copy(ahead).sub(pos).normalize();
        const w=.086*v;
        attr.setXYZ(j*2,pos.x+w*direction.z,ice+.016,pos.z-w*direction.x);
        attr.setXYZ(j*2+1,pos.x-w*direction.z,ice+.016,pos.z+w*direction.x);
      }
      attr.needsUpdate=true;
      trail.material.opacity=.69*activity;
    }
  }
  return {tick,center,tap:t=>{tap=t}};
}
export function skating(parent,art,state){
  const group=new T.Group();group.name='Silver Skate Pond';parent.add(group);
  const positions=[V(),V()];
  pond(group,art,state,positions);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.51});
  const pair=positions.map((at,i)=>skater(group,art,i,state,mat,at));
  let phase=5.824,last=0;
  function tick(t,eye){
    const show=state.pulses[2].value;
    phase+=min(.14,max(0,t-last))*(.191+.449*show);last=t;
    group.visible=(eye.x+44)**2+(eye.z+36)**2<(art.low?37:57)**2;
    if(!group.visible)return;
    for(const q of pair)q.tick(t,phase,show);
  }
  function touch(ray,t){
    if(!group.visible)return;
    for(const q of pair){
      if(ray.ray.origin.distanceTo(q.center)>17||ray.ray.distanceSqToPoint(q.center)>.913**2)continue;
      q.tap(t);
      return {at:q.center.clone(),hz:740,notes:[1,1.25,1.5,2],text:'A puffin spins all the way around!'};
    }
  }
  return {tick,touch};
}

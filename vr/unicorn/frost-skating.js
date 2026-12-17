// Two Atlantic puffins skate one track. A quarter-cycle lead lets them
// trade lanes without hitting one another at the crossing.
import * as T from 'three';
import {dance} from './frost-dance.js?v=ripple52';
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
        vec3 dust=texture2D(snow,p*.149).rgb;
        vec2 grain=texture2D(snow,p*.719+.111).rg;
        vec3 sky=texture2D(panorama,uv+dust.r*.031+grain*.011).rgb;
        float facing=pow(1.-max(.0,d.y),3.);
        vec3 color=mix(vec3(.093,.316,.461),sky,.251+.479*facing);
        float crystals=texture2D(snow,p*2.143-.71*grain).r;
        float snowflake=.17+.66*grain.y;
        color+=.091*snowflake+.093*dust.rgb;
        float ice=length((p+vec2(44.,36.))/vec2(14.61,10.83));
        float edge=smoothstep(.773,.997,ice+.141*grain.r-.093);
        color=mix(color,vec3(.82,.93,1.)*(.179+dust.g+.37*(crystals-.71)),edge);
        vec2 center=p+vec2(44.,36.);
        vec2 local=vec2(.84366*center.x-.53687*center.y,.53687*center.x+.84366*center.y);
        float radius=length(local*vec2(.881,1.));
        float grit=smoothstep(.413,.903,crystals);
        // A loose web of single and double skate lines, fading out once
        // individual scratches have shrunk below a pixel.
        float blade=0.;
        for(int j=0;j<4;j++){
          float k=float(j);
          vec2 track=local+vec2(1.17*sin(k*9.),1.71*cos(k*2.757));
          float span=length(track*vec2(.673+.31*sin(k*7.423),.981))-.67*k-3.531;
          float dx=max(.002,fwidth(span));
          float line=abs(abs(span)-.039);
          blade+=.141*(1.-smoothstep(.004,.013+dx*.471,line))*(1.-smoothstep(.009,.071,dx));
        }
        color+=blade*grit;
        for(int j=0;j<3;j++){
          vec2 r=(local-vec2(.852*float(j-1),9.18))*vec2(1.,1.24);
          color*=1.-.49*(1.-smoothstep(.061,.567,length(r)));
          vec2 stand=(local-vec2(.852*float(j-1),9.84))*vec2(1.,.517);
          vec3 tint=j==0?vec3(.119,.411,.74):j==1?vec3(.79,.47,.07):vec3(.83,.046,.181);
          color=mix(color,tint,.317*(1.-smoothstep(.127,.341,length(stand))));
        }
        for(int i=0;i<2;i++){
          vec2 r=p-spots[i].xz;
          float contact=1.-smoothstep(.091,.691,length(r));
          color*=1.-.561*contact/(1.+3.*max(0.,spots[i].y-.741));
          // Project each skater's body, scarf and head through
          // the plane into a translucent, rough under-ice reflection.
          vec3 foot=vec3(spots[i].x,1.482-spots[i].y,spots[i].z);
          vec3 to=foot-cameraPosition;
          vec3 diff=ray*dot(to,ray)-to;
          diff+=.133*(crystals-.673);
          vec3 vertical=vec3(0.,1.,0.)-ray*ray.y;
          float width=.036+.113*length(diff);
          float belly=1.-smoothstep(.203,.431+width,length(diff+vertical*.67));
          float head=1.-smoothstep(.207,.377+width,length(diff+vertical*1.34));
          float scarf=1.-smoothstep(.097,.291+width,length(diff+vertical*.994));
          float mask=max(belly,head)*(.243+.294*grit);
          vec3 shadow=mix(vec3(.049,.104,.19),vec3(.637,.793,.89),belly*.64);
          vec3 fabric=i==0?vec3(.753,.137,.311):vec3(.074,.73,.786);
          color=mix(color,mix(shadow,fabric,.73*scarf),mask);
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
// Rounded overlapping feather groups share a single shader for the
// head, wings and breast. The plumage masks are continuous across the
// shoulder and through the open arc around each eye.
function down(snow){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.619,side:T.DoubleSide});
  m.onBeforeCompile=shader=>{
    shader.uniforms.fluff={value:snow};
    const prefix='varying vec4 coat;\n';
    shader.vertexShader=prefix+'attribute float growth;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncoat=vec4(position,growth);');
    shader.fragmentShader=prefix+'uniform sampler2D fluff;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float body=coat.w;
        if(body>.5){
          vec3 p=coat.xyz;
          vec2 pelt=vec2(p.x+.63*p.z,p.y-.271*p.z);
          vec2 warp=texture2D(fluff,pelt*4.1).rg;
          float fuzz=texture2D(fluff,pelt*vec2(22.,6.)+warp*.19).r-.716;
          float edgeFuzz=.039*fuzz+.013*(warp.x-.68);
          float a=abs(p.x);
          float belly=0.,flush=0.;
          if(body<1.5)belly=smoothstep(.017,.081,p.z+edgeFuzz-.621*(p.y-.42)*(p.y-.42));
          else if(body<2.5){
            float eye=length(vec2((a-.14)/.193,(p.y-.011)/.242));
            float cheek=(1.-smoothstep(.89,1.031,eye+edgeFuzz*6.))*smoothstep(.03,.096,p.z);
            float lip=p.z-.151-pow(p.y+.131,2.)*8.;
            belly=max(cheek,smoothstep(.067,.151,lip+edgeFuzz));
            flush=.647*(1.-smoothstep(.41,1.087,length(vec2((a-.213)/.073,(p.y+.051)/.043))));
          }
          vec3 cream=mix(vec3(1.,.943,.856),vec3(.987,.269,.181),flush);
          diffuseColor.rgb=mix(diffuseColor.rgb,cream,belly)*(.943+fuzz*.341+.13*warp.g);
        }
      `).replace('#include <opaque_fragment>',`
        float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
        outgoingLight+=diffuseColor.rgb*vec3(.277,.19,.081);
        if(body>.5)outgoingLight+=rim*vec3(.091,.113,.149)+.023*diffuseColor.rgb;
        #include <opaque_fragment>`);
  };
  return m;
}
function torso(b,low){
  b.sheet(low?19:27,low?14:19,(u,v)=>{
    const a=u*TAU,h=(v-.5)*PI*.9997,r=cos(h);
    const c=coal.clone().lerp(slate,v);
    const p=V(r*.342*sin(a),.554+.457*sin(h),-.09+.44*r*cos(a));
    p.z+=.034*r*r*(1-v);
    return [p,c,1];
  },true);
  for(let j=-1;j<=1;j++){
    b.sheet(8,6,(u,v)=>{
      const a=u*TAU,w=.007+.069*sin(PI*v)**.63;
      return [V(w*cos(a)+j*.092*v,.304+v*v*.076+sin(a)*w*.61,-.327-.311*v),coal.clone().lerp(slate,abs(j)*.73),3];
    },true);
  }
}
function scarf(b,tint){
  for(let j=0;j<6;j++){
    const curve=t=>V(.282*cos(TAU*t),.814+j*.028,.281*sin(TAU*t)+.011);
    const color=j===2?pearl:tint;
    b.tube(curve,.033,color,color,6,21);
  }
  for(const k of [-1,1]){
    const point=(u,v)=>V(k*(.153+.214*v)+.141*(u-.5),.873+.067*sin(7*v)-.169*v+.091*u,
      -.174-(k===1?.739:.631)*v+.021*sin(PI*u));
    b.sheet(4,14,(u,v)=>[point(u,v),v>.751&&v<.924?pearl:tint,v*v]);
    for(let j=0;j<7;j++){
      const start=point(j/6,1);
      b.tube(v=>start.clone().add(V(.014*sin(PI*v),-.039*v,-.097*v)),.008,tint,pearl,4,2);
      // The strand shares the tail tip's wind weight at both ends.
      b.growth.fill(1,b.growth.length-15);
    }
  }
}
function boot(b){
  b.ellipse(V(0,.14,.019),V(.113,.081,.161),carrot,12,7);
  b.sheet(14,6,(u,v)=>{
    const theta=(u-.5)*1.108;
    const r=(.212+.039*cos(theta*11))*v;
    return [V(r*sin(theta),.161-.047*v-.026*sin(v*PI),.018+r*cos(theta)),carrot.clone().lerp(lemon,v*.73)];
  });
  for(let j=-1;j<=1;j++){
    b.tube(v=>V(.094*j*v,.149-.028*v,.067+.174*v-.019*abs(j)*v),v=>.037-.031*v,carrot,lemon,7,5);
  }
  // The centre of the lower edge of the blade touches the ice.
  b.tube(t=>V(0,.019+.127*t**7,-.11+.36*t),.019,silver,white,8,11);
  for(const z of [-.049,.089])b.tube(t=>V(0,.02+.116*t,z),.029,silver,rock,5,3);
  b.tube(t=>V(0,.061,-.101+.269*t),.024,rock,silver,5,3);
}
function face(b,eyes,low){
  b.sheet(low?20:29,low?15:21,(u,v)=>{
    const a=u*TAU,h=(v-.5)*PI*.9997,r=cos(h);
    const p=V(sin(a)*.341*r,.331*sin(h),cos(a)*.347*r);
    p.z+=.031*r*(sin(a)**2)*max(0,cos(a));
    return [p,coal.clone().lerp(slate,.673*v),2];
  },true);
  for(const k of [-1,1]){
    const pad=t=>V(k*.159,.002,t);
    eyes.ellipse(pad(-.007),V(.071,.081,.046),carrot,low?12:17,9);
    eyes.ellipse(pad(.006),V(.063,.071,.047),ink,low?12:17,9);
    eyes.ellipse(V(k*.154,-.022,.037),V(.044,.037,.017),C(0x345684),11,6);
    eyes.ellipse(V(k*.153,.004,.041),V(.043,.051,.021),ink,11,8);
    eyes.ellipse(V(k*.141,.026,.061),V(.016,.019,.011),white,9,5);
    eyes.ellipse(V(k*.171,-.016,.059),V(.007,.008,.006),creamEye,6,4);
    b.ellipse(V(k*.135,-.104,.311),V(.046,.057,.032),lemon,10,7);
  }
  const stripes=[0,.21,.281,.316,.474,.5,.617,.646,.791,.917,.978,1];
  const colors=[rock,slate,rock,lemon,lemon,carrot,lemon,carrot,carrot,carrot,carrot,carrot];
  const shell=(a,t)=>{
    const w=.151*max(0,1-t**1.71)**.711+.0006,h=sin(a);
    return V(w*cos(a),-.081-.074*t+.027*sin(PI*t)+w*1.117*h*(h>0?1:.741),.264+.269*t);
  };
  b.sheet(low?16:24,stripes.length-1,(u,v)=>{
    const i=Math.round(v*(stripes.length-1));
    return [shell(u*TAU,stripes[i]),colors[i]];
  },true,true);
  for(const k of [-1,1]){
    const line=v=>shell(k===1?-.046:PI+.046,.087+.902*v);
    b.tube(line,v=>.003+.004*sin(PI*v),ink,C(0xa33220),5,15);
  }
}
function wing(b,side){
  b.sheet(11,10,(u,t)=>{
    const a=u*TAU,w=.004+.151*sin(PI*t)**.68;
    return [V(side*(.041+.189*t+.671*w*sin(a)),-.463*t,w*cos(a)-.181*t),slate.clone().lerp(coal,t),3];
  },true);
  for(let j=0;j<6;j++){
    b.sheet(7,6,(u,v)=>{
      const a=u*TAU,w=.003+.042*sin(PI*v)**.571,l=.309-.014*j;
      const p=V(side*(.171+.094*v+.019*sin(PI*v)+w*.593*cos(a)),
        -.159-l*v-.057*(1-j/5),-.219+j*.048-.214*v+w*sin(a));
      return [p,slate.clone().lerp(coal,.161+.081*j+.31*v),3];
    },true);
  }
}
const creamEye=C(0xdffcff);

function yarn(state){
  const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.897});
  cloth.onBeforeCompile=shader=>{
    shader.uniforms.beat=state.clock;
    shader.vertexShader='uniform float beat;attribute float growth;varying vec2 stitch;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      stitch=uv;
      transformed.y+=growth*(.087*sin(beat*6.+growth*8.1)-.013);
      transformed.x+=growth*.057*sin(beat*3.7+growth*4.3);`);
    shader.fragmentShader='varying vec2 stitch;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      float strand=stitch.y*29.+.167*cos(stitch.x*6.283*3.);
      float detail=(1.-smoothstep(.16,.43,fwidth(strand)));
      float tooth=sin(6.283*strand);
      diffuseColor.rgb*=1.+detail*(tooth*.211+.057*sin(stitch.x*104.));
      diffuseColor.rgb+=.151*pow(max(0.,1.-abs(dot(normalize(vViewPosition),normalize(vNormal)))),3.)+diffuseColor.rgb*.113;`);
  };
  return cloth;
}
function tracing(group,tint,low){
  // Sample the actual skate marks at a fixed rate in seconds. The
  // line length stays the same on a phone, desktop and both XR eyes.
  const b=new Bed(),n=low?41:73,duration=1.87;
  const line=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.71,depthWrite:false});
  b.sheet(1,n,(u,v)=>[V(u,0,v),tint.clone().lerp(pearl,.23).multiplyScalar(.48+.51*v)]);
  const trail=b.build(group,'Silver tracery',line);trail.frustumCulled=false;
  const p=trail.geometry.attributes.position;p.setUsage(T.DynamicDrawUsage);
  const center=Array.from({length:n+1},()=>V()),lastPos=V(),dir=V();
  let last=-10,tail=0;
  return (t,pos,power)=>{
    const dt=t-last;
    if(dt>.16||dt<0){
      for(const m of center)m.copy(pos);
      tail=t;
    }
    if(dt>0)while(tail+duration/n<=t){
      tail+=duration/n;
      const q=center.shift();q.copy(lastPos).lerp(pos,(tail-last)/dt);center.push(q);
    }
    last=t;lastPos.copy(pos);
    trail.visible=power>.085;
    if(!trail.visible)return;
    for(let k=0;k<=n;k++){
      const here=k===n?pos:center[k];
      dir.copy(k<n?center[k+1]:pos).sub(center[max(0,k-1)]).normalize();
      const w=.079*k/n;
      p.setXYZ(2*k,here.x+w*dir.z,ice+.016,here.z-w*dir.x);
      p.setXYZ(2*k+1,here.x-w*dir.z,ice+.016,here.z+w*dir.x);
    }
    p.needsUpdate=true;line.opacity=.79*power;
  };
}
function skater(group,art,i,mat,cloth){
  const figure=new T.Group();group.add(figure);figure.name='Skating puffin '+(i+1);
  const upper=new T.Group();figure.add(upper);
  const tint=i?aqua:peony,scale=i?1.116:1.21;
  const body=new Bed(),mask=new Bed(),eyes=new Bed(),knot=new Bed(),foot=new Bed();
  torso(body,art.low);face(mask,eyes,art.low);scarf(knot,tint);boot(foot);
  body.build(upper,'Silvery belly',mat);knot.build(upper,'Knitted scarf',cloth);
  const head=mask.build(upper,'Puffin',mat);
  head.position.set(0,1.14,.044);
  const eye=eyes.build(head,'Puffin eyelids',mat);
  eye.position.set(0,.051,.31);
  const steel=new T.MeshStandardMaterial({vertexColors:true,metalness:.171,roughness:.271,side:T.DoubleSide});
  const shoes=foot.geometry();
  const feet=[-1,1].map(side=>{
    const m=new T.Mesh(shoes,steel);figure.add(m);
    m.name='Silver skates';m.position.x=.139*side;
    return m;
  });
  const wings=[-1,1].map(side=>{
    const b=new Bed();wing(b,side);
    const m=b.build(upper,'Puffin wing',mat);
    m.position.set(.226*side,.774,-.029);return m;
  });
  figure.scale.setScalar(scale);
  const ink=tracing(group,tint,art.low),center=V();
  let tap=-31,last=-31,yaw=0;
  function tick(t,pose){
    const {pos,side,reach,bow,crouch}=pose;
    const lift=s(t-tap,0,1.37),twirl=TAU*lift,jump=.569*sin(lift*PI);
    figure.position.copy(pos);figure.position.y+=pose.lift+jump;
    const wanted=pose.yaw+twirl,delta=wanted-yaw,dt=t-last;
    // Avoid a heading snap if the dance is interrupted in a spin.
    if(dt<0||dt>.19)yaw=wanted;
    else yaw+=T.MathUtils.clamp(atan2(sin(delta),cos(delta)),-9.41*dt,9.41*dt);
    last=t;figure.rotation.y=yaw;
    const tilt=.039*sin(3*t+i)+.234*bow+.146*crouch;
    upper.rotation.set(tilt,0,pose.lean+.037*sin(t*3));
    upper.position.set(.053*side*reach,.006*sin(t*4+i)-.059*crouch-.016*bow,-.021);
    upper.scale.y=1-.079*crouch;
    head.rotation.set(.096*cos(t*2.4+i)+.386*bow,.174*sin(t*1.09+i)-.082*side*pose.blend,.117*sin(t+i));
    const blink=(t+.59+1.81*i)%(4.071-.221*i);
    eye.scale.y=1-.927*s(blink,0,.079)*(1-s(blink,.11,.237));
    for(let j=0;j<2;j++){
      const k=2*j-1,feetUp=k===side?0:reach;
      feet[j].position.set(.139*k,.061*feetUp,-.159*feetUp);
      feet[j].rotation.x=.311*feetUp;
      wings[j].rotation.z=k*(.311+pose.wing+.263*sin(t*4.6+i)+.331*jump);
    }
    center.copy(figure.position);center.y+=.931;
    ink(t,pos,pose.ink);
    pos.y=figure.position.y;
  }
  return {tick,center,tap(t){if(t-tap>1.37)tap=t}};
}

export function skating(parent,art,state){
  const group=new T.Group();group.name='Silver Skate Pond';parent.add(group);
  const positions=[V(),V()];
  pond(group,art,state,positions);
  const mat=down(art.grass),cloth=yarn(state);
  const pair=positions.map((_,i)=>skater(group,art,i,mat,cloth));
  const routine=dance(group,art,positions);
  function tick(t,eye){
    group.visible=(eye.x+44)**2+(eye.z+36)**2<(art.low?37:57)**2;
    if(!group.visible)return;
    const poses=routine.frame(t,state.pulses[2].value);
    for(let i=0;i<2;i++)pair[i].tick(t,poses[i]);
  }
  function touch(ray,t){
    if(!group.visible)return;
    const gem=routine.touch(ray,t);
    if(gem)return gem;
    for(const q of pair){
      if(ray.ray.origin.distanceTo(q.center)>17||ray.ray.distanceSqToPoint(q.center)>.913**2)continue;
      q.tap(t);
      return {at:q.center.clone(),hz:740,notes:[1,1.25,1.5,2],text:'A puffin spins all the way around!'};
    }
  }
  return {tick,touch,gamePlay:routine.gamePlay};
}

// A spillway, sheets of white water and a ring of mist at the foot of
// each drop. The stream follows a curved lip before accelerating towards
// the lake. The visitor sees water from the side as well as from above.
import * as T from 'three';
import {V,half,tau,sea,gold,pearl,teal} from './waterfall-stone.js?v=falls48';
import {dice} from './gardens.js?v=rooted57';
import {halo} from '../cretaceous/field.js';
const {sin,cos,pow,abs,PI}=Math;

function flow(clock,night){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock,night},
    vertexShader:`
    varying vec2 along;
    varying vec3 pos;
    uniform float clock;
    void main(){
      vec3 p=position;
      float a=uv.y*31.-clock*4.07+cos(uv.x*24.);
      p.x+=.081*cos(a)*uv.y;
      p.y+=.017*sin(uv.x*14.+a*1.53);
      p.z+=.174*sin(uv.x*28.+a)*uv.y;
      vec4 w=modelMatrix*vec4(p,1.);
      along=uv;pos=w.xyz;
      gl_Position=projectionMatrix*viewMatrix*w;
    }`,
    fragmentShader:`
      varying vec2 along;varying vec3 pos;uniform float clock,night;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
      }
      float foam(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      void main(){
        float t=clock+pos.x*.18;
        float v=along.y;
        float fall=smoothstep(.045,.2,v);
        float ripple=foam(vec2(along.x*10.,v*19.-t*1.49));
        vec2 xy=vec2(along.x+.011*ripple+sin(v*5.+t)*.003,v-t*.232);
        float strands=foam(xy*vec2(58.,9.));
        float drop=foam(xy*vec2(18.,6.));
        float fine=foam(xy*vec2(177.,17.));
        float core=drop*.41+strands*.36+fine*.23;
        float mist=smoothstep(.69,.96,v)+.32*smoothstep(.39,.81,v);
        float edge=pow(abs(along.x*2.-1.),7.);
        float white=smoothstep(.29,.76,core+.22*edge+.23*mist);
        float sun=smoothstep(.67,.88,.5*ripple+.5*fine);
        vec3 air=mix(vec3(.033,.299,.394),vec3(.54,.885,.945),core);
        vec3 pool=mix(vec3(.004,.225,.283),vec3(.157,.77,.86),ripple*.7+strands*.2);
        vec3 color=mix(pool,air,fall);
        color=mix(color,vec3(1.,.989,.928),white*(.29+fall*.7));
        color+=vec3(.59,.81,1.)*sun*(1.32-fall)*.74;
        color*=mix(vec3(1.),vec3(.165,.352,.664),night);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`});
}
// A mist bow seen only from the deck, away from the route across
// the middle of the bridge. Its translucent outer and secondary arcs
// appear one colour at a time.
function rainbow(root){
  const pass={value:-1},g=new T.PlaneGeometry(1,1,84,3),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){
    const a=PI*(.03+.94*uv.getX(i)),r=6.69+1.47*uv.getY(i);
    p.setXYZ(i,r*cos(a),r*sin(a),.28*sin(a));
  }
  g.computeBoundingSphere();
  const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{pass},
    vertexShader:`varying vec2 arc;void main(){arc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 arc;uniform float pass;
      void main(){
        float u=arc.y;
        vec3 color=.51+.49*cos(6.283*(.861*(1.-u)+vec3(0.,-.331,-.665)));
        float alpha=sin(arc.x*3.142)*smoothstep(0.,.14,min(u,1.-u));
        alpha*=smoothstep(-.198,.06,pass-arc.x)*(1.-smoothstep(5.5,6.38,pass));
        gl_FragColor=vec4(color,.61*alpha);
        #include <colorspace_fragment>
      }`});
  const o=new T.Mesh(g,m);o.visible=false;
  o.position.set(-11.82,-4.63,17.48);o.rotation.y=-2.522;
  root.add(o);
  let start=-51;
  return {show:t=>start=t,tick:t=>{pass.value=(t-start)*.61;o.visible=pass.value>=0&&pass.value<6.4}};
}

export function cascades(root,atelier){
  const {low,make,finish}=atelier;
  const clock={value:0},night={value:0},water=flow(clock,night),b=make();
  const bow=rainbow(root);
  const random=dice(6138),ribbons=[],puffs=[];
  const haze=halo([[0,.91],[.37,.52],[.65,.14],[1,0]]);
  const sequence=[[.013,3.79],[.014,4.61],[.017,5.7],[.027,6.9],[.016,7.37],[-.098,7.83],[-.42,8.25],[-1.19,8.67],[-3.98,9.45],[-11.05,10.52],[-23.57,11.31],[-41.27,12.96]];
  for(const s of [-1,1]){
    const X=13.2*s;
    // Rounded edges and gold inlaid channels stop at the waterfall lip.
    b.block('enamel',sea,X,-.031,5.43,8.09,.055,3.24);
    for(const dir of [-1,1]){
      b.block('stone',pearl,X+dir*4.07,.192,5.42,.35,.426,3.175);
      b.block('gilt',gold,X+dir*4.07,.407,5.42,.392,.076,3.21);
    }
    b.block('stone',pearl,X,.178,3.91,8.48,.44,.365);
    b.block('gilt',gold,X,.411,3.91,8.5,.082,.386);
    for(let i=0;i<4;i++){
      const width=i===0?8.126:random(1.23,2.67),x=i===0?X:X+random(-3.06,3.06);
      const g=new T.PlaneGeometry(1,1,low?17:33,sequence.length-1);
      const {position,uv}=g.attributes;
      for(let k=0;k<position.count;k++){
        const a=uv.getX(k),n=1-uv.getY(k),j=Math.round(n*(sequence.length-1));
        const [y,z]=sequence[j];
        const v=j<5?.012*j:.073+.93*Math.sqrt(abs(y)/41);
        const lip=i===0?0:Math.max(0,v-.039)*.77*i;
        const spread=1+.27*v+.07*v*sin(n*27.071+i);
        const q=y-(i>0&&j<5?.17:0)+v*random(-.14,.14);
        position.setXYZ(k,x+(a-.5)*width*spread,q,z+lip+v*(.37*cos(12*a)+.08*sin(31*a)));
        uv.setXY(k,a,v);
      }
      g.computeBoundingSphere();
      const mesh=new T.Mesh(g,water);root.add(mesh);
      ribbons.push([X,mesh,i]);
    }
    for(let i=0;i<(low?18:39);i++){
      const foot=i%3!==1;
      const p=new T.Sprite(new T.SpriteMaterial({map:haze,color:0xf0fbff,
        transparent:true,opacity:.36,depthWrite:false}));
      const scale=foot?random(6,15):random(1.27,3.74);
      p.scale.set(scale,scale*.93,1);root.add(p);
      puffs.push({p,x:X+random(-5.15,5.15),y:foot?random(-41,-34.2):random(-7.65,-1.4),
                  z:foot?random(10,16):random(8.4,9.8),seed:random(0,6),k:foot?.31:.22});
    }
  }
  finish(root,b,'Golden spillways');
  return {bow,tick(t,eye,view,moon){
    clock.value=t;night.value=moon;bow.tick(t);
    for(const [x,m,i] of ribbons)m.visible=!i||Math.hypot(x-eye.x,8-eye.z)<(low?39:96);
    for(const {p,x,y,z,seed,k} of puffs){
      const a=t*.53+seed;
      p.position.set(x+sin(a)*1.37,y+.93*sin(a*1.19),z+1.47*cos(a));
      p.material.opacity=k*(.73+.25*sin(seed+a))*(1.-.522*moon);
    }
  }};
}

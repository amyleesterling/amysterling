import * as T from 'three';
import {V,group,add,shadow,halo} from '../cretaceous/field.js';
import {Inlay,pearl,gold,champagne,teal} from './ornaments.js?v=opal5';
import {easel,height} from './cloudberry-plan.js?v=canter14';
import {lerp,s} from './upland-plan.js?v=swan13';
const {sin,cos,PI,min,max,hypot,floor}=Math;
const width=3.06,h=1.81,y=1.98;
const swatch=[0xf51e5b,0xff6531,0xffbc15,0x52b339,0x18cabb,0x274bd2,0x9536ac];
const pigment=`
    float hashPaint(vec2 p){
       vec3 j=fract(p.xyx*vec3(.102,.117,.097));
       j+=dot(j,j.yxz+33.33);
       return fract((j.x+j.y)*j.z);
    }
    vec4 sketch(vec2 uv){
      // The underdrawing and wet gouache sample the same mountains
      // and waterfalls the visitor is standing above.
      float row=hashPaint(floor(uv*vec2(97.,306.)));
      float grain=hashPaint(floor(uv*vec2(1033.,752.)));
      vec2 da=vec2(.0037,.0022);
      vec2 p=vec2(.256,.044)+uv*vec2(.588,.958)+(row-.5)*da;
      vec3 view=texture2D(map,p).rgb;
      vec3 edge=abs(view-texture2D(map,p+da).rgb)+abs(view-texture2D(map,p-da).rgb);
      float value=dot(view,vec3(.299,.56,.141));
      float pencil=dot(edge,vec3(.26,.58,.16))*(.89+.69*grain);
      vec3 paper=mix(vec3(.98,.83,.64),vec3(.265,.129,.087),min(.97,pencil*2.+.17*(1.-value)));
      // Warm reflected sunlight on the lake below a rose sky.
      float lake=1.-smoothstep(.216,.344,uv.y);
      vec2 pos=(uv-vec2(.248,.812))*vec2(1.69,1.);
      float sun=length(pos);
      float shaft=1.-smoothstep(.02,.24,abs(pos.x+.041*row-.021));
      float dawn=smoothstep(.41,.75,uv.y);
      vec3 wet=pow(view,vec3(.71,1.04,1.14))*vec3(.848,.81,.7);
      wet=mix(wet,vec3(.825,.322,.194)*(value+.57),.35*dawn);
      wet+=dawn*vec3(.972,.448,.072)*exp(-sun*5.);
      wet+=vec3(.958,.782,.129)*shaft*lake*(.32+.55*grain);
      wet+=vec3(.917,.556,.234)*(1.-smoothstep(.05,.061,sun));
      wet=mix(wet,vec3(.176,.04,.13),.19*min(pencil,1.));
      // Each alternating pass follows the real tip of the brush.
      float strip=(1.-uv.y)*10.-.101*cos(5.37*uv.x)+.071*(grain-.5);
      float line=clamp(floor(strip),0.,9.);
      float time=acos(clamp(1.-2.*uv.x,-1.,1.))*.31830989;
      float stroke=line+mix(time,1.-time,mod(line,2.))+.021*(row-.5)+.037*(grain-.5);
      float ink=smoothstep(-.029,.021,uPaint-stroke);
      float glow=exp(-abs(stroke-uPaint)*21.)*.231;
      return vec4(mix(paper,wet,ink)*(.958+.076*grain)+vec3(1.,.821,.21)*glow,1.);
    }
`;
function clampRow(t,i){
 const across=t-i;
 if(across<.127&&i>0)return i-.5+.5*s(across,0,.127);
 if(across>.873&&i<9)return i+.5*s(across,.873,1);
 return i;
}
function station(root,low){
 const b=new Inlay(low);
 for(const side of [-1,1]){
   const tilt=.254*side;
   b.block('wood',0x924527,.698*side,1.551,-.181,.174,3.333,.154,[0,0,tilt]);
   b.bead('gilt',champagne,.912*side,.782,.023,.046);
   b.block('gilt',gold,1.071*side,.142,-.181,.184,.069,.181,[0,0,tilt]);
 }
 b.block('wood',0x853625,0,1.683,-.711,.144,3.498,.154,[.331,0,0]);
 b.block('wood',0xcc7946,0,3.027,-.19,1.326,.116,.224);
 b.block('wood',0x993829,0,.898,-.074,2.904,.096,.311);
 b.block('wood',0xc37a4e,0,.903,.212,3.721,.084,.54);
 b.block('gilt',gold,0,.901,.49,3.79,.053,.033);
 b.block('stone',pearl,0,y,-.076,width+.114,h+.11,.102);
 for(const k of [-1,1]){
   b.block('gilt',gold,0,y+k*(h*.5+.033),-.003,width+.154,.065,.069);
   b.block('gilt',gold,(width*.5+.026)*k,y,-.003,.063,h+.109,.063);
   b.bead('gilt',gold,k*(width*.5+.023),y+h*.5+.019,.026,.068);
 }
 b.bead('wood',0x983d32,0,3.184,-.13,.205,.207,.083);
 b.bead('gilt',champagne,0,3.208,-.049,.153,.158,.063);
 b.gem(teal,0,3.229,.024,.078,.104);
 for(const [i,c]of swatch.entries()){
   const x=(i-3)*.394;
   b.turn('nacre',pearl,x,.945,.306,[[.083,0],[.119,.053],[.109,.152],[.082,.189],[.118,.21],[.093,.224],[.092,.181],[0,.179]],20);
   b.turn('enamel',c,x,.945,.306,[[.12,.042],[.126,.064],[.116,.113],[.119,.135]],20);
   b.ring('gilt',gold,x,1.143,.306,.105,.014,[PI/2,0,0]);
   b.bead('enamel',c,x,1.154,.306,.097,.021,.097);
 }
 b.finish(root);
 shadow(root,0,.021,-.33,3.26,1.997,.51);
}
function paintbrush(root,low){
 const b=new Inlay(low);
 b.turn('wood',0xc73c52,0,0,0,[[0,0],[.038,.035],[.081,.163],[.064,.287],[.036,.307],[0,.318]],20);
 for(let i=0;i<17;i++){
   const a=i*2.4;
   b.rod('silk',i%3===0?0xf7b048:0xd8641c,V(.021*sin(a),.015,.012*cos(a)),V(.064*sin(a),.258,.064*cos(a)),.011,.015,5);
 }
 b.turn('gilt',champagne,0,0,0,[[0,.257],[.077,.251],[.081,.288],[.07,.398],[.064,.492],[.052,.53],[0,.533]],20);
 b.turn('panel',0x15408e,0,0,0,[[.047,.492],[.056,.588],[.068,.613],[.048,.637],[.033,1.001],[.013,1.045],[.004,1.081]],18);
 for(const n of [.281,.441,.672,.973])b.ring('gilt',gold,0,n,0,.083-.049*n,.009,[PI/2,0,0]);
 b.gem(0xe8477d,0,1.112,0,.057,.097);
 return b.finish(root);
}
function glints(root,low){
 const b=new Inlay(true),n=low?12:21;
 for(let j=0;j<n;j++){
   const r=.047+.016*sin(14*j),a=j*2.4;
   const x=.246*sin(a),y=.22*cos(a),z=.094*sin(6*a);
   b.bead('light',pearl,x,y,z,r,.006,.006,null,7);
   b.bead('light',pearl,x,y,z,.007,r*1.19,.006,null,7);
 }
 return b.finish(root,false);
}

export function paintersPeak(parent,low,sky){
 const [x,z]=easel,base=group(parent,x,height(x,z),z);
 base.rotation.y=Math.atan2(45-x,-28-z);
 station(base,low);
 const brush=paintbrush(base,low),stars=glints(base,low);
 const uPaint={value:-1};
 const paint=new T.MeshBasicMaterial({map:sky});
 paint.onBeforeCompile=shader=>{
   shader.uniforms.uPaint=uPaint;
   shader.fragmentShader=shader.fragmentShader.replace('void main() {','uniform float uPaint;\n'+pigment+'\nvoid main() {')
     .replace('#include <map_fragment>','diffuseColor=sketch(vMapUv);');
 };
 paint.customProgramCacheKey=()=>'sunrise';
 const painting=add(base,new T.PlaneGeometry(width,h),paint,false,false);
 painting.position.set(0,y,.004);
 const dawn=new T.Sprite(new T.SpriteMaterial({color:0xffc46a,depthWrite:false,blending:T.AdditiveBlending,transparent:true,
   map:halo([[0,1],[.11,.96],[.113,.54],[.233,.261],[.58,.052],[1,0]]),fog:false}));
 dawn.position.set(-9,9.31,-25);dawn.scale.set(24,24,24);
 base.add(dawn);
 let start;
 function play(t){
   if(start===undefined||t-start>10.98)start=t;
   return {at:V(x,height(x,z)+y,z),hz:329.63,notes:[1,1.26,1.5,2,2.25,2.5,3]};
 }
 return {play,touch(ray,t){
   if(!base.visible)return;
   if(ray.intersectObject(base,true).some(hit=>hit.distance<12))return play(t);
 },tick(t,eye){
   base.visible=hypot(eye.x-x,eye.z-z)<(low?38:54);if(!base.visible)return;
   const age=start===undefined?-4:t-start;
   const cursor=min(9.9999,max(0,age-.927)),line=floor(cursor),u=.5-.5*cos(cursor*PI);
   const reach=s(age,.037,.921)-s(age,10.943,11.65);
   const returnToJar=sin(PI*reach);
   const row=clampRow(cursor,line);
   const atY=y+h*(.5-(row+.5+.101*cos(5.37*u))/10);
   brush.position.set(lerp(1.621,width*(u-.5),reach),lerp(.973,atY,reach)+.371*returnToJar,lerp(.31,.036,reach)+.456*returnToJar);
   brush.rotation.set(.147+.918*reach,-.13*reach,.36-(1.441-.25*sin(cursor*PI))*reach,'ZYX');
   stars.visible=reach>.731;
   stars.position.copy(brush.position);stars.rotation.z=t*1.922;
   stars.scale.setScalar(reach*(.59+.285*cos(17*t)));
   dawn.visible=age>1&&age<18;
   if(dawn.visible)dawn.material.opacity=s(age,1,3)*(1-s(age,13,18))*.913;
   uPaint.value=age-.927;
 }};
}

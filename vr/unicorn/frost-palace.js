// A vaulted, four-way hall. Its transept matches the path across the
// court, and the nave continues between the towers to the ridge trail.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {Inlay} from './ornaments.js?v=opal5';
import {V,C,PI,TAU,abs,sin,cos,max,min,lerp} from './frost-plan.js?v=rooted57';
import {iceMaterial,crystal,snowflake,blue,frozen,snow,deep,teal} from './frost-ice.js?v=rooted57';

const lavender=C(0x766fcf),iris=C(0xa8acff),brass=0xffcd86,silver=0xc5e2ff;
const radial=(x,y,z,r,a)=>V(x+r*sin(a),y,z+r*cos(a));
function profile(b,x,z,n,rows){
  b.sheet(n,rows.length-1,(u,v)=>{
    const [y,r,c]=rows[Math.round(v*(rows.length-1))],a=TAU*u;
    return [radial(x,y,z,r,a),c.clone().multiplyScalar(.846+.139*sin(a*3))];
  },true);
}
function arch(curve,radius,b,trim,detail){
  b.tube(curve,t=>radius*(1+.241*cos(t*PI*2)),frozen,teal,8,detail);
  trim.strand('gilt',brass,radius*.109,t=>curve(t).add(V(0,-radius*.961,radius*.119)),detail,5);
}
function tower(b,trim,x,z,h,low){
  profile(b,x,z,12,[
    [-.64,3.13,deep],[.47,3.13,blue],[.621,3.17,snow],[.831,2.72,frozen],
    [h*.59,2.36,blue],[h*.623,2.5,teal],[h*.641,2.493,snow],[h*.664,2.211,blue],
    [h-.62,2.171,iris],[h-.26,2.78,frozen],[h,2.81,snow],[h+.191,2.51,snow]
  ]);
  for(let j=0;j<12;j++){
    const a=TAU*j/12,p=radial(x,0,z,2.51,a);
    const base=radial(x,.71,z,2.681,a),top=radial(x,h-.176,z,2.181,a);
    b.tube(t=>base.clone().lerp(top,t),t=>.247-.103*t,deep,frozen,6,5);
    crystal(b,V(p.x,h-.16,p.z),.34,j%2?1.3:2.051,blue,snow,6,.023);
    if(j%2)continue;
    const w=radial(x,h*.43,z,2.542,a+PI/12);
    trim.bead('light',0xffc978,w.x,w.y,w.z,.341,1.374,.177,[0,a+PI/12,0],8);
    const o=radial(x,h*.827,z,2.243,a+PI/12);
    trim.bead('light',0x88fff2,o.x,o.y,o.z,.281,1.07,.126,[0,a+PI/12,0],8);
  }
  // Pleated roof, with gilding at the ridges and a luminous finial.
  const roof=(u,v)=>{
    const a=u*TAU,taper=1-v;
    const r=2.479*taper**1.351+.414*sin(PI*v)*taper+.117*taper*cos(12*a);
    return radial(x,h+.091+v*(h*.431),z,r,a);
  };
  b.sheet(24,10,(u,v)=>[roof(u,v),lavender.clone().lerp(frozen,v).multiplyScalar(.74+.216*cos(12*TAU*u))],true);
  for(let j=0;j<6;j++)trim.strand('gilt',brass,.042,t=>roof(j/6,t),10,5);
  const point=roof(0,1);
  trim.bead('light',0xffce6b,point.x,point.y,point.z,.271,.39,.271,null,8);
  trim.rod('gilt',brass,point,point.clone().add(V(0,1.317,0)),.144,.007);
}
function vault(group,low,art,state){
  const ice=new Bed(),trim=new Inlay(low);
  const columns=[-12,-6,0,6,12];
  const archPoint=(a,z,k=0)=>V((7.16+k)*cos(PI*a),6.41+(6.527+k)*sin(PI*a)**.784,z);
  for(const side of [-1,1]){
    for(const z of columns){
      const x=side*7.16;
      profile(ice,x,z,10,[
        [-.139,1.113,deep],[.317,1.161,blue],[.461,1.18,teal],[.72,.874,snow],[.811,.73,lavender],
        [1.217,.66,frozen],[5.612,.537,blue],[5.86,.69,frozen],[6.068,.844,teal],[6.43,1.031,snow],[6.671,.93,frozen]
      ]);
      for(let j=0;j<5;j++){
        const a=TAU*j/5;
        const start=radial(x,.73,z,.686,a),end=radial(x,6.14,z,.614,a);
        ice.tube(t=>start.clone().lerp(end,t),t=>.091+.076*t**3,frozen,snow,6,4);
      }
      for(const [y,r] of [[.684,.863],[5.769,.697],[6.46,1.048]]){
        trim.ring('gilt',brass,x,y,z,r,.063,[PI*.5,0,0],undefined,low?10:18);
      }
      crystal(ice,V(x,6.411,z),.791,abs(z)===12?4.47:3.11,blue,teal,8,side*.319);
      if(abs(z)===12)for(const k of [-1,1]){
        crystal(ice,V(x+.37*k,6.569,z+.271),.42,2.53,frozen,snow,6,k*.46);
      }
    }
    for(let j=0;j<4;j++){
      const curve=t=>V(side*7.16,6.348+2.91*sin(PI*t),-9+j*6+3*cos(PI*t));
      arch(curve,.317,ice,trim,low?11:18);
    }
    for(const z of [-11,11])tower(ice,trim,13.36*side,z,z>0?11.94:15.61,low);
    // The turret walk is high enough to pass beneath, on all sides.
    for(const z of [-11,11]){
      const bridge=t=>V(side*(7.16+6.21*t),7.71+1.29*sin(PI*t),z);
      arch(bridge,.59,ice,trim,14);
      for(let j=0;j<6;j++){
        const p=bridge(j/6);
        crystal(ice,p,.351,1.714+.41*sin(j),frozen,snow,6);
      }
    }
  }
  for(const z of columns){
    arch(t=>archPoint(t,z),.429,ice,trim,low?17:27);
    if(abs(z)===12){
      const sign=Math.sign(z);
      arch(t=>archPoint(t,z,1.037),.133,ice,trim,27);
      for(let j=0;j<21;j++){
        const n=21;
        const p=archPoint(j/n,z),q=archPoint((j+1)/n,z),ridge=archPoint((j+.5)/n,z,1.03);
        trim.rod('gilt',silver,p,ridge,.064);trim.rod('gilt',silver,q,ridge,.064);
      }
      const crest=archPoint(.5,z).add(V(0,1.376,.297*sign));
      crystal(ice,crest,.91,4.91,lavender,teal,7);
      for(const d of [-1,1]){
        crystal(ice,crest.clone().add(V(.81*d,-.56,0)),.694,3.418,blue,snow,7,d*.691);
        crystal(ice,crest.clone().add(V(1.68*d,-.731,0)),.46,2.371,frozen,iris,6,d*.83);
      }
    }
  }
  // Interlocking groins between the five transverse arches.
  for(let j=0;j<4;j++)for(const sign of [-1,1]){
    const from=-12+6*j;
    const curve=t=>archPoint(t,from+3+3*sign*(2*t-1),-.17);
    ice.tube(curve,.17,blue,frozen,6,18);
  }
  const roof=new Bed();
  roof.sheet(32,27,(u,v)=>{
    const p=archPoint(u,24*v-12,.411+.209*sin(v*PI*8));
    return [p,frozen.clone().lerp(iris,.37+.371*sin(PI*u*4))];
  });
  const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.27,side:T.DoubleSide,
    transparent:true,opacity:.541,depthWrite:false,emissive:0x193762});
  glass.forceSinglePass=true;
  roof.build(group,'Vault canopy',glass);
  ice.build(group,'Frostglass spires',iceMaterial(art,state,state.pulses[1]));
  const ribs=trim.finish(group,false);ribs.name='Gilded tracery';
}

function mosaic(group,state){
  const mat=new T.ShaderMaterial({
    uniforms:{clock:state.clock,power:state.pulses[1],night:state.night},
    vertexShader:`varying vec2 point;
    void main(){
      point=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 point;uniform float clock,power,night;
    void main(){
      vec2 p=point;
      float r=length(p);
      float a=atan(p.x,p.y);
      float wide=max(abs(p.x)*.143,abs(p.y)*.078);
      float edge=1.-smoothstep(.86,.99,wide);
      float facet=.28+.16*cos(a*6.+r*.37)+.17*sin(p.x*.67+p.y*1.28);
      vec3 hue=mix(vec3(.054,.133,.287),vec3(.174,.733,.767),facet);
      vec2 tile=vec2(p.x+p.y,p.x-p.y)*.37;
      vec2 mortar=smoothstep(vec2(.476),vec2(.498),abs(fract(tile)-.5));
      hue+=vec3(.113,.267,.41)*max(mortar.x,mortar.y);
      float petal=abs(r-3.34*(.75+.246*cos(6.*a)));
      float wave=sin(r*2.76-clock*3.18);
      float arc=min(abs(r-4.23),min(abs(r-4.39),petal));
      float glint=1.-smoothstep(.011,.074,arc);
      hue=mix(hue,vec3(.946,.77,.46),glint);
      hue+=power*(.11+.11*wave)*vec3(.21,.841,1.);
      hue=mix(vec3(.51,.617,.881),hue,edge);
      gl_FragColor=vec4(hue*(1.-night*.33),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const m=new T.Mesh(new T.PlaneGeometry(14.33,25.66),mat);
  m.name='Star mosaic';m.rotation.x=-PI*.5;m.position.y=.019;group.add(m);
}

export function palace(parent,art,state){
  const group=new T.Group();group.name='Frostglass Palace';group.position.set(48,2.717,-54);parent.add(group);
  vault(group,art.low,art,state);mosaic(group,state);
  const crystalMat=new T.MeshStandardMaterial({vertexColors:true,emissive:0x3fcef8,emissiveIntensity:.521,
    metalness:.163,roughness:.117,side:T.DoubleSide});
  const pendant=new T.Mesh(snowflake(2.17),crystalMat);pendant.name='Winter crown';
  group.add(pendant);
  const face=new T.Mesh(snowflake(1.16),crystalMat);face.position.set(0,12.37,12.691);group.add(face);
  const trim=new Inlay(art.low);
  for(let j=0;j<3;j++)trim.ring('gilt',j===0?brass:silver,0,0,0,2.613+.13*j,.059,[0,.41*j,0],undefined,48);
  const gyre=trim.finish(group,false);gyre.name='Celestial rings';
  const guard=new Inlay(art.low);
  for(const z of [-9,-3,3,9]){
    for(const sign of [-1,1]){
      guard.rod('gilt',brass,V(6.933*sign,8.991,z),V(6.933*sign,5.174,z),.029);
      guard.bead('light',0x72ffd9,6.933*sign,4.817,z,.23,.617,.23);
      guard.ring('gilt',brass,6.933*sign,4.817,z,.494,.047,[0,PI*.5,0]);
    }
  }
  guard.finish(group,false);
  return function tick(t,eye){
    group.visible=eye.distanceToSquared(group.position)<(art.low?61:88)**2;
    if(!group.visible)return;
    const glow=state.pulses[1].value;
    pendant.position.y=6.297+.41*sin(t*.891)+1.432*glow;
    gyre.position.copy(pendant.position);
    pendant.rotation.set(.147*sin(t*.71),.43*cos(t*.51),t*.221+glow*1.11);
    gyre.rotation.set(.287*cos(t*.491),t*.247,.11*sin(t));
    face.rotation.z=.13*sin(t*.812);
    crystalMat.emissiveIntensity=.53+glow*(1.34+.371*sin(t*3.16));
  };
}

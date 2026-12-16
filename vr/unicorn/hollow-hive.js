import * as T from 'three';
import {V,C,PI,TAU,sin,cos,sqrt,max,min,abs,sequence} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';

const wheat=C(0xf2ac4a),russet=C(0x9f4711),butter=C(0xffda71),cream=C(0xffefbd);
const arc=(a,h,r)=>V(r*sin(a),h,r*cos(a));
function profile(h){return 8.52+.37*sin(.414*h)-7.41*(max(h,0)/14.31)**3.46}
function door(h){return Math.asin(2.56/profile(h))*sqrt(1-min(1,max(0,(h-2.71)/2.71)**2))}

function wicker(low){
  const b=new Bed();
  // Single continuous coursed skep. A pair of vaulted walkways cut
  // through both sides, open to the sky on the hill beyond the hive.
  const n=low?28:48;
  for(const side of [0,PI]){
    const shell=(u,h,w=0)=>{
      const cut=h<5.42?door(h):0,angle=side+cut+(PI-cut-cut)*u;
      const bulge=.19*cos(TAU*h)+.017*sin(angle*92+TAU*h);
      return arc(angle,h,profile(h)+bulge+w);
    };
    b.sheet(n,low?81:129,(u,v)=>{
      const h=v*14.59-.28;
      const shade=.52+.19*cos(TAU*h)+.21*v+.089*cos(52*u*PI+3*h);
      return [shell(u,h),wheat.clone().lerp(butter,v*.49).multiplyScalar(shade*.72),0,16*u,h];
    });
    for(let i=0;i<14;i++){
      const h=i+.488;
      b.tube(t=>shell(t,h,.127),.091,russet,wheat,5,n);
      if(i>5||low)continue;
      for(const dir of [-1,1]){
        b.tube(t=>shell(t,h+.043*sin(t*PI*36)*dir,.228+.041*cos(t*PI*36)*dir),
          .053,butter,wheat,4,78);
      }
    }
    for(const v of [0,1]){
      const stile=t=>{
        const y=t<.38?-.18+2.89*t/.38:2.71+2.71*sin(.5*PI*(t-.38)/.62);
        const a=side+(v?PI-door(y):door(y));
        return arc(a,y,profile(y));
      };
      b.tube(stile,t=>.312+.026*sin(t*PI*19),wheat,butter,12,37);
      b.tube(t=>stile(t).add(V(0,0,(side?-1:1)*.242)),.091,russet,butter,7,31);
    }
  }
  for(const h of [13.91,14.22]){
    b.tube(t=>arc(t*TAU,h,profile(h)),.31,wheat,butter,9,56);
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    const prefix='varying vec3 straw;\n';
    shader.vertexShader=prefix+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nstraw=position;');
    shader.fragmentShader=prefix+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float a=atan(straw.z,straw.x);
        float fibre=straw.y*28.+.67*sin(11.*a+2.*straw.y)+.49*cos(7.*a);
        float weave=a*96.+6.*straw.y+.19*sin(57.*a+straw.y*4.);
        float strand=sin(weave)*.35+sin(fibre+.49*sin(weave))*.41;
        outgoingLight*=.91+.171*strand+.057*sin(5.*fibre+weave);
        outgoingLight+=vec3(.184,.061,.007)*diffuseColor.r;
        #include <opaque_fragment>`);
  };
  return {b,mat};
}

// A compound hex cup has a rounded shared lip, a deep wax wall and a
// concave fill. The inner and outer courses face opposite ways.
function hex(b,angle,y,r,scale,side,tint,phase){
  const widths=[0,.41,.711,.82,.883,.941,1];
  const relief=[.14,.12,.16,.43,.49,.42,.31];
  const color=[tint,tint,tint,russet,butter,cream,wheat];
  b.sheet(6,widths.length-1,(u,v)=>{
    const j=Math.round(v*(widths.length-1)),a=u*TAU;
    const h=y+scale*widths[j]*cos(a),d=widths[j]*scale*sin(a);
    const p=arc(angle+d/r,h,profile(h)+(r-profile(y))+side*scale*relief[j]);
    return [p,color[j],j<3?phase:0,u,phase];
  },true);
}
export function hive(parent,{low},state){
  const nest=new T.Group();
  nest.position.set(28,1.31,-38);nest.name='Honey Lantern Hall';parent.add(nest);
  const {b,mat}=wicker(low);
  const shell=b.build(nest,'Braided skep',mat);
  const distant=new Bed();
  for(const side of [0,PI]){
    distant.sheet(19,42,(u,v)=>{
      const h=v*14.57-.27,cut=h<5.42?door(h):0,a=side+cut+u*(PI-2*cut);
      const bulge=.186*cos(TAU*h);
      return [arc(a,h,profile(h)+bulge),wheat.clone().multiplyScalar(.594+bulge)];
    });
  }
  const far=distant.build(nest,'Distant skep',mat);
  const warm=new Bed(),basket=new Bed();
  const rand=sequence(8321);
  const hues=[0xcf5714,0xff8d04,0xffc12f,0xea750c,0xffbb1a].map(C);
  for(const side of [0,PI]){
    for(let row=0;row<6;row++){
      const y=.883+row*1.157;
      for(let col=-8;col<=8;col++){
        const angle=side+.5*PI+.1621*(col+.5*(row%2));
        if(abs(angle-side-.5*PI)>1.199&&row<5)continue;
        const r=profile(y)-.21;
        hex(warm,angle,y,r,.788,-1,hues[Math.floor(rand(0,5))],.1+rand(.1,.81));
      }
    }
    // The crown above each door can be seen from both paths.
    for(let row=-1;row<=1;row++)for(let col=-2;col<=2;col++){
      if(abs(row)&&abs(col)>1)continue;
      const a=side+.209*col+.099*row,y=7.738+1.394*row;
      hex(warm,a,y,profile(y)+.238,.964,1,row===0&&!col?cream:hues[Math.floor(rand(0,5))],.57+.037*col+.152*row);
    }
  }
  // Suspended pendants leave more than three metres to walk beneath.
  for(let i=0;i<28;i++){
    const a=TAU*i/28,r=5.51+.52*cos(4*a),h=4.34+.6*sin(a*7)+.44*cos(a*4);
    const path=t=>arc(a,h+(10.138-h)*t,r-.94*t*t);
    basket.tube(path,.032,wheat,cream,5,5);
    // Keep the colour constant across each rounded pendant.
    const phase=.18+.72*abs(cos(a*3));
    warm.sheet(low?6:12,11,(u,v)=>{
      const w=.346*(1.81-v*1.67)*sin(v*PI)**.61;
      const p=arc(u*TAU,v*1.22-.84,w).add(path(0));
      return [p,wheat.clone().lerp(cream,v**3),phase,u,phase];
    },true);
    basket.tube(t=>arc(TAU*t,0,.174).add(path(0)),.039,wheat,cream,5,13);
  }
  // Petal crown above the oculus and a great woven chandelier inside.
  for(let i=0;i<17;i++){
    const a=i*TAU/17;
    basket.leaf(arc(a,13.826,1.391),.5*PI-a,2.98,1.53+.34*cos(a*4),.72,wheat,cream,0,9);
    basket.tube(t=>arc(a,9.37+4.71*t,4.24-2.41*t),.071,russet,butter,6,6);
  }
  for(const [h,r] of [[9.51,4.29],[10,4.08],[.006,7.72]]){
    basket.tube(t=>arc(t*TAU,h,r),.09,wheat,wheat,8,56);
  }
  const chimes=basket.build(nest,'Golden wind chimes',new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.21,roughness:.32}));
  const honey=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.24});
  honey.onBeforeCompile=shader=>{
    shader.uniforms.alight=state.pulses[1];shader.uniforms.clock=state.clock;
    shader.uniforms.lanternColors=state.lanternColors;
    shader.vertexShader='varying float cell,tintSlot;attribute float growth;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncell=growth;tintSlot=uv.y;');
    shader.fragmentShader='varying float cell,tintSlot;uniform float alight,clock;uniform vec3 lanternColors[19];\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float wave=.53+.46*sin(clock*3.011+cell*13.43);
        float flame=smoothstep(.05,.17,cell)*(.035+alight*(.082+wave*wave*1.9));
        float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
        vec3 lamp=lanternColors[int(mod(floor(tintSlot*124.893+.1),19.))];
        float dyed=step(.001,dot(lamp,lamp))*smoothstep(.05,.17,cell);
        vec3 tint=mix(vec3(1.,.41+.18*wave,.028),lamp,dyed);
        outgoingLight*=.39;
        outgoingLight=mix(outgoingLight,lamp*(.27+.14*wave),dyed*.81);
        outgoingLight+=flame*tint+rim*vec3(.31,.174,.09);
        float spark=max(0.,dot(normal,normalize(vec3(-.31,.53,.86))));
        float lacquer=spark*spark*spark;
        outgoingLight+=vec3(.913,.812,.539)*pow(lacquer,17.)*dyed*.681;
        #include <opaque_fragment>`);
  };
  const comb=warm.build(nest,'Lantern comb',honey);
  const floor=new T.Mesh(new T.CircleGeometry(8.42,64),new T.ShaderMaterial({
    uniforms:{clock:state.clock,heat:state.pulses[1],lanternColors:state.lanternColors},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float clock,heat;uniform vec3 lanternColors[19];
      void main(){
        vec2 d=vec2(1.73205,1.);
        vec2 a=mod(p,d)-.5*d,b=mod(p-.5*d,d)-.5*d;
        vec2 q=abs(dot(a,a)<dot(b,b)?a:b);
        float edge=max(dot(q,vec2(.866,.5)),q.y);
        float r=length(p);
        float wash=.47+.22*cos(r*2.71-.33)+.12*sin(p.x*5.-p.y*.76);
        vec3 base=mix(vec3(.281,.083,.022),vec3(.86,.467,.088),wash);
        base=mix(base,vec3(1.,.67,.27),smoothstep(.438,.493,edge)*.72);
        base*=1.-smoothstep(6.15,8.43,r)*.55;
        base+=vec3(.47,.31,.076)*pow(.5+.5*sin(2.1*r-clock*3.3),4.)*heat;
        float theta=atan(p.y+.0001,p.x);
        vec3 hue=lanternColors[int(mod(floor((theta+3.1416)*3.024),19.))];
        float sparkle=smoothstep(.2,.84,sin(31.*p.x+p.y)*sin(p.x*4.3+p.y*29.));
        base+=hue*heat*(.11+.82*pow(.5+.499*sin(2.3*r+clock*1.36+theta*6.),3.))*(.67+.28*sparkle);
        float flower=.5+.5*cos(theta*8.);
        float arc=abs(r-1.74-1.123*flower);
        float stencil=1.-smoothstep(.029,.043+fwidth(arc),arc);
        float band=1.-smoothstep(.032,.054+fwidth(r),min(abs(r-3.085),abs(r-3.347)));
        base=mix(base,vec3(1.,.82,.446),max(band,stencil));
        gl_FragColor=vec4(base,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  floor.name='Honey mosaic';floor.rotation.x=-PI*.5;floor.position.y=.016;nest.add(floor);
  return function tick(eye){
    const d=eye.distanceToSquared(nest.position);
    nest.visible=d<96**2;
    far.visible=d>(low?24:38)**2;
    shell.visible=chimes.visible=comb.visible=floor.visible=!far.visible;
  };
}

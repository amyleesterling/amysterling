import * as T from 'three';
import {branch} from './wildreal-surfaces.js';
import {flower,cuticle} from './wildreal-botany.js';
import {lace,sprig} from './botanic-shoots.js?v=rooted57';
import {V,C,PI,TAU,sin,cos,sqrt,max,min,abs,sequence} from './hollow-plan.js?v=honey43';
import {Bed} from './hollow-botany.js?v=forest45';

const wheat=C(0xf2ac4a),russet=C(0x9f4711),butter=C(0xffda71),cream=C(0xffefbd);
const arc=(a,h,r)=>V(r*sin(a),h,r*cos(a));
function profile(h){return 8.52+.37*sin(.414*h)-7.41*(max(h,0)/14.31)**3.46}
function door(h){return Math.asin(2.56/profile(h))*sqrt(1-min(1,max(0,(h-2.71)/2.71)**2))}

function wicker(art){
  const {riverArt:maps={},low}=art,b=new Bed();
  // The soft skep courses, bindings and entrance are one material.
  // Follow the true distance round each curve to keep every straw in
  // proportion from an arm's length to the top of the dome.
  const rope=(path,radius,tint,n,k)=>{
    branch(b,path,radius,{tone:tint,rough:.021,lay:true,span:9.13*radius,n,k});
  };
  const n=low?31:47;
  for(const side of [0,PI]){
    const theta=(u,h)=>{
      const cut=h<5.42?door(h):0;
      return side+cut+(PI-cut-cut)*u;
    };
    const shell=(u,h,w=0)=>{
      const a=theta(u,h);
      const bulge=.18*cos(TAU*h)+.012*sin(a*92+TAU*h)+.014*sin(a*13-h*.67);
      return arc(a,h,profile(h)+bulge+w);
    };
    b.sheet(n,low?79:119,(u,v)=>{
      const h=v*14.59-.28,a=theta(u,h);
      const shade=.837+.151*cos(TAU*h)+.219*v+.097*cos(52*u*PI+3*h);
      const hue=wheat.clone().lerp(butter,.411*v).multiplyScalar(shade);
      const course=h+.037*sin(18*a+2.11*h)+.061*sin(7*a);
      return [shell(u,h),hue,0,8*a/PI,course*1.641];
    });
    for(let i=0;i<14;i++){
      const h=i+.488;
      const edge=wheat.clone().lerp(cream,.37+.14*sin(i*3.71));
      rope(t=>shell(t,h,.131),.097,edge,low?4:5,n);
      if(i>5||low)continue;
      // Woven cinch traversing the narrow crease between two courses.
      for(const dir of [-1,1]){
        rope(t=>shell(t,h+.041*sin(t*PI*36)*dir,.231+.047*cos(t*PI*36)*dir),
          .053,butter,4,71);
      }
    }
    for(const v of [0,1]){
      const sign=(side?-1:1)*(v?-1:1),dx=side?-1:1;
      const stile=t=>{
        const y=t<.38?-.18+2.89*t/.38:2.71+2.71*sin(.5*PI*(t-.38)/.62);
        const a=side+(v?PI-door(y):door(y));
        return arc(a,y,profile(y));
      };
      const outward=(t,reach,depth)=>{
        const a=t<.38?0:.5*PI*(t-.38)/.62;
        return stile(t).add(V(dx*reach*cos(a),reach*sin(a),sign*depth));
      };
      rope(stile,.298,butter,low?11:15,low?29:41);
      for(const dir of [-1,1]){
        const bundle=t=>outward(t,dir*.129*cos(18*PI*t),.301+dir*.066*sin(18*PI*t));
        rope(bundle,.084,dir<0?cream:wheat,low?6:8,low?47:71);
        rope(t=>outward(t,dir*.241,.194),.047,russet,5,37);
      }
      for(let j=0;j<9;j++){
        const t=.049+j*.113;
        rope(u=>outward(t+.009*sin(TAU*u),.317*cos(TAU*u),.323*sin(TAU*u)),.039,butter,4,14);
      }
    }
  }
  for(const h of [13.91,14.22]){
    rope(t=>arc(t*TAU,h,profile(h)),.31,butter,8,52);
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.814,side:T.DoubleSide,
    map:maps.hemp||null,normalMap:maps.lay||null});
  mat.normalScale.set(.711,.69);
  mat.onBeforeCompile=q=>{
    q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec3 fibre=texture2D(map,vMapUv).rgb;
        vec3 hair=texture2D(map,vMapUv*vec2(3.,4.)+vec2(.057,.123)).rgb;
        diffuseColor.rgb*=vec3(.269,.154,.076)+fibre*vec3(1.19,2.03,2.81)+hair*.346;
      #endif
      `).replace('#include <opaque_fragment>',`
        float rim=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=diffuseColor.rgb*(.066+.127*rim*rim);
        #include <opaque_fragment>`);
  };
  return {b,mat};
}

// Star jasmine winds up the outside of the jambs. Neither the vines nor
// the flowers enter the doorway when the glass is raised for a rider.
function jasmine(nest,art,state){
  const leaves=new Bed(),stems=new Bed();
  const stem=C(0x556e22),shade=C(0x2c4627);
  const r=sequence(793973);
  for(const x of [-1,1])for(const z of [-1,1]){
    const path=t=>{
      const h=5.147*t;
      const dx=2.56+.817+.231*sin(10.13*t+x*z)+.217*sin(14*t+z);
      const d=sqrt(max(0,profile(h)**2-dx*dx))+.26;
      return V(dx*x,h-.037,d*z);
    };
    stems.tube(path,t=>.039-.027*t,shade,stem,5,27);
    for(let i=0;i<21;i++){
      const p=path(.017+.049*i);
      const a=i%2===1?.463:1.739;
      const angle=Math.atan2(.27*z,cos(a)*x)+(i%3-1)*.43;
      const length=.211+.217*r(),rise=r(-.171,.621);
      const end=p.clone().add(V(length*cos(angle),rise,length*sin(angle)));
      stems.tube(t=>p.clone().lerp(end,t),t=>.014-.009*t,shade,stem,3,2);
      sprig(leaves,p,angle,length,rise,.717,1,{level:1,curl:.173,wind:.241,roll:r(-1,1),tint:0xc4dca9});
      if(i%2===1)continue;
      flower(stems,end,r(.087,.163),V(r(-.81,.81),r(.173,.773),z),{
        level:0,seed:i+1,from:wheat,to:cream,w:.091});
    }
  }
  return [
    leaves.build(nest,'Jasmine vines',lace(art,state)),
    stems.build(nest,'Jasmine flowers',cuticle(art,state.clock,.31))
  ];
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
export function hive(parent,art,state){
  const {low}=art;
  const nest=new T.Group();
  nest.position.set(28,1.31,-38);nest.name='Honey Lantern Hall';parent.add(nest);
  const {b,mat}=wicker(art);
  const [vines,stars]=jasmine(nest,art,state);
  const shell=b.build(nest,'Braided skep',mat);
  const distant=new Bed();
  for(const side of [0,PI]){
    distant.sheet(19,42,(u,v)=>{
      const h=v*14.57-.27,cut=h<5.42?door(h):0,a=side+cut+u*(PI-2*cut);
      const bulge=.186*cos(TAU*h);
      return [arc(a,h,profile(h)+bulge),wheat.clone().multiplyScalar(.921+bulge),0,8*a/PI,1.641*h];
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
    far.visible=d>(low?24:33)**2;
    vines.visible=stars.visible=shell.visible=chimes.visible=comb.visible=floor.visible=!far.visible;
  };
}

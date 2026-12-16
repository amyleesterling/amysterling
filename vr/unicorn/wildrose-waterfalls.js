import * as T from 'three';
import {V,C,sin,cos,PI,TAU,min,max,abs,sqrt,lerp,seed,waterline,course,ground,boulders} from './wildrose-plan.js?v=falls11';
import {Bed,plots} from './hollow-botany.js?v=forest45';

const spring=course(-57),aqua=C(0x87e5eb),white=C(0xe8fdff);
const falls=[
  // Lip x,z, outwards yaw, base, height, width, horizontal throw.
  [-5.88,-17.62,0,waterline(-16),4.83,3.51,1.87],
  [-8.34,-17.39,.12,waterline(-16),3.81,1.07,1.36],
  [spring,-60.43,0,waterline(-57),13.41,12.54,3.27],
  [spring+7.74,-59.32,-.27,waterline(-56),7.63,1.41,2.03],
  [spring-7.96,-59.39,.24,waterline(-56),8.81,1.621,2.36],
  [-53,-24.39,0,waterline(-21),4.37,10.89,2.76],
  [-53,-26.83,.04,waterline(-21)+4.18,4.71,8.64,2.64],
  [-53,-29.51,.041,waterline(-21)+8.81,5.86,6.19,2.93],
  [51.93,28.97,-1.71,waterline(28),5.21,3.19,2.05],
  [53.89,26.9,-1.14,waterline(28),3.87,1.16,1.89]
];
function local(f,side,up,out){
  const [x,z,a,y]=f;
  return V(x+side*cos(a)+out*sin(a),y+up,z-side*sin(a)+out*cos(a));
}
function cliffs(parent,{rocks,low}){
  const rand=seed(52456),batch=plots(parent),assets=[];
  rocks.scene.traverse(o=>{if(o.isMesh)assets.push(o)});
  const poses=[[],[],[]];
  function stone(x,y,z,w,h,d,a=0,tint=0xb4ceba,key=2){
    poses[key].push([x,y,z,[w,h,d],a,tint]);
  }
  for(const [x,z,w] of boulders)stone(x,ground(x,z)-.17,z,w,w*.613,w,rand(0,TAU),0xadc9a6);
  // Curved ledges carry each lip. On the north spring leave a passage
  // between the roof and the pools so walkers can see the back of the veil.
  for(const [i,f] of falls.entries()){
    const [x,z,a,y,h,w,d]=f;
    const grotto=i===2;
    const pieces=Math.max(4,Math.floor(w*1.24));
    for(let j=0;j<pieces;j++){
      const u=(j+.5)/pieces-.5,r=rand(.74,1.17),k=w/pieces;
      const sideFall=i===3||i===4;
      const point=local(f,w*u,grotto?h-2.11:h*.38,(sideFall?-.69:-1.81)+rand(-.37,.28));
      stone(point.x,point.y,point.z,k*1.43,grotto?2.06:h*.58+r,sideFall?1.05:2.021,a+rand(-.21,.21),0x96c7b4,j%3);
    }
    for(const sign of [-1,1]){
      for(let j=0;j<(grotto?6:3);j++){
        const scale=j===0?1.23:rand(.43,1.16);
        const width=grotto?2.667:min(2.24,w*.44);
        // Keep the lumpy backs of the stone columns out of the passage.
        // The real rock extends well beyond the rounded pool footprint.
        const support=grotto||i===3||i===4;
        const c=local(f,sign*(w*.49+width*.681),h*.247+.26,j*.51-(support?.17:1.44));
        const angle=rand(-.47,.47);
        stone(c.x,c.y,c.z,width*scale,h*.71*scale,support?width*.47:width*1.18,
          a+angle*(support?.26:1),0xb8c4a9);
      }
    }
    if(i===6||i===7)continue;
    for(let j=0;j<8;j++){
      const p=local(f,(j/7-.5)*w*1.096,rand(-.26,-.121),d+rand(-.381,.574));
      const size=rand(.341,.761);
      stone(p.x,p.y,p.z,size,size*.611,size*.67,rand(0,TAU),0x91b2a1);
    }
  }
  for(const k of [-1,0,1]){
    stone(spring+6.13*k,9.254,-73.61,4.872,6.914,3.517,k*.12,0x6d8a89,0);
    stone(spring+k*6.01,17.43,-65.71,6.238,4.317,4.881,k*.097,0x83a89c,1);
    stone(spring+k*5.88,15.88,-64.11,5.417,3.607,3.371,k*.17,0x819e95);
  }
  for(let i=0;i<15;i++){
    const x=spring+rand(-7.81,7.81),z=rand(-67.56,-60.47);
    stone(x,15.71,z,rand(.41,1.21),rand(1.13,2.91),rand(.51,.91),rand(0,PI),0x6b9283,0);
  }
  stone(-53,5.54,-29.81,8.16,6.64,4.82,0,0xacc9bc);
  // Source spring supporting the millrace. The final sluice board sits
  // just inside this outcrop, above the lower pond.
  stone(40.33,3.17,33.71,2.781,3.896,2.611,-.31,0x9cb49a);
  stone(42.03,2.71,32.27,1.73,3.63,2.16,.23,0xabbca3);
  stone(37.93,1.79,34.1,1.71,2.38,1.74,.42,0xacc4a7);
  // Boulders in the rapid break the surface; scattered gravel follows
  // the river at every bend.
  for(let i=0;i<168;i++){
    const z=rand(-47,66),x=course(z)+(i%2?1:-1)*rand(2.37,4.06);
    const w=rand(.327,.963);
    stone(x,waterline(z)-.104,z,w,.78*w,w*.83,rand(0,TAU),0xa6c9bd);
  }
  for(let i=0;i<16;i++){
    const z=rand(10.51,21.71),x=course(z)+rand(-2.17,2.17),w=rand(.23,.821);
    stone(x,waterline(z)-.109,z,w,w*.621,w*.66,rand(0,TAU),0x9cbdbb);
  }
  for(let i=0;i<3;i++){
    const src=assets[i]||assets[0],geo=src.geometry.clone();
    geo.computeBoundingBox();const size=geo.boundingBox.getSize(V());
    geo.center();geo.scale(2/size.x,2/size.y,2/size.z);
    batch.add(['Spring cliffs','Grotto vault','Mossy steps'][i],geo,src.material,poses[i],low?29:44);
  }
  return batch.update;
}

function cascade(group,f,index,low,state){
  const [x,z,a,y,h,w,d]=f,shape=new Bed();
  const rand=seed(741249+index);
  const veil=index===2;
  // Position is parameterized by flight time. Vertical displacement
  // accelerates under gravity as the current travels beyond the lip.
  for(const sign of [-1,1]){
    shape.sheet(low?12:28,low?19:34,(u,v)=>{
      const q=u*sign;
      const edge=.031*sin(5.43*q+.38)+.027*cos(q*18+.4);
      const side=w*q*(.493+.057*v*v)+w*v*v*edge;
      const drift=sin(q*31+.418)*v*.174+cos(q*61)*.102;
      const head=h*(1-v*v*1.027)-.041*abs(q);
      const point=local(f,side,head,-.127+(d+.207)*v+drift);
      return [point,aqua.clone().lerp(white,abs(q)),sign,q,v];
    },false,sign<0);
  }
  const material=new T.ShaderMaterial({
    uniforms:{
      clock:state.clock,night:state.night,open:veil?state.pulses[1]:{value:0},
      span:{value:w},lengthFall:{value:h}
    },side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;attribute float growth;
      uniform float clock,span,open;
      void main(){
        vec3 p=position;
        st=uv;
        float fray=sin(31.*uv.x+2.3*clock+3.*uv.y)+.51*sin(13.*uv.x-2.17*clock+uv.y*9.);
        p.z+=.059*fray*uv.y;
        p.x+=growth*open*(1.-abs(uv.x))*.367*span*(.74+.23*sin(uv.y*3.14159));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 st;
      uniform float clock,span,night,open,lengthFall;
      float strand(float x,float y){
        return .5+.245*sin(x+1.27*sin(.41*x+1.18*y)+.347*sin(y*3.14))+.246*sin(2.22*x+y*.431);
      }
      void main(){
        float u=st.x,v=st.y;
        float x=u*span*3.74;
        float t=v*sqrt(lengthFall)*6.13-clock*13.1;
        float silk=strand(x,t*.39);
        float streaks=.41*strand(7.*x+.44*sin(t),.66*t)+.321*strand(21.*x,.71*t)+.27*strand(49.*x,t);
        float flow=.53*silk+.47*streaks;
        float impact=smoothstep(.77,1.,v+.097*flow);
        float whitewater=.227*pow(sin(v*1.571),2.)+impact*.49+.531*pow(streaks,2.);
        float feather=smoothstep(0.,.112,1.-abs(u)-.036*cos(37.*u+t*.23));
        feather*=mix(1.,smoothstep(0.,.041,abs(u)+.012*flow),open);
        float alpha=(.314+.676*flow+.29*impact)*feather;
        vec3 color=mix(vec3(.04,.385,.476),vec3(.68,.947,1.),.326+.561*silk+.214*flow);
        color=mix(color,vec3(.943,.984,1.),whitewater);
        color*=mix(vec3(1.),vec3(.424,.57,.88),night);
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const sheet=shape.build(group,veil?'Parting veil':'Cascade '+index,material);
  sheet.renderOrder=2;
  // Independent spray follows little ballistic arcs at the impact line.
  const n=low?Math.ceil(15*w):Math.ceil(28*w);
  const dots=[],anim=[];
  for(let j=0;j<n;j++){
    const p=local(f,w*rand(-.576,.576),0,d+rand(-.13,.61));
    dots.push(...p.toArray());anim.push(rand(),rand(.53,1.341),rand(-.391,.53),rand(.013,.082));
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(dots,3));
  g.setAttribute('flight',new T.Float32BufferAttribute(anim,4));
  const spray=new T.ShaderMaterial({
    uniforms:{clock:state.clock,night:state.night},transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 flight;uniform float clock;varying float fade;
      void main(){
        float u=fract(flight.x+clock*flight.y);
        vec3 p=position+vec3(u*flight.z,3.14*u*(1.-u)*flight.y,u*.91);
        vec4 v=modelViewMatrix*vec4(p,1.);
        fade=.59*sin(u*3.14159);
        gl_Position=projectionMatrix*v;gl_PointSize=clamp(463.*flight.w/max(.35,-v.z),1.,21.);
      }`,
    fragmentShader:`varying float fade;uniform float night;
      void main(){
        float a=(1.-smoothstep(.21,.51,length(gl_PointCoord-.5)))*fade;
        gl_FragColor=vec4(vec3(.83,.94,1.)*(1.-.44*night),a);
        #include <colorspace_fragment>
      }`
  });
  const drops=new T.Points(g,spray);drops.renderOrder=3;drops.name='Spring spray';group.add(drops);
}
function mist(parent,state,low){
  const fields=new Bed();
  for(const [i,f] of falls.entries()){
    const [x,z,a,y,h,w,d]=f;
    fields.sheet(low?9:17,7,(u,v)=>{
      const p=local(f,w*1.43*(u-.5),-.09+.42*sin(v*PI)*(.81+.41*cos(21*u)),d+.16+(v-.47)*3.24);
      return [p,white,i];
    });
  }
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{clock:state.clock,night:state.night},
    vertexShader:`attribute float growth;varying vec2 st;varying vec3 point;uniform float clock;
      void main(){
        st=uv;
        point=position;
        point.y+=.13*sin(clock*2.+3.*position.x+position.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
      }`,
    fragmentShader:`varying vec2 st;varying vec3 point;uniform float clock,night;
      void main(){
        float b=sin(point.x*3.+4.64*st.y-clock*1.74)+sin(point.z*3.-st.y*15.+clock*2.1);
        float fringe=length((st-.5)*vec2(1.,.81));
        float a=(1.-smoothstep(.091,.531,fringe))*(.412+.18*b);
        gl_FragColor=vec4(vec3(.751,.941,1.)*(1.-night*.46),a);
        #include <colorspace_fragment>
      }`
  });
  mat.forceSinglePass=true;
  const m=fields.build(parent,'Foam at the falls',mat);m.renderOrder=4;
}
function rainbow(parent){
  const b=new Bed();
  const hues=[0xf96664,0xffac49,0xfff46c,0x5efaab,0x5ccdfc,0x8a8af4,0xcd8dff].map(C);
  b.sheet(68,6,(u,v)=>{
    const a=PI*u,r=9.36-1.41*v;
    return [V(cos(a)*r,sin(a)*r,0),hues[Math.round(v*6)]];
  });
  const m=b.build(parent,'Sunbow',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
    transparent:true,depthWrite:false,opacity:.53}));
  m.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 spectrum;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nspectrum=uv;');
    shader.fragmentShader='varying vec2 spectrum;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float edge=smoothstep(.0,.16,min(spectrum.y,1.-spectrum.y));
        diffuseColor.a*=edge*smoothstep(.0,.144,min(spectrum.x,1.-spectrum.x));
        #include <opaque_fragment>`);
  };
  m.position.set(-53,waterline(-21),-19.171);m.rotation.y=.241;m.renderOrder=5;
  return m;
}
export function cascades(parent,art,state){
  const walls=cliffs(parent,art),arcs=rainbow(parent);
  const groups=falls.map((f,i)=>{
    const group=new T.Group();group.name='Waterfall '+i;parent.add(group);
    cascade(group,f,i,art.low,state);
    return {group,point:local(f,0,0,1.31)};
  });
  mist(parent,state,art.low);
  return function tick(t,eye,camera){
    walls(eye,camera);
    for(const {group,point} of groups)group.visible=point.distanceToSquared(eye)<(art.low?31:51)**2;
    const strength=state.pulses[3].value;
    arcs.material.opacity=.68*strength*(.889+.111*sin(t*1.74));
    arcs.visible=strength>.003;
    arcs.scale.y=.66+.34*strength;
  };
}

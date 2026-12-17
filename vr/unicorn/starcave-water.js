// Moonveil starts as three fast streams on a ledge, peels off in thin
// sheets and rejoins the lake in a broad plume of atomised water.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {sequence,waterY} from './starcave-layout.js?v=pearl7';
const V=(...v)=>new T.Vector3(...v),white=new T.Color(0xffffff);
const {sin,cos,PI}=Math;

export function moonveil(parent,{riverArt,low,gem},clock){
  const r=sequence(3843),cataract=new Bed();
  function lane(x,v,depth,seed,width){
    const w=x*(1+.066*v*v);
    const y=9.681-10.43*v*v+.23*cos(.67*x)*(1-v);
    const z=36.216-4.224*v-.191*sin(1.21*v)-depth*(.21+.79*v)+.317*cos(x*2.07+seed);
    return V(-32+w+width*v*sin(7.24*v+seed),y,z);
  }
  for(const [x,w,d,f] of [[-3.397,3.05,.06,2.99],[-.12,3.669,.291,4.71],[3.218,3.13,.081,1.36]]){
    cataract.sheet(low?13:21,low?14:23,(u,v)=>{
      const side=x+w*(u-.5);
      return [lane(side,v,d,f,.131),white,side,u,v];
    });
  }
  for(let j=0;j<(low?17:35);j++){
    const side=r(-4.83,4.68),depth=r(.466,1.218),width=r(.059,.373),a=j*2.399;
    cataract.sheet(3,low?9:18,(u,v)=>{
      const x=side+width*(u-.5);
      return [lane(x,v,depth,a,.163),white,10+x,u,v];
    });
  }
  const material=new T.ShaderMaterial({
    fog:true,side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,froth:{value:riverArt?.current||gem}},
    vertexShader:`#include <fog_pars_vertex>
      attribute float growth;
      varying vec2 st;
      varying float stream;
      uniform float clock;
      void main(){
        st=uv;stream=growth;
        vec3 p=position;
        p.x+=.041*uv.y*sin(3.*clock+17.731*uv.y+4.8*p.x);
        p.z+=.031*sin(2.*clock+2.316*uv.y+21.719*p.x);
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`#include <fog_pars_fragment>
      varying vec2 st;
      varying float stream;
      uniform float clock;
      uniform sampler2D froth;
      void main(){
        float mist=step(5.,stream);
        float x=stream-10.*mist;
        float v=st.y;
        float t=v*1.53-clock;
        vec3 cloud=texture2D(froth,vec2(.161*x+mist,.147*t)).rgb;
        float curl=x+.164*v*cloud.r+.09*cloud.g;
        vec3 band=texture2D(froth,vec2(.822*curl,.244*t)).rgb;
        vec3 beads=texture2D(froth,vec2(1.371*curl,.867*t)).rgb;
        float drops=cloud.b*.417+band.b*.333+beads.b*.25;
        float wiggle=.077*(band.g-.5)+.043*(cloud.g-.5);
        float edge=min(st.x,1.-st.x)+wiggle;
        float edgeMask=smoothstep(.004,.16,edge);
        float side=mix(edgeMask,smoothstep(.033,.441,edge),mist);
        float head=1.-smoothstep(.01,.269,v+.119*band.g);
        float foot=smoothstep(.674,.973,v+.241*beads.b-.084);
        float fray=.147+.871*smoothstep(.184,.817,band.b+.113*beads.b);
        float spin=cos(14.1*x+1.794*cloud.g+1.746*band.b);
        float flow=.251*drops+.216*fray+.157*beads.b+.131*spin;
        float light=.073+flow+.126*head+.193*foot;
        vec3 hue=mix(vec3(.045,.128,.511),vec3(.471,.891,.953),light);
        hue+=vec3(.249,.424,.411)*fray*(.216+.33*foot);
        hue+=vec3(.261,.193,.494)*pow(clamp(.2+drops,0.,1.),4.);
        float alpha=(.311+.531*flow+.19*drops+.313*foot)*side;
        alpha*=mix(1.,(.11+.79*fray)*.657,mist);
        alpha*=1.-smoothstep(.958,1.043,v+.073*beads.r);
        gl_FragColor=vec4(hue,clamp(alpha,.0,.957));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  material.forceSinglePass=true;
  const cloth=cataract.build(parent,'Veil of water',material);cloth.renderOrder=1;

  const plumes=new Bed();
  for(let i=0;i<2;i++)plumes.sheet(low?18:29,5,(u,v)=>{
    const h=.541+.211*sin(17.19*u)+.176*cos(33.15*u+i);
    const y=waterY+.024+sin(v*PI)*h;
    return [V(-38.21+12.43*u,y,30.651+i*.766+v*2.067+.173*sin(u*19)),white];
  });
  const steam=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,foam:{value:riverArt?.current||gem}},
    vertexShader:`
      varying vec2 st;
      uniform float clock;
      void main(){
        st=uv;
        vec3 p=position;
        p.y+=.117*sin(4.63*p.x+3.141*p.z+2.13*clock);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float clock;
      varying vec2 st;
      uniform sampler2D foam;
      void main(){
        vec3 cloud=texture2D(foam,st*vec2(3.164,1.17)+vec2(.013,.131)*clock).rgb;
        float edge=smoothstep(.01,.19,min(st.x,1.-st.x));
        float alpha=edge*sin(st.y*3.14159)*(.14+.699*cloud.b);
        gl_FragColor=vec4(.553,.867,.99,alpha);
        #include <colorspace_fragment>
      }`
  });
  steam.forceSinglePass=true;
  plumes.build(parent,'Mist on the lake',steam).renderOrder=2;

  const points=[],seeds=[];
  for(let i=0;i<(low?184:365);i++){
    points.push(r(-37.26,-26.84),waterY,r(31.011,32.399));
    seeds.push(r(),r(.611,1.413),r(-.611,.714),r(.024,.061));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('arc',new T.Float32BufferAttribute(seeds,4));
  const shine=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock},vertexShader:`
      uniform float clock;
      attribute vec4 arc;
      varying float fade;
      void main(){
        float u=fract(arc.x+clock*arc.y);
        vec3 p=position+vec3(u*arc.z,3.413*u*(1.-u)*arc.y,-1.447*u);
        vec4 q=modelViewMatrix*vec4(p,1.);
        fade=.791*sin(3.14159*u);
        gl_Position=projectionMatrix*q;
        gl_PointSize=clamp(671.*arc.w/max(1.,-q.z),1.,26.);
      }`,fragmentShader:`
      varying float fade;
      void main(){
        float a=1.-smoothstep(.16,.51,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.771,.94,1.,a*fade);
        #include <colorspace_fragment>
      }`
  });
  const dots=new T.Points(g,shine);dots.name='Bouncing spray';dots.renderOrder=3;parent.add(dots);
}

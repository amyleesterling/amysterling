// The palace is over the clouds. A scanned cliff forms the broken rim,
// with a continuous stone core behind the openings in the scan.
import * as T from 'three';
import {V,add,group,batch,TAU,Garden,halo} from '../cretaceous/field.js';
import {Inlay,gold,champagne,pearl,teal,lake,rose} from './ornaments.js?v=opal5';
import {dice} from './gardens.js?v=rooted57';

const {sin,cos,PI,abs}=Math;
const signs=[-1,1];
const square=x=>Math.sign(x)*abs(x)**.626;
function crag(parent,stone,cliff){
  // Form ledges with a series of uneven horizontal strata. The last
  // tapered layer hangs low enough to see through a break in the clouds.
  const layers=[[-.16,.86],[-.46,.96],[-1.75,.99],[-3.1,.94],[-3.6,.91],[-4.42,.93],
    [-6.71,.87],[-8.48,.78],[-8.93,.68],[-9.27,.61],[-12.43,.58],[-15.33,.39],
    [-15.9,.31],[-18,.26],[-21.1,.19],[-23.39,.02]];
  const n=112,g=new T.PlaneGeometry(1,1,n,layers.length-1),{position:p,uv}=g.attributes;
  const tint=[],col=new T.Color();
  for(let j=0;j<layers.length;j++){
    const [y,r]=layers[j];
    for(let i=0;i<=n;i++){
      const k=j*(n+1)+i,a=TAU*i/n;
      const stratum=.43*sin(5*a+j*.32)+.36*cos(11*a)+.19*sin(22*a+j*.45);
      const z=y+(1-r+.4)*stratum*3.3;
      const scale=r*(1+.061*stratum+.048*cos(16*a)+.023*sin(39*a+z*.36));
      p.setXYZ(k,scale*16.23*square(sin(a))+1.71*sin(z*.19),Math.min(-.38,z),scale*18.1*square(cos(a))-22.55);
      uv.setXY(k,i/n*22,y/6+stratum*.169);
      col.set(j<2?0x83a864:0x998aa0).lerp(new T.Color(0x7d679b),j/17);
      col.multiplyScalar(.7+stratum*.18+.25*sin(j*1.61));
      tint.push(col.r,col.g,col.b);
    }
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.computeVertexNormals();
  add(parent,g,new T.MeshStandardMaterial({map:stone,vertexColors:true,side:T.DoubleSide,roughness:.97}),false,false);
  const scale=8.02;
  cliff.material.metalness=0;cliff.material.roughness=.93;
  if(cliff.material.map)cliff.material.map.anisotropy=3;
  const cliffs=[
    [0,-8.32,-6.26,[scale,scale,7.32],0,0xf0d6ee],
    ...signs.map(k=>[15.38*k,-7.22,-21,[7.91,7.02,6.85],k*PI*.5,0xecd4f6])
  ];
  batch(parent,cliff.geometry,cliff.material,cliffs);
  // Subordinate stacks break up the uniform strata, particularly in silhouette.
  const stones=[],rnd=dice(234);
  for(let i=0;i<54;i++){
    const a=i*2.4,r=rnd(.18,1),extent=13*r+2.31,depth=10+(1-r)*12;
    stones.push([extent*sin(a),-4.64-depth*.47,-22+extent*cos(a),
      [rnd(.74,2.81),rnd(.37,.66)*depth,rnd(.94,3.14)],a,i%3?0x846488:0xad849a,rnd(-.19,.19)]);
  }
  batch(parent,new T.DodecahedronGeometry(),new T.MeshStandardMaterial({flatShading:true,roughness:.91}),stones);
}

function hangingGardens(root,grass){
  const ledge=new T.PlaneGeometry(1,1,104,14);
  const {position:p,uv}=ledge.attributes;
  for(let j=0;j<=14;j++)for(let i=0;i<=104;i++){
    const index=j*105+i,a=TAU*i/104;
    const r=j/14+.027*cos(7*a)*(j/14)**3;
    const x=16.8*r*square(sin(a)),z=18.174*r*square(cos(a))-22.66;
    p.setXYZ(index,x,-.183-.09*sin(x*1.2+z)-1.16*r**18,z);
    uv.setXY(index,x/30,z/35);
  }
  ledge.computeVertexNormals();
  add(root,ledge,new T.MeshStandardMaterial({map:grass,side:T.DoubleSide,color:0x94cc74}));
  const stems=new Garden(),b=new Inlay(true),random=dice(99887);
  for(let j=0;j<138;j++){
    const a=j*2.4,x=16.04*square(sin(a)),z=17.799*square(cos(a))-22.66;
    if(z>-10&&(abs(abs(x)-9.1)<2.63||abs(x)<5.71))continue;
    const length=random(.78,4.02),sag=random(.02,.37);
    const at=t=>V(x+.243*sin(TAU*t+a)+1.34*sin(a)*Math.sqrt(t),
        -.22-length*t+t*.382*sin(a*5),z+sag*cos(5*t)+2*cos(a)*Math.sqrt(t));
    for(let i=0;i<7;i++){
      const t=i/7,d=.37-.26*t,pos=at(t);
      stems.stem(pos,at((i+1)/7),d*.25,d*.18,'#225e50','#378066',3);
      stems.blade(pos,j+i*2.4,.51,-.12,.18,d,'#235855',i%2?'#66a352':'#8bc23a',2);
      if(i%3===0&&j%2)b.bead('silk',j%5?0xff8dcd:0xffd2c1,pos.x,pos.y,pos.z,.212,.29,.165);
    }
  }
  stems.build(root);b.finish(root,false);
}

// A narrow river runs across the lip before following a free-fall arc.
// The UV velocity increases with the falling water. Fine vertical jets
// break into bright spray before the stream dissolves in the mist.
function cascades(parent){
  const uniforms={clock:{value:0}};
  const water=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float clock;
      float seed(float k){return fract(3946.61*sin(k*3.71));}
      float mist(float x){
        float i=floor(x),f=fract(x);return mix(seed(i),seed(i+1.),f*f*(3.-2.*f));
      }
      void main(){
        float v=1.-st.y,t=v*9.-clock*2.61;
        float a=st.x+.007*sin(2.*t+v*4.);
        float b=mist(a*26.2),c=mist(a*73.2+v);
        float pulse=mist(t*2.9+b*7.57);
        float veil=.35*b+.3*c+.15*pulse+.28*smoothstep(.06,.52,v);
        float fade=smoothstep(.0,.08,a)*smoothstep(0.,.08,1.-a)*(1.-smoothstep(.58,1.,v));
        vec3 col=mix(vec3(.049,.49,.66),vec3(.94,1.16,1.27),veil);
        col+=vec3(.64)*smoothstep(.69,.84,veil);
        gl_FragColor=vec4(col,(.58+.43*veil)*fade);
        #include <colorspace_fragment>
      }`
  });
  const b=new Inlay(true);
  for(const k of signs){
    const geo=new T.PlaneGeometry(1,1,18,27),p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const t=1-uv.getY(i),w=uv.getX(i)*2-1;
      const x=9.04+w*(1.8+t*t*1.02)+.14*sin(w*7+t*6)*t;
      const y=-.062-39*Math.max(0,t-.147)**2*(1+.051*cos(12*w));
      p.setXYZ(i,k*x,y,-8.23+4.393*(1-Math.exp(-12*t))+9.163*t+.113*sin(24*w));
    }
    geo.computeBoundingSphere();
    const fall=add(parent,geo,water,false,false);
    fall.renderOrder=-3;
    for(const m of signs){
      const x=k*(9.04+1.85*m);
      b.strand('stone',pearl,.17,t=>V(x,-.189-.47*t**6,-7.792+t*4.37),9);
      b.strand('gilt',gold,.041,t=>V(x,-.019-.61*t**6,-7.792+t*4.37),9);
    }
  }
  b.finish(parent,false);
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(326*3),3);
  g.setAttribute('position',pos);
  const spray=new T.Points(g,new T.PointsMaterial({size:.36,transparent:true,depthWrite:false,color:0xd9ffff,
    map:halo([[0,1],[.28,.76],[1,0]]),blending:T.AdditiveBlending}));
  spray.frustumCulled=false;parent.add(spray);
  return t=>{
    uniforms.clock.value=t;
    for(let i=0;i<pos.count;i++){
      const u=((t*.43+i*.237)%1),a=i*2.4;
      pos.setXYZ(i,(i%2?1:-1)*(9.04+(1.71+u*1.58)*cos(a)),-.267-u*u*(12+7*sin(3*a)),-3.11+7.79*u+.68*sin(a));
    }
    pos.needsUpdate=true;
  };
}

// Curved outriggers, white-gold fan ribs and a pendant beneath the prow.
function arcade(root){
  const b=new Inlay(true),z=13.957;
  b.block('enamel',lake,0,-.771,z,11.24,.64,.177);
  for(const h of [-.477,-1.066])b.block('gilt',gold,0,h,z+.108,11.27,.064,.142);
  for(const k of signs){
    b.cloth('stone',pearl,(u,v)=>{
      const x=k*(.14+u*5.41);
      return V(x,-1.074-(.2+1.19*(1-u)**2)*v,z-.091);
    },14,2);
    for(const h of [.06,.244])
      b.strand('gilt',gold,.083,t=>V(k*(.14+t*5.41),-1.24-1.19*(1-t)**2+h,z+.039));
    for(let j=0;j<6;j++){
      const x=k*(.64+j*.85);
      b.gem(j%2?teal:rose,x,-.77,z+.112,.214,.273,.191);
    }
    const x=4.95*k;
    for(const h of [.16,.66,1.04]){
      b.strand(h===.66?'stone':'gilt',h===.66?pearl:gold,h===.66?.55:.131,
        t=>V(x,-.74-h-10.1*(1-t)**2,-4.9+t*18.04),24);
    }
    for(let j=0;j<6;j++){
      const t=(j+1)/7;
      b.rod('stone',pearl,V(x,-1.17,-4.9+t*18.04),V(x,-1.17-10.1*(1-t)**2,-4.9+t*18.04),.267);
    }
  }
  b.gem(teal,0,-1.56,z+.084,.733,1.44,.46);
  b.ring('gilt',champagne,0,-1.55,z+.089,.841,.09,null,V(1,1.51,1));
  b.bead('light',pearl,0,-2.948,z,.172);
  b.finish(root,false);
}

export function terraces(parent,assets){
  const foundation=group(parent),garden=group(parent);
  crag(foundation,assets.stone,assets.cliff);
  hangingGardens(garden,assets.grass);
  arcade(foundation);
  const fall=cascades(garden);
  return (t,local)=>{
    // Interior walls completely obscure the underside from the hall.
    const skyline=local.y>75||local.z< -38&&local.y>3.2;
    foundation.visible=local.z>4||skyline;
    garden.visible=local.z> -17.5||skyline;
    if(garden.visible)fall(t);
  };
}

import * as T from 'three';
import {Bed,plots,softPetals} from './hollow-botany.js?v=forest45';
import {blossomTrees} from './sakura.js?v=petals36';
import {trail,canopyLight} from './ranges.js?v=forest45';
import {V,C,PI,TAU,sin,cos,max,min,s,abs,hypot,seed,height,shore,pathGap,orchard,bamboo,karst} from './court-plan.js?v=forest45';

function earth(root,{low,grass}){
  const n=low?181:240,g=new T.PlaneGeometry(2,2,n,n);
  const p=g.attributes.position,uv=g.attributes.uv,attr=[];
  const stretch=u=>Math.sign(u)*(abs(u)<.393?abs(u)*66:25.938+(abs(u)-.393)*171);
  const canopy=[...orchard.map(([x,z,h])=>[x,z,h*.61]),...bamboo.map(([x,z,h])=>[x,z,.34*h]),...karst];
  for(let j=0;j<p.count;j++){
    const x=stretch(p.getX(j)),z=-5-stretch(p.getY(j)),d=hypot(x,z+5),y=height(x,z);
    p.setXYZ(j,x,y,z);uv.setXY(j,.437*x,.437*z);
    let light=d<31?canopyLight(x,z,false):1;
    if(d>18)for(const [tx,tz,r] of canopy){
      const k=(x-tx-.333*r)**2+(z-tz+.173*r)**2;
      if(k>2.47*r*r)continue;
      light=min(light,.31+.69*s(k,.017,2.44*r*r));
    }
    const old=d<26?trail(x,z):0;
    const noise=.57+.14*cos(.213*x+.664*z)+.12*sin(.419*x-.171*z)+.17*cos(.133*x+.311*z);
    const path=s(d,9.61,21.41)*(1-s(pathGap(x,z),.814,2.17+.14*cos(.631*x+.713*z)));
    const bank=x<-20?1-s(shore(x,z),-.113,1.176):0;
    attr.push(light,max(old,path),noise,bank);
  }
  g.setAttribute('garden',new T.Float32BufferAttribute(attr,4));g.computeVertexNormals();
  grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.setScalar(1);grass.anisotropy=low?3:7;grass.needsUpdate=true;
  const soil=new T.MeshStandardMaterial({map:grass,bumpMap:grass,bumpScale:.032,roughness:.874});
  soil.onBeforeCompile=shader=>{
    const decl='varying vec4 turf;varying vec3 glade;\n';
    shader.vertexShader=decl+'attribute vec4 garden;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nturf=garden;glade=position;');
    shader.fragmentShader=decl+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 green=diffuseColor.rgb*mix(vec3(.71,1.04,.79),vec3(1.23,1.031,.84),turf.z);
      vec2 grid=vec2(.88*glade.x+.56*glade.z,-.56*glade.x+.88*glade.z);
      grid*=vec2(1.12,2.34);
      grid.x+=.491*mod(floor(grid.y),2.);
      vec2 seams=min(fract(grid),1.-fract(grid));
      float light=fract(sin(dot(floor(grid),vec2(667.31,441.07)))*127.145);
      float tile=smoothstep(.0,.046,min(seams.x*1.81,seams.y));
      float fine=1.-smoothstep(.14,.751,length(fwidth(grid)));
      vec3 stone=vec3(.566,.421,.322)*(.71+.367*light+.37*diffuseColor.g);
      stone*=mix(1.,.613+.387*tile,fine);
      vec3 sand=mix(vec3(.451,.364,.207),stone,smoothstep(.31,.761,turf.y));
      vec3 color=mix(green,sand,smoothstep(.096,.91,turf.y));
      color=mix(color,vec3(.22,.176,.141)*(.41+diffuseColor.g),turf.w);
      diffuseColor.rgb=color*turf.x;
    `);
  };
  const m=new T.Mesh(g,soil);m.name='Garden paths';m.receiveShadow=true;root.add(m);
}
function grove(low){
  const b=new Bed(),r=seed(715);
  const dark=C(0x193d36),light=C(0xa1be51),sage=C(0x819b42),rim=C(0xcfc875);
  for(let j=0;j<(low?5:7);j++){
    const a=2.399*j,d=.093*r(.471,1.23),h=r(.743,1.249);
    const stem=t=>V(d*(1+t*t)*cos(a),h*t-.127,d*(1+.61*t*t)*sin(a));
    b.tube(stem,t=>.017-.011*t,dark,sage,6,7,.31);
    for(let k=0;k<7;k++){
      const t=.217+.11*k;
      b.tube(u=>stem(t+.009*u),.019-.011*t,rim,dark,5,1,.261);
      if(k<3)continue;
      const angle=a+k*2.44,w=r(.139,.241),p=stem(t);
      const branch=u=>V(cos(angle)*u*w,.14*u-.061*u*u,sin(angle)*u*w).add(p);
      b.tube(branch,u=>.006-.004*u,dark,sage,3,3,.367);
      for(let i=0;i<(low?3:5);i++){
        const v=i/5,q=branch(.37+.63*v),tint=r()>.51?light:sage;
        b.sheet(2,3,(u,v)=>{
          const side=angle+.817*(i%2?1:-1);
          const span=(2*u-1)*(.017*sin(PI*v)),l=.129*v;
          const p=V(l*cos(side)-span*sin(side),.053*sin(PI*v)-.089*v,l*sin(side)+span*cos(side)).add(q);
          return [p,dark.clone().lerp(tint,.337+.663*v),.43+.57*v];
        });
      }
    }
  }
  return b.geometry();
}
function rock(low){
  const b=new Bed(),r=seed(31472);
  const moss=C(0x698144),base=C(0x504555),top=C(0xb5a190),leaf=C(0x99ad58);
  const toe=V(0,-.21,0);
  b.ellipse(toe,V(1.13,.36,1.11),base,10,5);
  for(let j=0;j<4;j++){
    const a=j*2.399,d=j?.627:0,radius=j?.473:.714,h=j?1.17+.43*sin(a):1.937;
    const at=(u,t)=>{
      const angle=TAU*u,warp=.067*cos(5*angle+2.7*t)+.147*cos(3*angle+.791*t);
      const lip=.081*sin(21.14*t+1.13*cos(angle))+.051*cos(17.34*t);
      const k=(1-.193*t-.761*t**12)*radius*(.917+warp+lip);
      const tilt=.16*t+.141*sin(t*PI+.67*a);
      return V(d*cos(a)+k*cos(angle)+tilt,h*t-.383+.061*sin(angle*3+.711*t)*(1-t**4),
        d*sin(a)+k*sin(angle)+.09*sin(t*11.1));
    };
    b.sheet(low?9:13,low?11:17,(u,t)=>{
      const ledge=.861+.058*cos(TAU*u*5);
      return [at(u,t),base.clone().lerp(top,.231+.71*t).lerp(moss,s(t,ledge-.097,ledge))];
    },true);
    for(let k=0;k<(j?4:8);k++){
      const u=k*.3813;
      const p=at(u,.941);
      b.ellipse(p,V(.191,.061,.177),k%2?moss:leaf,6,4);
      if(k%2)continue;
      // A spray of tiny trailing leaves over the water-worn ledges.
      const l=r(.16,.33);
      for(let v=0;v<5;v++){
        const q=at(u,.943-l*v/5);
        b.leaf(q,TAU*u+(v%2?1:-1)*.67,.139,-.113,.049,moss,leaf,0,3);
      }
    }
  }
  return b.geometry();
}
function rockMaterial(art){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.879,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.stoneNoise={value:art.grass};
    const v='varying vec3 vStone;\n';
    shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvStone=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader=v+'uniform sampler2D stoneNoise;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec2 uvStone=vStone.xy+vec2(.57,-.349)*vStone.z;
        float grain=texture2D(stoneNoise,uvStone*.317).g;
        float warp=texture2D(stoneNoise,uvStone*.083).g;
        float vein=pow(.5+.5*sin(vStone.y*13.+warp*5.+sin(vStone.x*3.14)+vStone.z),4.);
        float shade=.651+.417*grain+.16*vein;
        diffuseColor.rgb*=shade;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.186,.039),
          .44*smoothstep(.31,.724,warp)*smoothstep(.29,.721,grain));
      `);
  };
  return mat;
}
function blooms(){
  const b=new Bed();
  const sage=C(0x39723f),tips=C(0xa0bf51),rose=C(0xf47087),pearl=C(0xffede8);
  for(let j=0;j<7;j++)b.leaf(V(0,-.061,0),2.4*j,.211,.231+.117*sin(j*11),.079,sage,tips,.47,3);
  for(let j=0;j<5;j++)b.leaf(V(0,.186,0),TAU*j/5,.151,.15,.121,rose,pearl,.56,3);
  b.ellipse(V(0,.284,0),V(.059,.061,.051),C(0xfebd47),6,4);
  return b.geometry();
}
function skyTemple(root,art){
  const group=new T.Group();group.name='Cloud Palace';group.position.set(13,9,-91);root.add(group);
  const p=art.props.palace;
  p.scale.setScalar(19);p.material.emissiveMap=p.material.map;p.material.emissive.setScalar(.234);
  group.add(p);
  const b=new Bed();
  for(let j=0;j<17;j++){
    const a=j*2.399,d=j?7.317+.81*cos(a*6):0;
    const w=4.79+.714*sin(a);
    b.ellipse(V(d*cos(a),-.271+.673*sin(3*a),d*sin(a)),V(w,1.914+.443*cos(a),w),
      (u,v)=>C(0xe0bed4).lerp(C(0xfff5ee),v),9,6);
  }
  b.build(group,'A bed of clouds',new T.MeshStandardMaterial({vertexColors:true,roughness:.941,emissive:0xe7b6cb,emissiveIntensity:.247}));
  return t=>{group.position.y=9.317+.61*sin(t*.34)};
}
export function land(root,art,state){
  earth(root,art);
  const r=seed(6013),low=art.low,bed=plots(root),wind=softPetals(state.clock);
  const cherry=blossomTrees(root,art.props.sakura,orchard.map(([x,z,h])=>[x,height(x,z)-.147,z,h,r(0,TAU)]),low);
  const hill=skyTemple(root,art);
  bed.add('Bamboo groves',grove(low),wind,bamboo.map(([x,z,h])=>[x,height(x,z),z,h,r(0,TAU)]),low?43:67);
  const dry=rockMaterial(art);
  bed.add('Scholar stones',rock(low),dry,karst.map(([x,z,h])=>[x,height(x,z),z,[h,h*r(1.01,2.47),h],r(0,TAU)]),low?68:94);
  const flowers=[];
  for(let j=0;j<6027;j++){
    const x=r(-97,97),z=r(-101,91),y=height(x,z);
    if(hypot(x,z+5)<5.713||shore(x,z)<1.09||pathGap(x,z)<1.379)continue;
    if(hypot(x-48,z+56)<17||hypot(x-52,z-32)<6.7||hypot(x-7,z-60)<4.727||hypot(x+52,z-57)<3.87)continue;
    flowers.push([x,y-.021,z,r(.27,1.29),r(0,TAU)]);
  }
  bed.add('Hillside camellias',blooms(),wind,flowers,low?12:19);
  return (t,eye,camera)=>{
    cherry(t,eye,camera);hill(t);bed.update(eye,camera);
  };
}

// Subalpine shelter and powder trapped between lowest boughs. The near
// skirts anchor on the existing fir spines, including the bridge grove.
import * as T from 'three';
import {Bed} from './hollow-botany.js?v=forest45';
import {woodland} from './living-forest.js?v=forest45';
import {orchards} from './ranges.js?v=forest45';
import {layers,relief} from './botanic-ground.js';
import {V,C,sin,cos,hypot,abs,min,max,PI,TAU,seed,s,height,pathGap,reach,rink,cove,trees,crags,birches} from './frost-plan.js?v=forest45';

const frost=C(0xc3dffa),light=C(0xf3f9ff);
function drift(near,peak=false){
  const b=new Bed(),slate=C(0x556384);
  const profile=peak?
    [[-.327,.971,slate],[.161,1,slate],[.411,.893,frost],[.631,.767,frost],[.783,.726,light],[.873,.531,light],[.941,.261,light],[.957,.003,light]]:
    [[-.683,.927,slate],[.037,1,slate],[.319,.963,frost],[.453,.889,light],[.561,.714,light],[.647,.391,light],[.679,.002,light]];
  const piece=(k,p,r)=>{
    const n=near?(peak?17:13):8;
    b.sheet(n,profile.length-1,(u,v)=>{
      const a=TAU*u,[t,radius,color]=profile[Math.round(v*(profile.length-1))];
      const g=radius*(.861+.141*cos(3*a+2.39*k)+.093*sin(a*4+v*.79)+.076*cos(a*5+.41));
      const point=V(g*cos(a)-.183*v,t+.087*sin(a*3)*radius+.161*cos(a+k)*g,g*sin(a));
      const tone=color.clone().multiplyScalar(.751+.193*v+.056*cos(a*3));
      return [point.multiply(r).add(p),tone,v];
    },true);
  };
  piece(0,V(),V(1,1,1));
  if(peak){
    piece(1,V(-.574,.081,.213),V(.71,.77,.693));
    piece(2,V(.413,.073,.611),V(.59,.61,.541));
    if(near)piece(3,V(.069,.044,-.631),V(.56,.817,.531));
  }
  return b.geometry();
}
function boulder(art){
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.817});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.granite={value:art.riverArt?.granite||art.grass};
    shader.uniforms.frost={value:art.grass};
    const decl='varying vec3 stonePoint,slope;varying float snowline;\n';
    shader.vertexShader=decl+'attribute float growth;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
      stonePoint=(instanceMatrix*vec4(position,1.)).xyz;
      slope=mat3(instanceMatrix)*normal;snowline=growth;`);
    shader.fragmentShader=decl+'uniform sampler2D granite,frost;\n'+layers+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=stonePoint;
        vec3 n=normalize(slope);
        vec3 w=angles(n);
        float dust=texture2D(frost,turn(p.xz)*.771).r;
        float fold=texture2D(frost,turn(p.xz)*2.316).r;
        float stone=overlap(granite,p*.497,w).g;
        float cap=smoothstep(.471,.617,snowline-.273*stone+.314*(dust-.737)+.131*abs(n.y));
        vec3 powder=vec3(.79,.918,1.)*(.597+.391*dust+.191*fold);
        vec3 gneiss=vec3(.329,.477,.617)*(.174+2.57*stone);
        diffuseColor.rgb=mix(gneiss,powder,cap)*(.414+.617*diffuseColor.rgb);
        float tooth=mix(stone*.067,dust*.031+.011*fold,cap);
      `).replace('#include <normal_fragment_maps>',relief);
  };
  return mat;
}

function branchlets(low){
  const b=new Bed(),rand=seed(97669);
  for(let j=0;j<(low?11:16);j++){
    const y=.097+.211*(j/(low?11:16)),r=rand(.131,.184),a=2.399*j;
    const point=t=>V(cos(a)*t*r,y-.053*t+.061*t*t*t,sin(a)*t*r);
    b.tube(point,v=>.0031-.0027*v,C(0x526381),frost,3,4);
    const crops=[[94,21,128,139,156],[330,17,154,174,414],[155,206,175,194,247],[325,235,157,189,403]];
    for(let k=0;k<(low?4:7);k++){
      const [x,y,w,h,heel]=crops[(j+k)%4];
      const base=point(.074+.71*k/(low?3:6)),angle=a+(k===0?0:.711*(2*(k%2)-1));
      const along=V(cos(angle),rand(-.31,.381),sin(angle));
      const up=V(-sin(angle),.431*cos(j*7+k),cos(angle));
      const size=(.53-.021*k)*r;
      b.sheet(low?1:2,low?2:3,(u,v)=>{
        const d=(u-(heel-x)/w)*w/h;
        const p=base.clone().addScaledVector(up,d*size).addScaledVector(along,v*size);
        p.y+=size*(.27*v*v-.091*d*d);
        return [p,frost.clone().lerp(light,v),v*v*.063,(x+u*w)/512,1-(y+h*(1-v))/512];
      });
    }
  }
  return b.geometry();
}
function firRime(art,state){
  const mat=new T.MeshLambertMaterial({vertexColors:true,alphaTest:.244,map:art.props.fir.needles||null,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.clock=state.clock;
    shader.vertexShader='uniform float clock;attribute float growth;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      float a=clock*.917+.271*instanceMatrix[3].x+.151*instanceMatrix[3].z;
      transformed.y+=growth*.013*sin(a)+growth*.011*cos(a*3.173);`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        normal=normalize(mat3(viewMatrix)*vec3(.057,1.,.021)+normal*.261);`)
      .replace('#include <map_fragment>',`#include <map_fragment>
        float shade=diffuseColor.g;
        vec3 ice=vec3(.577,.814,1.)*(.317+2.13*shade);
        float snow=smoothstep(.011,.131,shade);
        diffuseColor.rgb=mix(diffuseColor.rgb*.671,ice,snow);
        float lod=max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*512.;
        diffuseColor.a*=1.+smoothstep(1.37,14.,lod)*.83;`);
  };
  return mat;
}

export function pines(parent,batch,art,state){
  const rand=seed(9782281),{props,low,at,stamp}=art;
  const positions=trees.map(([x,z,h])=>[x,height(x,z)-.18,z,h,rand(-PI,PI),0xf3fbff]);
  woodland(batch,props.fir,positions,state.clock,low,{snow:true});
  // A second tree line sits beyond the walking boundary. Leave clear
  // saddles at the ridge and above the bridge for the sky ribbons.
  const far=[];
  for(let j=0;j<183;j++){
    const a=2.4*j,r=111+rand(-6,6),x=r*cos(a),z=r*sin(a)-5;
    if(z<-82&&abs(x)<38||hypot(x,z+5)<reach(x,z)+3||cove(x,z)<4.1||sin(a*7)>.891)continue;
    far.push([x,at(x,z)-.64,z,rand(5.31,13.31),rand(-PI,PI),0xcdddf0]);
  }
  woodland(batch,props.fir,far,state.clock,low,{snow:true,hills:true,far:low?87:109});
  const base=[...trees,...orchards.map(([x,z,h])=>[x,z,h*1.34])];
  if(!low)for(const [x,z,h] of orchards)base.push([x+1.32,z,h*.76]);
  const shrouds=[],stones=[];
  for(const [x,z,h] of base){
    const y=at(x,z);
    shrouds.push([x,y-.112,z,[h*rand(.89,1.17),h,h*.951],rand(-PI,PI)]);
    stamp(x,z,h*.213,.733);
    const spread=.111*h;
    stones.push([x,y-.079,z,[spread,spread*rand(.476,.89),spread*.869],rand(0,TAU)]);
  }
  for(const [x,z,h] of birches)stamp(x,z,h*.154,.659);
  batch.add('Rime on lower boughs',branchlets(low),firRime(art,state),shrouds,low?16.93:21.94);
  const snowstone=boulder(art);
  const peaks=crags.map(([x,z,r])=>{
    stamp(x,z,r*1.53,.741);
    return [x,at(x,z)-.183,z,[r,r*rand(.796,1.131),r],rand(0,TAU)];
  });
  batch.add('Glacier outcrops',drift(true,true),snowstone,peaks,low?19:31);
  batch.add('Glacier outcrops',drift(false,true),snowstone,peaks,low?69:87,low?19:31);
  const scatter=(x,z,k,depth)=>{
    if(pathGap(x,z)<1.16+k||rink(x,z)<.671+k||cove(x,z)<.43||hypot(x,z+5)<7) return;
    stamp(x,z,k*1.37,.611);
    stones.push([x,at(x,z)-.039,z,[k*rand(.83,1.177),depth,k*rand(.719,1.249)],rand(0,TAU)]);
  };
  for(let j=0;j<1023;j++){
    const a=2.399*j,d=rand(0,1);
    let x,z,k;
    if(j<271){
      x=-44+cos(a)*(16.74+3.71*d);
      z=-36+sin(a)*(12.31+3.67*d);
      k=rand(.19,.914);
    }else if(j<534){
      x=-70+cos(a)*(21.21+4.71*d);z=18+sin(a)*(18.51+3.7*d);
      k=rand(.21,1.13);
    }else{
      x=rand(-94,94);z=rand(-99,89);k=rand(.24,.83);
      if(abs(x-48)<15&&abs(z+54)<14||hypot(x-56,z-26)<9.4||hypot(x-10,z-55)<9)continue;
    }
    scatter(x,z,k,k*rand(.39,.967));
  }
  batch.add('Blue granite in snow',drift(!low),snowstone,stones,low?21:32);
}

// Both fir stands share a bark scan but have separate materials. Install
// the winter finish once, after the bridge grove has joined this scene.
export function winterBark(parent,art){
  if(!art.props.fir.bark)return;
  const seen=new Set();
  const cover=m=>{
    const mat=m.material;
    if(m.name!=='Fir bark and limbs'||mat?.map!==art.props.fir.bark||seen.has(mat))return;
    seen.add(mat);
    mat.customProgramCacheKey=()=>'winter-fir';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.dust={value:art.grass};
      const decl='varying vec3 treePoint,north;\n';
      shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        treePoint=(instanceMatrix*vec4(position,1.)).xyz;
        north=normalize(mat3(instanceMatrix)*normal);`);
      shader.fragmentShader=decl+'uniform sampler2D dust;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 bark=vMapUv*vec2(1.,.637);
          float coarse=texture2D(dust,bark*.417).r;
          float fine=texture2D(dust,bark*1.81).r;
          float projection=texture2D(dust,treePoint.xy*.471+treePoint.zy*.173).g;
          float face=dot(north,vec3(-.16,.51,.11));
          float ridge=dot(diffuseColor.rgb,vec3(.261,.671,.071));
          float cap=smoothstep(.781,1.107,face+ridge*1.91+.587*coarse+.317*projection+.097*fine);
          vec3 snow=vec3(.419,.67,1.)*(.17+.491*projection+.571*fine);
          diffuseColor.rgb=mix(diffuseColor.rgb*vec3(3.1,3.13,3.47)+vec3(.031,.037,.069),snow,cap);
        `).replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.114;
          #include <opaque_fragment>`);
    };
  };
  for(const m of parent.children)cover(m);
  for(const m of parent.parent?.children||[])cover(m);
}

import * as T from 'three';
import {V,halo} from '../cretaceous/field.js';
import {altitude,routeLength} from './horizon.js?v=lullaby22';

// World metering keeps the grain at one scale across columns, jambs and
// instanced towers. The glaze is warmer on the sunward side of each arch.
const fragment=`
  vec3 p=vPalace;
  float aisle=1.-smoothstep(8.16,9.2,abs(p.z+27.));
  float heightFade=smoothstep(0.,1.23,p.y);
  vec3 localLight=mix(vec3(1.),vec3(.68,.62,.79),aisle);
  float bay=abs(mod(p.z+29.,4.)-2.);
  float column=length(vec2(abs(p.x)-4.89,bay));
  float wall=abs(abs(p.z+27.)-9.);
  float wallEnd=length(vec2(max(0.,2.8-abs(p.x)),wall));
  float foot=mix(.55,1.,smoothstep(.36,1.43,column))*mix(.45,1.,smoothstep(.29,1.51,wallEnd));
  float floorLight=mix(foot,1.,heightFade);
  #ifdef VALE_MASONRY
    float shade=dot(texture2D(map,vVein).rgb,vec3(.23,.52,.25));
    float band=1.-smoothstep(.04,.68,abs(mod(p.y-.65,1.78)-.89));
    localLight*=mix(vec3(.49,.28,.36),vec3(.98,1.,1.),smoothstep(-.14,1.24,p.y));
    localLight*=.49+.83*shade+.051*band;
    float relief=.031*sin(p.z*2.3+p.x*2.4+sin(4.*p.y+shade));
    localLight+=vec3(.045+relief,.019+relief,.006);
    float course=(p.y+.11)/.697;
    vec2 bond=vec2((p.x+.79*p.z)*.735+floor(course)*.5,course);
    vec2 edge=abs(fract(bond)-.5);
    float block=1.-smoothstep(.489,.498,max(edge.x,edge.y));
    float bevel=smoothstep(.473,.489,max(edge.x,edge.y))*block;
    float stones=smoothstep(.069,.34,p.y)*(1.-smoothstep(.017,.12,length(fwidth(p))));
    float blockShade=sin(dot(floor(bond),vec2(213.03,-29.41)))*.025;
    localLight*=1.+stones*(.095*bevel-.106*(1.-block)+blockShade);
    // Occlusion under the galleries and an amber pool at each sconce.
    float facade=1.-smoothstep(.62,2.,wall);
    float cornice=exp(-abs(p.y-10.936)*2.8);
    float archShadow=1.-smoothstep(.31,.85,abs(abs(p.x)-3.29));
    localLight*=1.-.24*facade*cornice-.19*facade*archShadow*(1.-smoothstep(3.7,4.9,p.y));
    vec3 lamp=vec3(abs(p.x)-4.096,p.y-2.27,p.z+17.12);
    localLight+=vec3(1.04,.416,.086)*exp(-dot(lamp,lamp)*.75);
  #endif
  // Soft projections of the four lights down the west arcade. The blue
  // and rose panes transmit a short pool of colored light onto the runner.
  float angle=p.z+27.-.57*p.x+.43*p.y;
  float u=mod(angle+2.,4.)-2.;
  float nearFloor=1.-smoothstep(.13,2.31,p.y);
  float taper=length(vec2(u,(p.x+1.)*.27));
  float shaft=(1.-smoothstep(1.25,1.71,taper))*aisle*nearFloor;
  float muntin=.29+.71*smoothstep(.05,.16,abs(abs(u)-.8));
  vec3 pane=mix(vec3(.32,.65,.82),vec3(.94,.46,.29),smoothstep(-.81,.76,u));
  localLight+=shaft*muntin*pane;
  vec3 spill=vec3(1.05,.49,.26)*(1.-smoothstep(.8,3.82,bay))*aisle;
  localLight+=spill*(1.-smoothstep(1.,5.,abs(p.x)))*(.17+.46*smoothstep(5.,9.,p.y));
  diffuseColor.rgb*=localLight*floorLight;
`;

export function courtLight(parent,stone){
  stone.wrapS=stone.wrapT=T.RepeatWrapping;
  stone.colorSpace=T.SRGBColorSpace;stone.anisotropy=4;
  const done=new Set();
  parent.traverse(node=>{
    const m=node.material;
    if(!m||done.has(m)||!m.userData.masonry&&!m.userData.pavement)return;
    done.add(m);
    if(m.userData.masonry){m.map=stone;m.defines={...m.defines,VALE_MASONRY:1}}
    m.customProgramCacheKey=()=>m.userData.masonry?'courtyard-wall':'courtyard-floor';
    m.onBeforeCompile=shader=>{
      const vars='varying vec3 vPalace; varying vec2 vVein;\n';
      shader.vertexShader=vars+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec4 site=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          site=instanceMatrix*site;
        #endif
        vPalace=(modelMatrix*site).xyz+vec3(0.,-${altitude.toFixed(1)},${routeLength.toFixed(1)});
        vVein=vec2(vPalace.x+.67*vPalace.z,vPalace.y+.23*vPalace.z-.43*vPalace.x)*.32;
      `);
      shader.fragmentShader=vars+shader.fragmentShader.replace('#include <map_fragment>',
        (m.userData.masonry?'':'#include <map_fragment>\n')+fragment);
    };
  });
}

export function candlelight(parent){
  const stars=[];
  for(const z of [-23.02,-30.95]){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;stars.push(1.485*Math.sin(a),6.33,z+1.485*Math.cos(a));
    }
    stars.push(0,4.69,z);
  }
  for(const k of [-1,1])for(let j=0;j<5;j++)stars.push(k*5.35,3.035,13.82-5.4*j);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  const m=new T.PointsMaterial({map:halo([[0,1],[.09,.93],[.23,.46],[.45,.154],[1,0]]),size:2.42,
    color:0xffc680,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const glares=new T.Points(g,m);parent.add(glares);
  return (t,ring)=>{
    m.opacity=.59+.07*Math.sin(6*t)+.34*ring;
    m.size=2.43+.09*Math.cos(5*t)+1.35*ring;
  };
}

import * as T from 'three';
import {V,halo} from '../cretaceous/field.js';
import {altitude,routeLength} from './horizon.js?v=rose62';
import {gateZ} from './estate-plan.js?v=vista25';
import {cherries,borders,urns,towers,lampLift,lampSide,urnSide,postX,postDepth} from './gate-plan.js?v=gate63';

// Only the marble receives these short, soft shadows. Compute the profile
// once from the same footprints used to place the stone and the planting.
const shadeAt=[
  ...urns.map(([z,size])=>[urnSide,z,.447*size]),
  ...cherries.map(([x,z,,,r])=>[x,z,r*1.05]),
  ...borders.map(([x,z,a,b])=>[x,z,1.05*a,1.05*b]),
  [towers[1][0],towers[1][2],2.53],[postX,gateZ+postDepth,.514]
].map(([x,z,a,b=a])=>
  `gap=min(gap,(length((ground-vec2(${x.toFixed(4)},${z.toFixed(4)}))/vec2(${a.toFixed(4)},${b.toFixed(4)}))-1.)*${Math.min(a,b).toFixed(4)});`
).join('\n');

// World metering keeps the grain at one scale across columns, jambs and
// instanced towers. The glaze is warmer on the sunward side of each arch.
const fragment=`
  vec3 p=vPalace;
  float aisle=1.-smoothstep(8.16,9.2,abs(p.z+27.));
  float heightFade=smoothstep(0.,1.23,p.y);
  vec3 localLight=mix(vec3(1.),vec3(.68,.62,.79),aisle);
  float bay=abs(mod(p.z+29.,4.)-2.);
  float column=length(vec2(abs(p.x)-4.906,bay));
  float wall=abs(abs(p.z+27.)-9.);
  float wallEnd=length(vec2(max(0.,2.8-abs(p.x)),wall));
  float foot=mix(1.,mix(.55,1.,smoothstep(.36,1.43,column)),aisle)*mix(.45,1.,smoothstep(.29,1.51,wallEnd));
  float floorLight=mix(foot,1.,heightFade);
  // Contact shadow along the stone skirting, including the rounded bases
  // and the return across each end wall. It fades before reaching the sill.
  float distanceToFoot=min(4.719-abs(p.x),min(column-.53,wallEnd-.765));
  floorLight*=1.-.43*aisle*(1.-smoothstep(-.03,.27,distanceToFoot))*(1.-smoothstep(.04,.29,p.y));
  #ifdef VALE_VELVET
    float edging=abs(fract(vMapUv.y+.5)-.5);
    float weave=sin(p.x*439.-cos(196.*p.z))*.5+.5;
    float fidelity=1.-smoothstep(.002,.021,length(fwidth(p)));
    float seam=1.-smoothstep(.008,.01+fwidth(edging),edging);
    vec3 bind=mix(vec3(.195,.025,.061),vec3(1.,.69,.286),
      (.73+.26*fidelity*weave)*(1.-smoothstep(.0007,.0024+fwidth(edging),abs(edging-.0046))));
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.+(weave-.5)*.07*fidelity),bind,
      seam*(1.-smoothstep(1.495,1.565,abs(p.x))));
  #endif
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
    vec3 lamp=vec3(abs(p.x),p.y,p.z)-vec3(${lampSide},${(2.271+lampLift).toFixed(4)},${(gateZ+postDepth+.924).toFixed(4)});
    localLight+=vec3(1.04,.416,.086)*exp(-dot(lamp,lamp)*.75);
  #endif
  #ifndef VALE_MASONRY
    if(p.z>-18.1&&p.z< -7.68&&abs(p.x)>2.12){
      vec2 ground=vec2(abs(p.x),p.z);
      float gap=2.;
      ${shadeAt}
      float shade=.53*(1.-smoothstep(-.08,.19,gap))+.235*(1.-smoothstep(.01,.683,gap));
      localLight*=1.-shade*vec3(.965,1.,.81);
    }
    // Follow the slanting light back to the arcade. The rosette, leaves
    // and clear panels line up across the marble and the silk runner.
    if(aisle>.001){
      float h=(4.98-p.x)*.649+p.y;
      float slant=p.z+.658*h;
      vec2 pane=vec2(fract((slant+35.)*.25),(h-.8)/4.32);
      float bank=1.-smoothstep(7.64,8.13,abs(slant+27.));
      float frame=smoothstep(.021,.105,pane.y)*(1.-smoothstep(.876,.997,pane.y));
      float edge=smoothstep(.023,.117,min(pane.x,1.-pane.x));
      float bar=.39+.61*smoothstep(.009,.029,abs(abs(pane.x-.5)-.2025));
      vec4 paint=texture2D(roseWindow,pane,1.55);
      vec3 paneTint=mix(vec3(.84,.86,1.),pow(paint.rgb,vec3(1.41)),.81+.19*paint.a);
      float focus=bank*frame*edge*aisle;
      localLight*=mix(1.,.41,focus);
      localLight+=focus*bar*(paneTint*1.52+.093);
    }
  #endif
  vec3 spill=vec3(1.05,.49,.26)*(1.-smoothstep(.8,3.82,bay))*aisle;
  localLight+=spill*(1.-smoothstep(1.,5.,abs(p.x)))*(.17+.46*smoothstep(5.,9.,p.y));
  diffuseColor.rgb*=localLight*floorLight;
`;

export function courtLight(parent,stone,glass){
  stone.wrapS=stone.wrapT=T.RepeatWrapping;
  stone.colorSpace=T.SRGBColorSpace;stone.anisotropy=4;
  const done=new Set();
  parent.traverse(node=>{
    const m=node.material;
    if(!m||done.has(m)||!m.userData.masonry&&!m.userData.pavement)return;
    done.add(m);
    if(m.userData.masonry){m.map=stone;m.defines={...m.defines,VALE_MASONRY:1}}
    if(m.userData.runner)m.defines={...m.defines,VALE_VELVET:1};
    m.customProgramCacheKey=()=>m.userData.masonry?'courtyard-wall':m.userData.runner?'courtyard-loom':'courtyard-floor';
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
      if(!m.userData.masonry){
        shader.uniforms.roseWindow={value:glass};
        shader.fragmentShader='uniform sampler2D roseWindow;\n'+shader.fragmentShader;
      }
      shader.fragmentShader=vars+shader.fragmentShader.replace('#include <map_fragment>',
        (m.userData.masonry?'':'#include <map_fragment>\n')+fragment);
    };
  });
}

export function candlelight(parent){
  const stars=[];
  for(const z of [-23,-31]){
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

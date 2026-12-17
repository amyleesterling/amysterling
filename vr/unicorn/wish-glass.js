// One drawing in metres for the eight arched lights in the hall.
// The floor samples this same glass along a ray through each window.
import * as T from 'three';
import {TAU,texture} from '../cretaceous/field.js';

import {bays,lightSpring,lightRise} from './wish-plan.js?v=rose62';
const {PI,sin,cos}=Math;
function paintWindow(c,w,h){
  c.translate(w*.5,h);c.scale(w/4,-h/4.32);c.translate(0,-.8);
  c.lineCap=c.lineJoin='round';
  const wash=(a,b,...colors)=>{
    const g=c.createLinearGradient(0,a,0,b);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  };
  const solder=(colour,width=1)=>{
    if(colour){c.fillStyle=colour;c.fill()}
    c.strokeStyle='#362865c9';c.lineWidth=.041*width;c.stroke();
    c.strokeStyle='#f6b551';c.lineWidth=.026*width;c.stroke();
    c.strokeStyle='#ffffda';c.lineWidth=.009*width;c.stroke();
  };
  const bead=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);solder(color,.71);
  };
  function arch(d){
    c.beginPath();c.moveTo(d,.8);c.lineTo(d,lightSpring);
    c.ellipse(0,lightSpring,d,lightRise*d,0,0,PI);
    c.lineTo(-d,.8);c.closePath();
  }
  arch(1.97);c.clip();
  // Clear centres let the cloud bank and the spires beyond show through.
  solder(wash(.8,5,'#773a99e0','#21a1c58b','#a7f9ff59','#9f78dcc5','#41439ddc'));
  arch(1.712);solder(wash(.8,5,'#7be1fec2','#b2f5ff38','#e8fcff38','#61bbf7ab'));
  arch(1.582);solder(null,.6);
  for(let i=-9;i<=9;i++){
    const a=i*PI/20;
    bead(1.845*sin(a),lightSpring+1.761*cos(a),i%2?.041:.073,i%2?'#fff5b7':'#ffc6dd');
  }
  for(const k of [-1,1]){
    c.save();c.scale(k,1);
    c.beginPath();c.moveTo(0,1.04);c.bezierCurveTo(.78,1.04,.13,2.47,.84,2.83);
    c.bezierCurveTo(1.65,3.26,1.16,4.15,.95,4.56);
    c.bezierCurveTo(1.89,3.93,1.82,2.96,1.17,2.63);
    c.bezierCurveTo(.56,2.31,1.04,1.32,0,1.04);
    solder(wash(1,4.56,'#24a995ce','#68edebbe','#a3c7ff92','#f1a6edd7'));
    // The paired leaves wrap around a raised filigree stem.
    for(const [x,y,r,b] of [[.81,2.61,.89,.63],[.4,1.28,.88,.88],[.78,1.71,-.91,.96],[1.63,1.09,.6,.84]]){
      c.save();c.translate(x,y);c.rotate(r);c.scale(b,b);
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-.295,.358,-.106,.813,.087,.971);
      c.bezierCurveTo(.11,.705,.409,.342,0,0);
      solder(wash(0,.94,'#0a85aaa1','#63f1d7c7','#fffab4d2'),.91);
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.05,.533,.087,.971);solder(null,.53);
      c.restore();
    }
    for(let i=0;i<=7;i++)bead(1.84,1.103+i*.254,i%2?.078:.053,i%2?'#89fff1':'#ffbedd');
    for(let j=0;j<3;j++){
      c.save();c.translate(.74+j*.39,2.86-.18*j);c.rotate(.12);
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.316,.37,.107,.581,0,.916);
      c.bezierCurveTo(-.128,.557,-.271,.39,0,0);
      solder(wash(0,.87,'#fff2a0db','#ff8eb3bc','#ffcce7b3'),.85);
      c.restore();
    }
    c.restore();
  }
  bead(0,1.04,.056,'#ffd486');
  // A star rose around the existing carved pink drop.
  c.translate(0,3.787);
  for(let k=0;k<12;k++){
    c.rotate(TAU/12);
    c.beginPath();c.moveTo(0,.19);
    c.bezierCurveTo(.232,.462,.11,.694,0,k%2?.838:.998);
    c.bezierCurveTo(-.109,.708,-.211,.44,0,.19);
    solder(wash(.18,.915,'#fff6a0ef',k%2?'#ff9bcfe4':'#ac9dffda','#f9eeffd1'),.9);
    bead(0,.553,.049,'#fff5c3');
  }
  bead(0,0,.235,'#ef708e');bead(0,0,.115,'#ffec9a');
}
export function arcades(root,low){
  const map=texture(low?1024:1600,low?1104:1728,paintWindow);
  map.anisotropy=8;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,
    side:T.DoubleSide,toneMapped:false,alphaTest:.025});
  mat.forceSinglePass=true;
  // Striations in rolled glass are fixed to each pane. Only the glancing
  // reflection changes with eye position. Keep the leading sharp at all
  // distances and suppress the fine bands before they can shimmer in XR.
  mat.onBeforeCompile=shader=>{
    const varying='varying vec3 lightView;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nlightView=-mvPosition.xyz;');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 mm=vMapUv*vec2(4.,4.32);
      float d=length(fwidth(mm));
      float lens=sin(mm.x*20.+2.*sin(mm.y*6.21+mm.x*7.1));
      float wave=sin(mm.y*36.+.41*lens+sin(mm.x*4.6));
      float flake=cos(mm.y*116.+sin(63.*mm.x)+4.*wave);
      float sheen=sin(47.*mm.x+.82*wave+1.07*lens+mm.y*10.5);
      float ripple=(.38*lens+.39*wave+.23*sheen)*(1.-smoothstep(.017,.082,d));
      vec3 eye=normalize(lightView);
      vec3 face=normalize(cross(dFdx(lightView),dFdy(lightView)));
      float edge=1.-min(1.,abs(dot(eye,face)));
      float caustic=pow(clamp(ripple,0.,1.),4.);
      vec3 foil=mix(vec3(.26,.63,.91),vec3(1.,.73,.39),.5+.5*sheen);
      float seed=flake*(1.-smoothstep(.006,.032,d));
      diffuseColor.rgb*=1.+.143*ripple+.033*seed;
      diffuseColor.rgb+=foil*(.29*caustic+.32*edge*edge);
      diffuseColor.a=mix(diffuseColor.a,1.,(.20*caustic+.22*edge)*smoothstep(.04,.39,diffuseColor.a));
    `);
  };
  const panes=new T.InstancedMesh(new T.PlaneGeometry(4,4.32),mat,bays.length*2);
  let i=0;
  for(const z of bays)for(const side of [-1,1]){
    const frame=new T.Matrix4().makeRotationY(-PI/2).setPosition(5.06*side,2.96,z);
    panes.setMatrixAt(i++,frame);
  }
  panes.name='Glass of the eight wishes';root.add(panes);
  return map;
}

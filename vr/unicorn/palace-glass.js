// One leaded window for the seven towers. Build it once at the aspect
// ratio of the tall panes. Mapping the actual ellipse vertices preserves
// both the straight lead lines and the curvature of the crown of glass.
import * as T from 'three';
import {texture,TAU,V} from '../cretaceous/field.js';
import {finishMaterial} from './finishes.js?v=opal5';
import {champagne,gold,pearl,teal,rose} from './ornaments.js?v=opal5';
import {gateZ,exitZ} from './estate-plan.js?v=vista25';
const {sin,cos,PI}=Math;

function jewelGlass(){
  const glass=texture(384,1152,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w*.48,w*.48);
    c.lineWidth=.033;c.lineCap=c.lineJoin='round';
    function grad(y0,y1,a,b){
      const g=c.createLinearGradient(0,y0,0,y1);
      g.addColorStop(0,a);g.addColorStop(1,b);return g;
    }
    function solder(fill,width=1){
      if(fill){c.fillStyle=fill;c.fill()}
      c.strokeStyle='#152e65';c.lineWidth=.064*width;c.stroke();
      c.strokeStyle='#e9a45c';c.lineWidth=.041*width;c.stroke();
      c.strokeStyle='#fff1ac';c.lineWidth=.016*width;c.stroke();
    }
    const dot=(x,y,r,color)=>{
      c.beginPath();c.arc(x,y,r,0,TAU);solder(color,.74);
    };
    c.fillStyle='#122556';c.fillRect(-2,-4,4,8);
    c.beginPath();c.ellipse(0,0,.978,2.936,0,0,TAU);
    solder(grad(-2.93,2.93,'#232378','#1677a8'),1.3);
    for(let j=0;j<2;j++){
      c.save();c.rotate(PI*j);
      c.beginPath();c.moveTo(0,-2.89);
      c.bezierCurveTo(.6,-2.36,.94,-1.28,0,-.48);
      c.bezierCurveTo(-.94,-1.28,-.6,-2.36,0,-2.89);
      solder(grad(-2.76,-.68,'#4535ac','#21d3d0'));
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        c.beginPath();c.moveTo(0,-2.52);
        c.bezierCurveTo(.08,-1.66,.61,-1.83,.754,-.68);
        c.bezierCurveTo(.19,-.89,.098,-1.17,0,-1.34);c.closePath();
        solder(grad(-2.4,-.68,'#0d367c','#3491c9'));
        c.beginPath();c.moveTo(.834,-.09);
        c.bezierCurveTo(.273,-.8,.207,-1.14,.163,-1.43);
        c.bezierCurveTo(.673,-1.15,.823,-.79,.834,-.09);
        solder(grad(-1.55,0,'#427cdc','#47d9cb'),.77);
        c.restore();
      }
      c.beginPath();c.moveTo(0,-2.45);
      c.quadraticCurveTo(.35,-1.98,0,-1.467);
      c.quadraticCurveTo(-.35,-1.98,0,-2.45);
      solder(grad(-2.42,-1.43,'#fa9aaa','#765be8'),.93);
      dot(0,-1.02,.099,'#fffac4');
      c.restore();
    }
    c.beginPath();c.ellipse(0,0,.796,2.765,0,0,TAU);solder(null,.7);
    dot(0,0,.753,grad(-.7,.8,'#142f80','#256ca6'));
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      c.beginPath();c.moveTo(0,-.678);
      c.bezierCurveTo(.19,-.55,.254,-.318,0,-.072);
      c.bezierCurveTo(-.254,-.318,-.19,-.55,0,-.678);
      solder(grad(-.66,-.16,i%2?'#9ef1ff':'#58ebd1',i%2?'#396bcc':'#136aa9'),.8);
    }
    dot(0,0,.194,'#bf425f');dot(-.021,-.018,.113,'#ffb3ba');
    for(let j=0;j<44;j++){
      const a=(j+.5)*TAU/44;
      dot(.89*sin(a),2.84*cos(a),.056,j%2?'#9ee5e4':'#fff2b0');
    }
  });
  glass.anisotropy=4;
  return glass;
}

function polish(m,vars,vertex,fragment,key,clock){
  const initial=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'palace-'+key;
  m.onBeforeCompile=function(shader,renderer){
    initial.call(this,shader,renderer);
    if(clock)shader.uniforms.breeze=clock;
    shader.vertexShader=vars+'\n'+shader.vertexShader
      .replace('#include <project_vertex>',vertex+'\n#include <project_vertex>');
    shader.fragmentShader=vars+'\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',fragment+'\n#include <opaque_fragment>');
  };
}

// Bright lead channels catch the sky. Fine glass colours change with
// the view direction as the carriage passes the seven towers.
export function spireLight(parts){
  const clock={value:0};
  for(const mesh of parts.children){
    const m=mesh.material;
    if(m.userData.finish==='pane'){
      m.map=jewelGlass();
      polish(m,'varying vec2 vPanel;',`
        float aWindow=6.2831853*uv.x;
        vPanel=.5+.48*uv.y*vec2(cos(aWindow),sin(aWindow));
      `,`
        vec3 jewels=texture2D(map,vPanel).rgb;
        float bloom=.16+.84*pow(max(0.,1.-length(vPanel-.5)*1.86),1.64);
        float ray=.47+.53*sin(9.*gloss.y+.68*sin(vPanel.x*15.));
        outgoingLight=(.82+.27*bloom+.34*ray)*jewels*vec3(.91,.96,1.)+
          vec3(.042,.131,.208)*(.42*rim+.45*ray)+
          vec3(1.,.87,.62)*(.32*key+.09*strip)+.047*outgoingLight;
      `,'glass');
    }
    if(m.userData.finish==='silk'){
      polish(m,'uniform float breeze;',`
        float flutter=6.56*uv.x-.99*uv.y-breeze*2.74;
        #ifdef USE_INSTANCING
          flutter+=dot(instanceMatrix[3].xz,vec2(.51,.92));
        #endif
        transformed.z+=uv.x*(.22*sin(flutter)+.103*cos(flutter*1.55));
        transformed.y+=uv.x*.11*sin(flutter*.932);
      `,`
        vec2 needle=min(vCraft,1.-vCraft);
        float braid=1.-smoothstep(.024,.052,min(needle.y,needle.x*1.8));
        vec2 jewel=(vCraft-vec2(.286,.5))*vec2(1.72,1.);
        float lily=1.-smoothstep(.162,.218,length(jewel)-.061*cos(5.*atan(jewel.x,jewel.y)));
        outgoingLight=mix(outgoingLight,vec3(1.,.733,.27),max(braid,lily)*.87);
      `,'pennon',clock);
    }
  }
  return time=>clock.value=time;
}

export function embroidery(parts){
  for(const mesh of parts.children)if(mesh.material.userData.finish==='silk'){
    polish(mesh.material,'','',`
      vec2 brocade=vCraft;
      float u=min(brocade.x,1.-brocade.x),v=min(brocade.y,1.-brocade.y);
      float hem=min(u,3.*v);
      float relief=1.-smoothstep(.012,.025,abs(hem-.061));
      float trimming=1.-smoothstep(.006,.016,abs(hem-.106));
      vec2 stitch=vec2(14.*u,50.*brocade.y);
      float fleur=sin(stitch.x)*sin(stitch.y+.86*cos(stitch.x));
      float weft=1.-smoothstep(.25,1.5,length(fwidth(stitch)));
      float border=1.-smoothstep(.023,.055,abs(u-.175-.048*sin(39.*brocade.y)));
      outgoingLight*=.78+.14*weft*fleur+.077*sin(25.*brocade.x);
      outgoingLight+=vec3(.31,.035,.09)*weft*smoothstep(.47,.82,fleur);
      outgoingLight=mix(outgoingLight,vec3(1.,.601,.157)+vec3(.31)*strip,
        max(relief,max(trimming*.87,border*.54*weft)));
    `,'brocade');
  }
}

export function gallery(b,z,sign){
  // Carved wreaths rise from the two pennon rods, framing the heraldic
  // flight team. Both sides of the hall look out over the same kingdom.
  for(const k of [-1,1]){
    const x=k*2.986;
    const place=(u,y,h)=>V(x+k*u,9.267+y,z+sign*h);
    const frame=(a,r=1,h=0)=>place(r*1.3*cos(a),r*1.444*sin(a),h);
    b.cloth('panel',(u,v)=>v<.87?0x20528b:0x10799c,(u,v)=>frame(u*TAU,v,.011+.011*v),40,4,true);
    for(const [r,h,w] of [[1,.048,.063],[.946,.061,.023],[1.074,.027,.018]]){
      b.strand('gilt',champagne,w,t=>frame(t*TAU,r,h),40,6);
    }
    for(let j=0;j<22;j++){
      const a=(j+.5)*TAU/22;
      const p=frame(a,1.038,.082);
      b.bead('gilt',j%2?pearl:gold,p.x,p.y,p.z,.031,.068,.036,[0,0,k*a],6);
    }
    for(const signY of [-1,1]){
      b.gem(signY>0?teal:rose,x,9.267+1.46*signY,z+sign*.121,.116,.195,.108);
    }
    for(const side of [-1,1]){
      const stem=t=>place(side*(.428+.744*t+.148*sin(10*t)),1.618-.63*t-.1*sin(6.25*t),.092);
      b.strand('gilt',gold,.026,stem,17,4);
      for(let j=0;j<5;j++){
        const p=stem((j+.4)/5);
        b.bead('gilt',champagne,p.x,p.y,p.z,.067,.132,.024,[0,0,.91*k*side],7);
      }
    }
  }
}

export function stonePair(root,mesh){
  if(!mesh)return;
  const geo=mesh.geometry;
  const p=geo.attributes.position;
  // Preserve the shape of the muscles when engraving a shallow relief.
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*3.3);
  geo.computeVertexNormals();
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)/3.3);
  mesh.material.dispose();
  const leaf=finishMaterial('gilt');leaf.roughness=.322;leaf.metalness=.46;
  const plaque=new T.Group();
  plaque.name='The two guardians';
  const pair=new T.Mesh(geo,leaf);
  plaque.add(pair);
  // Project a shadow of the same silhouette onto the enamel without
  // moving the sun's near shadow map away from the path.
  const shade=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x142e5c,side:T.DoubleSide}));
  shade.scale.z=.015;
  shade.position.set(-.032,-.041,-.008);
  shade.name='Carved shadow';plaque.add(shade);
  root.add(plaque);
  // The two outer walls face away from each other. The near carving
  // can therefore serve both gates, with no extra draw inside the hall.
  return eye=>{
    const front=eye.z>=gateZ+.59;
    plaque.visible=front||eye.z<=exitZ-.59;
    if(!plaque.visible)return;
    const z=front?gateZ+.649:exitZ-.649;
    plaque.position.z=z;plaque.rotation.y=front?0:PI;
    shade.position.x=front?-.032:.032;
    shade.visible=(eye.z-z)**2+eye.x**2+(eye.y-9.27)**2<38**2;
  };
}

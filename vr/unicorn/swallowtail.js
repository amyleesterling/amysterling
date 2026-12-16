// A blue swallowtail follows the garden route. Four hinged, cambered
// membranes use the same markings on both sides, with a delayed hind stroke.
import * as T from 'three';
import {V,C,TAU,Garden,add,group,texture} from '../cretaceous/field.js';
import {gardenFlight,wingspan} from './butterfly-route.js?v=peacock15';
const {PI,cos,sin,min,max}=Math;
const {smoothstep:s}=T.MathUtils;

function wingSilk(hind){
  const map=texture(768,768,c=>{
    c.scale(7.68,7.68);
    const boundary=new Path2D(hind?
      'M 1 18 C 27 -2 65 6 83 27 Q 83 38 75 41 Q 77 52 68 56 Q 67 65 61 67 C 58 75 68 95 64 96 C 59 96 55 75 49 68 Q 40 73 33 67 Q 22 68 17 57 Q 7 55 5 43Z':
      'M 2 76 C 18 30 81 3 97 5 C 98 17 92 23 92 31 Q 92 43 85 47 Q 85 58 78 62 Q 78 71 68 74 C 53 89 26 93 2 86Z');
    const g=c.createRadialGradient(1,hind?17:82,1,1,hind?17:82,hind?71:108);
    const stops=hind?['#242253','#494ec9','#35d2eb','#52f4d9','#7a60d9','#22184e']:
      ['#28174d','#4344bc','#109cdd','#66fae9','#6aa3f1','#261951'];
    stops.forEach((a,i)=>g.addColorStop([0,.21,.45,.66,.81,1][i],a));
    c.fillStyle=g;c.fill(boundary);c.save();c.clip(boundary);
    const ends=hind?[[73,20],[81,32],[73,44],[62,57],[53,65],[38,64],[24,62],[13,50]]:
      [[96,10],[92,25],[88,39],[80,54],[74,65],[60,78],[43,83],[23,85]];
    c.lineCap='round';
    const origin=hind?[1,17]:[1,83];
    for(const [j,[x,y]] of ends.entries()){
      const midx=x*.47,y0=origin[1],midy=y0+(y-y0)*.49+(hind?-3:5);
      c.beginPath();c.moveTo(...origin);c.quadraticCurveTo(midx,midy,x,y);
      c.strokeStyle='#2f227fbf';c.lineWidth=j===0?2.5:.91;c.stroke();
      c.translate(0,-.87);c.strokeStyle='#c3ffff99';c.lineWidth=.62;c.stroke();c.translate(0,.87);
      for(let k=0;k<6;k++){
        const f=.12+k*.13;
        c.globalAlpha=.16+(k%3)*.08;c.fillStyle='#ddffff';
        const px=x*f,py=y0+(y-y0)*f;
        c.beginPath();c.arc(px,py+.55+sin(j+k*7),.45+.2*cos(j+k),0,TAU);c.fill();
      }
      c.globalAlpha=1;
    }
    c.lineWidth=hind?13:15;c.strokeStyle='#291849';c.stroke(boundary);
    c.restore();c.lineWidth=1.36;c.strokeStyle='#ffc76e';c.stroke(boundary);
    function oval(x,y,w,h,color,angle=0){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill();
    }
    if(hind){
      for(const [x,y,k] of [[59,52,1],[30,52,.52],[70,33,.43]]){
        oval(x,y,8.7*k,9*k,'#261244');oval(x,y,7.3*k,7.5*k,'#ff9c95');
        oval(x,y,5.3*k,5.6*k,'#ffedac');oval(x,y,4.1*k,4.3*k,'#47177a');
        oval(x-.5*k,y-k,2.8*k,2.6*k,'#326fe4');oval(x-1.6*k,y-2.7*k,1*k,1*k,'#edffff');
      }
    }else{
      for(const [x,y,w,h] of [[80,19,7,2],[73,29,9,3.4],[73,44,6,3.2],[70,56,4,2],[54,71,3.6,2]]){
        oval(x,y,w,h,'#fff2c8',-.53);oval(x+w*.27,y-.43,.58*w,.68*h,'#ffa9bd',-.53);
      }
    }
    for(const [x,y] of ends.slice(1)){
      oval(x,y,1.79,1.83,'#ffd899');oval(x+.36,y-.34,1,1,'#fffbe6');
    }
  });
  map.anisotropy=4;
  const m=new T.MeshStandardMaterial({map,metalness:.17,roughness:.33,side:T.DoubleSide,alphaTest:.41,alphaToCoverage:true});
  m.customProgramCacheKey=()=>'wing-sheen-1';
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float facing=abs(dot(normalize(normal),normalize(vViewPosition)));
      float sheen=pow(1.-facing,1.6)*.28;
      outgoingLight+=diffuseColor.rgb*.34+sheen*vec3(.6,.44,1.);
      #include <opaque_fragment>
    `);
  };
  return m;
}
function membrane(hind){
  const g=new T.PlaneGeometry(1,1,20,17),p=g.attributes.position;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j)+.5,y=.5-p.getY(j);
    p.setXYZ(j,x*(hind?.88:1),.095*sin(x*PI)*sin(y*PI)-.072*x*x+(hind?-.045:0),y*(hind?.956:.84)-(hind?.094:.716));
  }
  g.computeVertexNormals();return g;
}
function body(p){
  const model=new Garden();
  function oval(x,y,z,w,h,l,c){
    model.grid(18,14,(u,v)=>{
      const a=u*TAU,b=PI*v;
      return [V(x+w*cos(a)*sin(b),y+h*sin(a)*sin(b),z-l*cos(b)),C(c).multiplyScalar(.84+.16*sin(b))];
    });
  }
  oval(0,0,-.119,.076,.078,.081,0x29143d);
  oval(0,0,.023,.064,.079,.126,0x633079);
  for(let i=0;i<7;i++){
    const r=.046-.0048*i;
    oval(0,-.01,.144+.046*i,r,r,.048,i%2?0xdf9964:0x382653);
  }
  for(const side of [-1,1]){
    oval(side*.053,.018,-.156,.032,.036,.036,0x0b0a20);
    oval(side*.063,.036,-.177,.012,.012,.012,0x75f6ff);
    let a=V(0,0,-.1);
    for(let j=1;j<=9;j++){
      const u=j/9,b=V(side*(.055+.136*u),.18*u+.06*sin(PI*u),-.124-.228*u);
      model.stem(a,b,.009,.008,0x271133);a=b;
    }
    oval(a.x,a.y,a.z,.024,.024,.034,0xfcc561);
    for(let i=0;i<3;i++){
      const knee=V(side*.072,-.064,-.074+i*.056);
      model.stem(V(0,0,0),knee,.009,.007,0x281939);
      model.stem(knee,V(side*.1,-.112,-.093+i*.088),.007,.003,0x281939);
    }
  }
  model.build(p);
}
export function swallowtail(parent){
  const root=group(parent),bug=group(root),wings=[];
  root.visible=false;root.name='Blue swallowtail';
  body(bug);
  for(const hind of [false,true]){
    const g=membrane(hind),m=wingSilk(hind);
    for(const side of [-1,1]){
      const hinge=group(bug,.025*side,0,hind?.049:-.067);
      const o=add(hinge,g,m);
      o.scale.x=side;wings.push({hinge,hind,side});
    }
  }
  const spark=new T.BufferGeometry(),count=48;
  const xyz=new T.BufferAttribute(new Float32Array(count*3),3),inks=new T.BufferAttribute(new Float32Array(count*3),3);
  spark.setAttribute('position',xyz);spark.setAttribute('color',inks);
  const silk=texture(64,64,c=>{
    c.fillStyle='white';c.beginPath();c.moveTo(32,0);
    c.quadraticCurveTo(34,30,64,32);c.quadraticCurveTo(34,34,32,64);
    c.quadraticCurveTo(30,34,0,32);c.quadraticCurveTo(30,30,32,0);c.fill();
  });
  const flecks=new T.Points(spark,new T.PointsMaterial({map:silk,size:.052,vertexColors:true,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  root.add(flecks);flecks.frustumCulled=false;
  const point=V(),forward=V(),up=V(),right=V();
  function sample(t,aspect){
    const f=gardenFlight(t,aspect);
    forward.set(f.dx,f.dy,f.dz);
    right.set(cos(f.yaw),0,sin(f.yaw));
    up.crossVectors(right,forward);
    const wide=min(1,aspect);
    const stroke=.147*sin(t*2.63)+.068*cos(t*3.78)+.293*sin(t*.78)-.223;
    const rise=min(1,s(t,0,.7),s(wingspan-t,0,1.7));
    const start=s(t,1.9,4.2);
    // Flit to the edge of the clearing while the peacock opens his train.
    const pause=s(t,95.4,98.1)*(1-s(t,102.7,105));
    const side=(start*(.59*sin(t*1.23)+.128*sin(t*4.6)+.21*sin(t*.65))-.65*(1-start))*wide;
    const left=-1.71*min(1,aspect*.84);
    const perch=.515+1.417*(1-s(aspect,.69,1.07));
    return point.set(f.x,f.y,f.z).addScaledVector(forward,3.91+.67*sin(t*.826))
      .addScaledVector(up,(stroke+perch*pause)*rise+(1-rise)*1.95)
      .addScaledVector(right,side*(1-.75*pause)+left*pause);
  }
  return {root,update(t,frame){
    const {aspect,pitch,yaw}=frame;
    root.visible=true;
    bug.position.copy(sample(t,aspect));
    bug.rotation.set(.632-pitch+.138*sin(t*5.2),-yaw-.27*cos(t*1.23),.21*sin(t*1.23),'YXZ');
    bug.scale.setScalar((.356+.139*(1-s(t,1,4)))*min(1,aspect*1.7)*min(s(t,0,.57),s(wingspan-t,0,1.12)));
    const phase=TAU*(2.98*t+.25*sin(2.67*t)),strength=.34+.66*s(sin(2.46*t),-.96,-.38);
    for(const {hinge,hind,side} of wings){
      const a=phase-(hind?.47:0);
      hinge.rotation.z=side*(.257+strength*(.87*sin(a)+.11*sin(a*2)));
      hinge.rotation.y=side*(.084*cos(a)+(hind?-.07:.062));
    }
    for(let i=0;i<count;i++){
      const u=i/count,p=sample(max(0,t-.41*u),aspect);
      const light=(1-u)*s(t-.41*u,0,.76)*s(wingspan-t,0,.94)*(.6+.4*sin(t*17+i*4.07));
      xyz.setXYZ(i,p.x+.34*sin(i*1.77+t),p.y+.21*cos(i*7.48+t)-.2*u,p.z+.23*sin(i*6.67+2*t));
      inks.setXYZ(i,light,light*(i%3?.96:.68),light*(i%3?.58:1.2));
    }
    xyz.needsUpdate=inks.needsUpdate=true;
  }};
}

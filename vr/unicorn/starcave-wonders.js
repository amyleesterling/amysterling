import * as T from 'three';
import {moonveil} from './starcave-water.js?v=orbit53';
import {Inlay,gold,champagne,pearl,teal} from './ornaments.js?v=opal5';
import {mushroomBeds,cavernY,causewayX,causewayY,starChimes,sequence} from './starcave-layout.js?v=pearl7';

const {sin,cos,PI,hypot,abs,max,min}=Math,TAU=PI*2;
const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c);
const night=0x232453,opal=0x88c6fb,iris=0x7056d9,violet=0xc574ff,mint=0x4efde4;
const tilt=[PI/2,0,0];

export function orrery(parent,{low},crystal){
  const place=new T.Group();parent.add(place);
  place.name='Orrery Point';
  const floor=cavernY(42,21);
  place.position.set(42,floor,21);
  const base=new Inlay(low);
  base.turn('stone',night,0,0,0,[[0,-.32],[3.21,-.28],[3.19,.22],[2.88,.36],[2.72,.51],
    [2.04,.56],[1.82,.74],[1.82,.89],[1.47,.96],[.92,1.41],[.61,1.72],[0,1.81]],48);
  for(const [r,h] of [[3.16,.22],[2.76,.51],[1.83,.79],[1.14,1.26]]){
    base.ring('gilt',champagne,0,h,0,r,.059,tilt);
  }
  for(let i=0;i<24;i++){
    const a=i*TAU/24,h=i%3===0?.91:.34;
    const x=2.37*cos(a),z=2.37*sin(a);
    base.gem(i%2?opal:violet,x,.61+h*.35,z,.121,h*.47);
    base.bead('light',pearl,x,.596+h*.79,z,.059,.059,.059,null,7);
    if(i%3===0)base.strand('gilt',champagne,.05,t=>{
      const w=2.31-1.46*t;
      return V(w*cos(a),.67+.96*sin(PI*t*.43),w*sin(a));
    },13);
  }
  const center=4.41;
  base.ring('gilt',gold,0,center,0,3.16,.119,null,null,64);
  base.ring('gilt',champagne,0,center,0,3.42,.041,null,null,64);
  for(let i=0;i<48;i++){
    const a=i*TAU/48;
    const pos=r=>V(r*cos(a),center+r*sin(a),0);
    base.rod('gilt',champagne,pos(3.14),pos(i%4===0?3.71:3.43),.026);
    if(i%4===0)base.gem(i%3?opal:teal,3.62*cos(a),center+3.62*sin(a),0,.108,.231,.101,[0,0,a-PI*.5]);
  }
  base.bead('light',pearl,0,center,0,.562,.562,.562,null,24);
  for(let i=0;i<14;i++){
    const a=i*TAU/14;
    base.gem(0xffab58,.687*sin(a),center+.687*cos(a),0,.073,i%2?.21:.33,.093,[0,0,-a]);
  }
  base.finish(place,false);
  const rings=[];
  for(let j=0;j<4;j++){
    const band=new Inlay(low),radius=2.83-j*.512;
    band.ring('gilt',j%2?gold:champagne,0,0,0,radius,.049,tilt,null,64);
    band.ring('gilt',champagne,0,0,0,radius-.146,.019,tilt,null,52);
    for(let i=0;i<22;i++){
      const a=i*TAU/22;
      band.bead('nacre',i%2?violet:opal,radius*cos(a),0,radius*sin(a),.047,.047,.047,null,7);
    }
    const size=[.39,.307,.269,.179][j];
    band.bead('nacre',[0xe792bf,0x6285ee,mint,0xffca6a][j],radius,0,0,size,size,size,null,low?13:24);
    if(j===0)band.ring('gilt',champagne,radius,0,0,.51,.058,[1.11,.62,.52]);
    const spin=new T.Group();place.add(spin);
    spin.position.y=center;
    spin.rotation.set(.29+j*.71,j*.63,j%2?.47:-.74);
    const group=band.finish(spin,false);
    rings.push({spin,group});
  }
  crystal.glows.push([V(42,floor+center,21),C(0xffc788),3.33,-1]);
  crystal.lights.push([42,21,4.91,C(0xffad5b)]);
  for(let j=0;j<8;j++){
    const a=j*.58-.57,x=42+6.34*sin(a),z=21+6.34*cos(a);
    if(z<20.3&&x<42.3)continue;
    crystal.bloom(x,cavernY(x,z),z,1.46+.64*cos(a*3),.47,4,5);
  }
  return (t,eye)=>{
    place.visible=hypot(eye.x-42,eye.z-21)<(low?36:53);
    if(!place.visible)return;
    for(const [j,{spin,group}] of rings.entries()){
      spin.rotation.y=t*(.062+.018*j)+j*1.68;
      group.rotation.y=t*(.231+.119*j)+j*2.51;
    }
  };
}

export function forest(parent,{low,riverArt,gem},crystal){
  const body=new Inlay(low),rnd=sequence(991);
  function fungus(x,y,z,h,r,angle,index,big){
    const hue=C([0x743ef6,0x3897ed,0xe431ba,0x3645e3,0x309da1][index]);
    const glow=C([0xe782ff,0x4dfafa,0xff7da4,0xb882ff,0x70ffcd][index]);
    const lace=C(0xf1e7ff);
    const bend=.125*h;
    const cx=x+bend*cos(angle),cz=z+bend*sin(angle),cy=y+h;
    body.cloth('stone',(u,v)=>C(night).lerp(hue,v*.72).lerp(glow,v**4*.61),(u,v)=>{
      const a=TAU*u,w=r*(.109+.193*(1-v)**7+.123*v**5+.018*cos(4*a+3.6*v));
      return V(x+w*cos(a)+bend*cos(angle)*v*v,y-.233+(h+.32)*v,z+w*sin(a)+bend*sin(angle)*v);
    },big?(low?11:16):7,big?8:4,true);
    const cap=(u,v)=>{
      const a=TAU*u,span=sin(v*PI*.619);
      const wrinkle=(.03*sin(5*a+angle)+.019*cos(13*a))*span;
      const w=r*(span+wrinkle)*(.98+.061*sin(a+angle));
      const height=r*(.74*cos(v*PI*.619)+.069*sin(4*a+angle)*v);
      return V(cx+w*cos(a),cy+height,cz+w*sin(a));
    };
    const sides=big?(low?24:48):12;
    body.cloth('nacre',(u,v)=>hue.clone().lerp(glow,v**3).lerp(lace,v**16*.93),cap,
      sides,big?8:4,true);
    body.cloth('silk',(u,v)=>glow.clone().multiplyScalar(.51+.38*cos(12*u*TAU)).lerp(lace,v**3*.72),(u,v)=>{
      const p=cap(u,1),gill=(1.-cos(12.*TAU*u))*.014*r;
      return V(cx+(p.x-cx)*v,cy-r*.07*(1-v)+(p.y-cy)*v-.076*r*sin(PI*v)-gill*sin(PI*v),cz+(p.z-cz)*v);
    },sides,big?4:2,true);
    crystal.glows.push([V(cx,cy-r*.22,cz),glow,r*1.12,-1]);
    if(!big)return;
    crystal.lights.push([cx,cz,r*1.46,glow]);
    for(let j=0;j<(low?13:25);j++){
      const p=cap(rnd(),rnd(.21,.942)),w=r*rnd(.017,.052);
      body.bead('nacre',pearl,p.x,p.y,p.z,w,w*.81,w,null,6);
    }
    for(let j=0;j<(low?5:9);j++){
      const a=j*2.4;
      const p=cap(j/(low?5:9),1);
      const d=r*rnd(.29,1.01);
      const shape=t=>V(p.x+.047*sin(t*4+a),p.y-d*t,p.z+.059*cos(t*4-a));
      body.strand('silk',0xa0e3fa,.013,shape,6,4);
      const e=shape(1);
      body.bead('light',pearl,e.x,e.y,e.z,.039,.077,.039,null,6);
      crystal.glows.push([e,glow,.31,-1]);
    }
  }
  for(const [i,{x,z,h}] of mushroomBeds.entries()){
    const angle=rnd(0,TAU),r=h*rnd(.29,.44);
    fungus(x,cavernY(x,z),z,h,r,angle,i%5,true);
    for(let j=0;j<(low?2:4);j++){
      const a=j*2.4+angle,px=x+rnd(.53,1.18)*cos(a),pz=z+rnd(.53,1.18)*sin(a);
      const size=rnd(.38,1.23);
      fungus(px,cavernY(px,pz),pz,size,size*.51,a,i%5,false);
    }
  }
  const grove=body.finish(parent,false);grove.name='Glowcap Grove';
  for(const mesh of grove.children){
    const mat=mesh.material;
    if(mat.userData.finish==='light')continue;
    const silk=mat.userData.finish==='silk';
    const stem=mat.userData.finish==='stone';
    mat.customProgramCacheKey=()=>'glowcap '+mat.userData.finish;
    mat.fibres=riverArt?.veins;mat.stalk=riverArt?.marble;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.vein={value:riverArt?.veins||gem};
      shader.uniforms.crust={value:riverArt?.marble||gem};
      shader.vertexShader='varying vec2 loom;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nloom=uv;');
      shader.fragmentShader='varying vec2 loom;uniform sampler2D vein,crust;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 fibre=texture2D(vein,vec2(loom.x*7.123,loom.y*.923)).rgb;
        vec3 wall=texture2D(crust,vec2(loom.x*3.512,loom.y*2.571)).rgb;
        float trace=339.292*loom.x+5.11*fibre.r+2.13*sin(11.*loom.y+9.*loom.x);
        float fine=1.-smoothstep(.13,3.71,fwidth(trace));
        float line=.5+.5*cos(trace)*fine;
        float band=.5+.5*cos(15.8*loom.y+.4*sin(39.*loom.x)+.17*line);
        float edge=1.-abs(dot(normal,normalize(vViewPosition)));
        float fold=smoothstep(.44,.811,fibre.g);
        float dew=smoothstep(.241,.776,wall.g+fibre.r*.17);
        float grain=${stem?'.466+.403*fibre.g+.214*line+.07*dew':silk?'.42+.34*line+.133*band+.231*fold':'.527+.133*line+.271*wall.g+.241*fold'};
        outgoingLight=outgoingLight*grain+diffuseColor.rgb*(.151+.316*pow(loom.y,3.));
        outgoingLight+=mix(vec3(.063,.026,.12),diffuseColor.rgb,.34)*edge;
        ${stem?'outgoingLight=mix(outgoingLight,diffuseColor.rgb+vec3(.094,.051,.123),.24)*(.629+.247*fibre.g+.191*line+.138*band);':'outgoingLight+=vec3(.14,.24,.36)*dew*dew*dew*fold;'}
        #include <opaque_fragment>`);
    };
  }
  return eye=>{grove.visible=hypot(eye.x-40,eye.z+38)<(low?34:49)};
}

export function bridge(parent,{low},crystal){
  const b=new Inlay(low);
  for(const side of [-1,1]){
    function bank(t){
      const z=17+32*t;
      return V(causewayX(z)+side*2.14,causewayY(z),z);
    }
    b.strand('stone',night,.187,bank,56,9);
    b.strand('gilt',champagne,.038,t=>bank(t).add(V(0,.18,0)),46,6);
    for(let i=0;i<=8;i++){
      const p=bank(i/8),h=i%2?.61:1.12;
      if(i<8){
        const cord=t=>{
          const point=bank((i+t)/8);
          point.y+=.44+.56*(i%2?t:1-t)-.41*sin(PI*t);
          return point;
        };
        b.strand('gilt',champagne,.036,cord,13,6);
        // The stitching and pear-shaped knots follow the same real arc.
        if(!low)b.strand('nacre',opal,.013,u=>cord(u).add(V(.041*sin(TAU*11*u),.041*cos(TAU*11*u),0)),64,4);
        for(const k of [-1,1]){
          const q=cord(.5+k*.28);
          b.bead('nacre',opal,q.x,q.y-.077,q.z,.046,.113,.058,null,7);
        }
        for(let j=0;j<7;j++){
          const q=cord((j+.5)/7);
          b.bead('nacre',j%2?opal:pearl,q.x,q.y,q.z,.057,.081,.057,null,6);
        }
      }
      b.turn('stone',0x4456a2,p.x,p.y,p.z,[[.34,-.22],[.34,.19],[.23,.28],[.178,h*.81],[.31,h],[.13,h+.09]],10);
      b.ring('gilt',gold,p.x,p.y+h,p.z,.296,.039,tilt,null,14);
      b.ring('gilt',gold,p.x,p.y+.196,p.z,.318,.026,tilt,null,14);
      if(!(i%2)){
        for(let k=0;k<6;k++){
          const a=k*TAU/6;
          const u=V(cos(a),0,sin(a));
          const pt=(r,h)=>p.clone().addScaledVector(u,r).add(V(0,h,0));
          b.strand('gilt',champagne,.013,[pt(.301,.227),pt(.237,.493),pt(.225,.821),pt(.299,1.097)],6,4);
          const q=pt(.267,.619);
          b.gem(k%2?mint:violet,q.x,q.y,q.z,.041,.119,.049);
        }
      }
      crystal.add(p.x,p.y+h,p.z,h*.79,.167,V(0,1,0),i%2?opal:violet);
      crystal.glows.push([p.clone().add(V(0,h*1.46,0)),C(i%2?opal:violet),.68,-1]);
    }
  }
  // Fine metal rings mark the seven singing stones and connect them
  // to a central rosette. The inner circle is open to approaching feet.
  for(const {x,z,y,color} of starChimes){
    b.ring('gilt',champagne,x,y+.051,z,.69,.045,tilt,null,21);
    b.ring('nacre',color,x,y+.041,z,.83,.041,tilt,null,21);
    b.rod('gilt',champagne,V(-34,1.367,-31),V(x,1.367,z),.023);
  }
  const y=1.38;
  b.ring('gilt',champagne,-34,y,-31,1.53,.071,tilt);
  b.ring('gilt',champagne,-34,y,-31,1.87,.038,tilt);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    b.cloth('nacre',i%2?opal:violet,(u,v)=>{
      const theta=a+.43*(u-.5)*sin(v*PI),w=.23+1.27*v;
      return V(-34+w*cos(theta),y+.013*sin(PI*u),-31+w*sin(theta));
    },2,6);
  }
  const piece=b.finish(parent,false);
  piece.name='Starfall Bridge and singing circle';
  return eye=>{piece.visible=hypot(eye.x+17,eye.z)<72};
}

export function falls(parent,art,crystal,clock,basalt){
  const {low}=art;
  const cliff=new Inlay(low),rnd=sequence(622);
  art.shelves=[];
  for(let i=-7;i<=7;i++){
    const x=-32+i*1.17;
    const r=rnd(1.13,1.61),z=36.82+.084*sin(i*7);
    const top=9.31+cos(i*.51)*.64+max(.0,abs(i)-4)*.74;
    cliff.turn('stone',i%2?night:0x46549a,x,-.65,z,[[r*1.34,-.91],[r*1.08,2.1],
      [.712*r,top*.76],[r,top],[.64*r,top+.29],[0,top+.37]],9);
    if(i%2===0)crystal.bloom(x,top-.47,z,1.61,.76,1,7);
  }
  for(const side of [-1,1]){
    for(let j=0;j<8;j++){
      const x=-32+side*(rnd(4.82,6.32)+j*.26),z=34.34-rnd(0,1.68),h=rnd(2,6.71);
      // Eroded footings split the stream into separate runnels.
      const cold=C(j%3?0x5e6da4:0x486592);
      const surface=(u,v)=>{
        const a=TAU*u;
        const width=1-.137*v-.84*v**9;
        const dent=.151*cos(3*a+2.4*v+j)+.097*sin(7*a+4.71*v)+.071*cos(9*v+3*a);
        const w=width*(1+dent);
        return V(x+1.643*w*cos(a)+.119*v,-.73+v*h+.133*sin(7*a)*w,z+1.599*w*sin(a)+.246*v);
      };
      cliff.cloth('stone',(u,v)=>cold.clone().multiplyScalar(.489+.525*v+.174*sin(27*u+5*v)),surface,low?12:16,low?7:11,true);
      for(let k=0;k<5;k++){
        const angle=.586+k*.091;
        const ledge=surface(angle,.821+.097*sin(j*2.314+k));
        art.shelves.push(ledge);
      }
      for(let k=0;k<2;k++){
        const d=k?.667:1.091;
        cliff.bead('stone',k?0x3b4881:0x5167a2,x-.19*side,-.542+.391*k,z-1.13-.521*k,d,d*.846,d*.92,[.26,j,.19],low?7:10);
      }
      crystal.bloom(x,h-.87,z,2.14,.79,j%4,6);
    }
  }
  const body=cliff.finish(parent,false);body.name='Moonveil Falls';
  for(const mesh of body.children)mesh.material=basalt;
  moonveil(body,art,clock);
  for(let i=0;i<27;i++){
    const x=rnd(-37,-27),z=rnd(31.4,33.2);
    crystal.glows.push([V(x,rnd(-.42,.22),z),C(i%2?0x58c3fb:0xb6e6ff),rnd(1.09,1.74),-1]);
  }
  return eye=>{body.visible=hypot(eye.x+32,eye.z-34)<(low?38:56)};
}
